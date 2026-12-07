import assert from 'node:assert/strict'
// eslint-disable-next-line test/no-import-node-test -- Native tests keep location validation dependency-free.
import test from 'node:test'
import { createCityWeatherCache } from '../server/utils/weather-city-cache.ts'
import {
	createWeatherLocationResolver,
	parseWeatherCoordinates,
	parseWeatherStation,
} from '../server/utils/weather-location.ts'
import { parseWeatherPage } from '../server/utils/weather-parser.ts'

const instant = Date.parse('2026-12-07T09:00:00+08:00')
const beijing = { city: '北京', code: '101010100' }
const zhengzhou = { city: '郑州', code: '101180101' }

function station(city = beijing) {
	return { status: 'success', data: { station: { areaid: city.code, namecn: city.city, category: 'city' } } }
}

function forecast(city) {
	return { city: city.city, cityCode: city.code, date: '2026-12-07', high: 2, low: -3 }
}

test('coordinates require a complete finite pair in range', () => {
	assert.equal(parseWeatherCoordinates({}), null)
	assert.deepEqual(parseWeatherCoordinates({ lat: '39.9042', lon: '116.4074' }), { lat: 39.9042, lon: 116.4074 })
	assert.deepEqual(parseWeatherCoordinates({ lat: -90, lon: 180 }), { lat: -90, lon: 180 })
	assert.deepEqual(parseWeatherCoordinates({ lat: 0, lon: 0 }), { lat: 0, lon: 0 })
	for (const query of [
		{ lat: 39 },
		{ lon: 116 },
		{ lat: '', lon: 0 },
		{ lat: ' ', lon: 0 },
		{ lat: null, lon: 0 },
		{ lat: true, lon: 0 },
		{ lat: [], lon: 0 },
		{ lat: ['39', '40'], lon: 116 },
		{ lat: Number.NaN, lon: 0 },
		{ lat: 91, lon: 0 },
		{ lat: 0, lon: -181 },
		{ lat: 0, lon: Infinity },
		{ lat: '0x10', lon: 0 },
		{ lat: 'Infinity', lon: 0 },
	]) {
		assert.throws(() => parseWeatherCoordinates(query), error => error.reason === 'invalid-coordinates')
	}
})

test('station validation accepts official cities and clearly rejects foreign or malformed results', () => {
	assert.deepEqual(parseWeatherStation(station()), beijing)
	assert.deepEqual(parseWeatherStation(station(zhengzhou)), zhengzhou)
	assert.throws(() => parseWeatherStation(station({ city: '洛杉矶', code: '401040101' })), error => error.reason === 'unsupported-region')
	for (const value of [null, {}, { status: 'failure' }, station({ city: '<script>', code: beijing.code }), station({ city: '北京', code: '../10101' })])
		assert.throws(() => parseWeatherStation(value), error => error.reason === 'location-unavailable')
})

test('location resolution reuses a bounded coarse grid and never returns coordinates', async () => {
	let calls = 0
	let clock = instant
	const resolve = createWeatherLocationResolver({
		maxEntries: 2,
		maxAge: 100,
		now: () => clock,
		fetch: async (input, options) => {
			calls++
			const url = new URL(input)
			assert.equal(url.origin, 'https://d4.weather.com.cn')
			assert.equal(options.redirect, 'error')
			assert.deepEqual(JSON.parse(url.searchParams.get('params')), { method: 'stationinfo', lat: 39.9, lng: 116.41 })
			return new Response(JSON.stringify(station()))
		},
	})
	const results = await Promise.all([resolve(39.9042, 116.4074), resolve(39.9041, 116.4073)])
	assert.deepEqual(results, [beijing, beijing])
	assert.equal(calls, 1)
	clock += 101
	await resolve(39.9042, 116.4074)
	assert.equal(calls, 2)

	let boundedCalls = 0
	const bounded = createWeatherLocationResolver({ maxEntries: 2, fetch: async () => {
		boundedCalls++
		return new Response(JSON.stringify(station()))
	} })
	await bounded(1, 1)
	await bounded(2, 2)
	await bounded(3, 3)
	await bounded(1, 1)
	assert.equal(boundedCalls, 4)
})

