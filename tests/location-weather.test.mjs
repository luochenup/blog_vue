import assert from 'node:assert/strict'
// eslint-disable-next-line test/no-import-node-test -- Exercise browser-independent behavior with the native runner.
import test from 'node:test'
import {
	createLocationWeatherController,
	createLocationWeatherState,
	weatherCoordinates,
} from '../shared/utils/location-weather.ts'

const instant = Date.parse('2026-12-07T09:00:00+08:00')

function forecast(city, updatedAt = '2026-12-07T08:00:00+08:00', fetchedAt = instant) {
	return {
		success: true,
		data: { city, cityCode: city === '北京' ? '101010100' : '101180101', date: '2026-12-07', updatedAt, high: 10, low: 0, day: '晴', night: '多云', source: '中国天气网', sourceUrl: 'https://www.weather.com.cn/' },
		fetchedAt: new Date(fetchedAt).toISOString(),
		stale: false,
		cached: false,
	}
}

function fixture(overrides = {}) {
	let clock = instant
	const watches = []
	const cleared = []
	const calls = []
	const state = createLocationWeatherState()
	const controller = createLocationWeatherController(state, {
		secureContext: true,
		available: true,
		now: () => clock,
		geolocation: {
			watchPosition(success, error, options) {
				watches.push({ success, error, options })
				return watches.length - 1
			},
			clearWatch: id => cleared.push(id),
		},
		fetchWeather(coordinates, signal) {
			return new Promise((resolve, reject) => {
				calls.push({ coordinates, signal, resolve, reject })
			})
		},
		...overrides,
	})
	return {
		state,
		controller,
		watches,
		cleared,
		calls,
		advance: milliseconds => clock += milliseconds,
		async position(latitude = 39.904213, longitude = 116.407412, watch = watches.length - 1) {
			watches[watch].success({ coords: { latitude, longitude } })
			await Promise.resolve()
		},
		async finish(city, call = calls.length - 1) {
			const pending = controller.check()
			calls[call].resolve(forecast(city))
			await pending
		},
	}
}

test('coordinates are validated and rounded before leaving the browser', () => {
	assert.deepEqual(weatherCoordinates(39.904213, 116.407412), { latitude: 39.9, longitude: 116.41 })
	assert.deepEqual(weatherCoordinates(-90, -180), { latitude: -90, longitude: -180 })
	for (const [latitude, longitude] of [[Number.NaN, 0], [0, Infinity], [90.01, 0], [0, -180.01]])
		assert.throws(() => weatherCoordinates(latitude, longitude), /Invalid coordinates/)
})

test('location updates share one request and send only coarse coordinates', async () => {
	const f = fixture()
	f.controller.start()
	f.controller.start()
	assert.equal(f.watches.length, 1)
	assert.equal(f.state.status, 'locating')
	assert.equal(f.calls.length, 0)
	assert.deepEqual(f.watches[0].options, { enableHighAccuracy: false, maximumAge: 60000, timeout: 10000 })
	await f.position()
	await f.position(39.9043, 116.4075)
	assert.equal(f.calls.length, 1)
	assert.deepEqual(f.calls[0].coordinates, { latitude: 39.9, longitude: 116.41 })
	assert.equal(f.controller.check(), f.controller.refresh())
	assert.equal(f.state.status, 'ready')
	assert.equal(f.state.loading, true)
	await f.finish('北京')
	assert.equal(f.state.response.data.city, '北京')
	assert.equal(f.state.responseKey, '39.9,116.41')
	assert.equal(f.state.loading, false)
})

test('permission denial stops watching and cannot trigger weather fetches until a manual retry', async () => {
	const f = fixture()
	f.controller.start()
	f.watches[0].error({ code: 1 })
	assert.equal(f.state.status, 'denied')
	assert.match(f.state.error, /定位权限/)
	assert.deepEqual(f.cleared, [0])
	f.controller.start()
	await f.controller.check()
	await f.controller.refresh()
	await f.position(39.9, 116.4, 0)
	assert.equal(f.watches.length, 1)
	assert.equal(f.calls.length, 0)
	f.controller.start(true)
	assert.equal(f.watches.length, 2)
	await f.position()
	await f.finish('北京')
	assert.equal(f.state.status, 'ready')
	assert.equal(f.state.response.data.city, '北京')
})

test('revoked permission aborts an existing request and blocks reuse of prior coordinates', async () => {
	const f = fixture()
	f.controller.start()
	await f.position()
	const pending = f.controller.check()
	f.watches[0].error({ code: 1 })
	assert.equal(f.calls[0].signal.aborted, true)
	await f.controller.check()
	await f.controller.refresh()
	assert.equal(f.calls.length, 1)
	f.calls[0].resolve(forecast('北京'))
	await pending
	assert.equal(f.state.status, 'denied')
	assert.equal(f.state.response, null)
	assert.equal(f.state.loading, false)
})