test('location failures are explicit, bounded and retryable without a default city', async () => {
	let calls = 0
	const retry = createWeatherLocationResolver({ fetch: async () => {
		calls++
		return new Response(calls === 1 ? 'not JSON' : JSON.stringify(station()))
	} })
	await assert.rejects(retry(39, 116), error => error.reason === 'location-unavailable')
	assert.deepEqual(await retry(39, 116), beijing)

	const oversized = createWeatherLocationResolver({ fetch: async () => new Response(' '.repeat(16385)) })
	await assert.rejects(oversized(39, 116), error => error.reason === 'location-unavailable')
	const unavailable = createWeatherLocationResolver({ fetch: async () => new Response('', { status: 503 }) })
	await assert.rejects(unavailable(39, 116), error => error.reason === 'location-unavailable')
	const timeout = createWeatherLocationResolver({ timeout: 10, fetch: (_, options) => new Promise((_, reject) => {
		options.signal.addEventListener('abort', () => reject(new Error('timeout')), { once: true })
	}) })
	await assert.rejects(timeout(39, 116), error => error.reason === 'location-unavailable')
})

test('weather parsing uses the resolved city and allowlisted source URL', () => {
	const page = '<input id="fc_24h_internal_update_time" value="2026-12-07 07:30"><input id="hidden_title" value="12月07日08时 周一 晴 2/-3°C"><div id="7d"><ul><li><h1>7日（今天）</h1><p class="wea">晴</p><p class="tem"><span>2</span>/<i>-3℃</i></p></li></ul></div>'
	const parsed = parseWeatherPage(page, instant, beijing)
	assert.equal(parsed.city, '北京')
	assert.equal(parsed.cityCode, beijing.code)
	assert.equal(parsed.sourceUrl, 'https://www.weather.com.cn/weather/101010100.shtml')
	assert.equal(parseWeatherPage(page, instant).city, '郑州')
	assert.throws(() => parseWeatherPage(page, instant, { city: '北京', code: '../attack' }), /Invalid weather city/)
})

test('city caches share same-city work while isolating storage and default snapshots', async () => {
	const saved = new Map([
		['daily-data:weather:v1', { value: forecast(zhengzhou), fetchedAt: instant }],
		// A corrupt or misplaced city must not be labeled as Beijing.
		[`daily-data:weather:city:v1:${beijing.code}`, { value: forecast(zhengzhou), fetchedAt: instant }],
	])
	const calls = []
	const cache = createCityWeatherCache({
		load: async (city) => {
			calls.push(city.code)
			return forecast(city)
		},
		store: () => ({ getItem: async key => saved.get(key), setItem: async (key, value) => saved.set(key, value) }),
		now: () => instant,
	})
	const results = await Promise.all([cache.get(beijing), cache.get(zhengzhou), cache.get(beijing)])
	assert.deepEqual(results.map(value => value.data.city), ['北京', '郑州', '北京'])
	assert.deepEqual(calls.sort(), [beijing.code, zhengzhou.code].sort())
	assert.equal((await cache.get(beijing)).cached, true)
	assert.equal((await cache.get(zhengzhou)).data.cityCode, zhengzhou.code)
	assert.ok(saved.has(`daily-data:weather:city:v1:${zhengzhou.code}`))
})

test('city cache memory is bounded and invalid codes cannot become storage keys', async () => {
	let reads = 0
	const saved = new Map()
	const cache = createCityWeatherCache({
		maxCities: 1,
		load: async city => forecast(city),
		store: () => ({ getItem: async (key) => {
			reads++
			return saved.get(key)
		}, setItem: async (key, value) => saved.set(key, value) }),
		now: () => instant,
	})
	await cache.get(beijing)
	await cache.get(zhengzhou)
	await cache.get(beijing)
	assert.equal(reads, 3)
	assert.throws(() => cache.get({ city: '北京', code: '../attack' }), /Invalid weather city/)
})