test('changing cities aborts the old request and ignores its late result', async () => {
	const f = fixture()
	f.controller.start()
	await f.position()
	const first = f.controller.check()
	await f.position(34.746612, 113.625368)
	const second = f.controller.check()
	assert.equal(f.calls.length, 2)
	assert.equal(f.calls[0].signal.aborted, true)
	assert.equal(f.calls[1].signal.aborted, false)
	f.calls[1].resolve(forecast('郑州'))
	await second
	f.calls[0].resolve(forecast('北京'))
	await first
	assert.equal(f.state.response.data.city, '郑州')
	assert.equal(f.state.responseKey, '34.75,113.63')
	assert.equal(f.state.key, f.state.responseKey)
	assert.equal(f.state.error, null)
	assert.equal(f.state.loading, false)
})

test('stopping aborts loading and invalidates callbacks from an old watcher', async () => {
	const f = fixture()
	f.controller.start()
	await f.position()
	const pending = f.controller.check()
	f.controller.stop()
	assert.deepEqual(f.cleared, [0])
	assert.equal(f.calls[0].signal.aborted, true)
	assert.equal(f.state.loading, false)
	await f.position(34.75, 113.63, 0)
	f.calls[0].resolve(forecast('北京'))
	await pending
	assert.equal(f.calls.length, 1)
	assert.equal(f.state.response, null)
	assert.equal(f.state.key, '39.9,116.41')
	f.controller.start()
	await f.position(34.75, 113.63)
	await f.finish('郑州')
	assert.equal(f.state.response.data.city, '郑州')
})

test('stopping before request dispatch sends no location or weather request', async () => {
	const f = fixture()
	f.controller.start()
	f.watches[0].success({ coords: { latitude: 39.9, longitude: 116.4 } })
	const pending = f.controller.check()
	f.controller.stop()
	await pending
	assert.equal(f.calls.length, 0)
	assert.equal(f.state.loading, false)
	assert.equal(f.state.response, null)
	assert.equal(f.state.error, null)
	assert.deepEqual(f.cleared, [0])
})

test('nearby callbacks and revisiting a recent city use isolated five-minute caches', async () => {
	const f = fixture()
	f.controller.start()
	await f.position()
	await f.finish('北京')
	await f.position(34.746612, 113.625368)
	assert.equal(f.state.responseKey, '39.9,116.41')
	assert.notEqual(f.state.key, f.state.responseKey)
	await f.finish('郑州')
	f.advance(299999)
	await f.position()
	await f.controller.check()
	assert.equal(f.calls.length, 2)
	assert.equal(f.state.response.data.city, '北京')
	assert.equal(f.state.key, f.state.responseKey)
	f.advance(2)
	await f.position()
	assert.equal(f.calls.length, 3)
	assert.equal(f.state.response.data.city, '北京')
	assert.equal(f.state.loading, true)
	await f.finish('北京')
	assert.equal(f.state.loading, false)
})

test('manual refresh bypasses a fresh cache and retains the last forecast on failure', async () => {
	const f = fixture()
	f.controller.start()
	await f.position()
	await f.finish('北京')
	const current = f.state.response
	const pending = f.controller.refresh()
	await Promise.resolve()
	assert.equal(f.calls.length, 2)
	f.calls[1].reject(new Error('offline'))
	await pending
	assert.equal(f.state.response, current)
	assert.equal(f.state.key, f.state.responseKey)
	assert.equal(f.state.loading, false)
	assert.match(f.state.error, /所在地天气/)
})

test('refreshing cannot replace a newer forecast with an older upstream edition', async () => {
	const f = fixture()
	f.controller.start()
	await f.position()
	await f.finish('北京')
	const current = f.state.response
	const pending = f.controller.refresh()
	await Promise.resolve()
	f.calls[1].resolve(forecast('北京', '2026-12-07T07:00:00+08:00', instant + 1000))
	await pending
	assert.equal(f.state.response.data.updatedAt, current.data.updatedAt)
	assert.equal(f.state.response.data.city, '北京')
	assert.equal(f.state.loading, false)
})

test('static, insecure and unsupported browsers fall back without requesting a location', async () => {
	for (const overrides of [{ available: false }, { secureContext: false }, { geolocation: undefined }]) {
		const f = fixture(overrides)
		f.controller.start()
		await f.controller.check()
		await f.controller.refresh()
		assert.equal(f.state.status, 'unavailable')
		assert.match(f.state.error, /默认城市/)
		assert.equal(f.watches.length, 0)
		assert.equal(f.calls.length, 0)
	}
})
