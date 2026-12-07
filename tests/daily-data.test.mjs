import assert from 'node:assert/strict'
// eslint-disable-next-line test/no-import-node-test -- Use the native runner without adding a test dependency.
import test from 'node:test'
import { setImmediate } from 'node:timers/promises'
import { createDailyCache, shanghaiDate } from '../server/utils/daily-cache.ts'
import { parseBriefing } from '../server/utils/daily-sources.ts'
import { parseWeatherPage } from '../server/utils/weather-parser.ts'
import { shouldReplaceDailyData } from '../shared/utils/daily-data.ts'

const instant = Date.parse('2026-12-07T09:00:00+08:00')

test('fallback snapshots cannot overwrite a newer edition or weather update', () => {
	const response = (date, updatedAt, fetchedAt = instant) => ({
		success: true,
		data: { date, updatedAt },
		fetchedAt: new Date(fetchedAt).toISOString(),
		stale: false,
		cached: true,
	})
	const current = response('2026-12-07', '2026-12-07T08:00:00+08:00')
	assert.equal(shouldReplaceDailyData(null, current), true)
	assert.equal(shouldReplaceDailyData(current, response('2026-12-06', '2026-12-07T09:00:00+08:00', instant + 1000)), false)
	assert.equal(shouldReplaceDailyData(current, response('2026-12-07', '2026-12-07T07:30:00+08:00', instant + 1000)), false)
	assert.equal(shouldReplaceDailyData(current, response('2026-12-07', current.data.updatedAt, instant - 1000)), false)
	assert.equal(shouldReplaceDailyData(current, response('2026-12-07', '2026-12-07T08:30:00+08:00')), true)
	assert.equal(shouldReplaceDailyData(current, response('2026-12-08', '2026-12-08T08:00:00+08:00')), true)
})

function cacheFixture(load, saved, seed) {
	let clock = instant
	let persisted = saved
	const cache = createDailyCache({
		key: 'test',
		load,
		validate: value => !!value && typeof value.date === 'string',
		store: () => ({ getItem: async () => persisted, setItem: async (_, value) => { persisted = value } }),
		seed,
		maxAge: 1000,
		maxStale: 5000,
		retryDelay: 500,
		now: () => clock,
	})
	return { cache, advance: (milliseconds) => {
		clock += milliseconds
	} }
}

test('a cold cache shares one fetch across concurrent requests', async () => {
	let calls = 0
	let resolve
	const upstream = new Promise((done) => {
		resolve = done
	})
	const { cache } = cacheFixture(() => {
		calls++
		return upstream
	})
	const requests = Array.from({ length: 10 }, () => cache.get())
	await setImmediate()
	assert.equal(calls, 1)
	resolve({ date: '2026-12-07', content: 'fresh' })
	const results = await Promise.all(requests)
	assert.ok(results.every(result => result.data.content === 'fresh' && !result.stale))
	assert.equal((await cache.get()).cached, true)
	assert.equal(calls, 1)
})

test('a startup snapshot preserves its original fetch time and beats older storage', async () => {
	let calls = 0
	const originalFetchTime = instant - 100
	const { cache } = cacheFixture(async () => {
		calls++
		return { date: '2026-12-07' }
	}, { value: { date: '2026-12-06' }, fetchedAt: instant - 2000 }, async () => ({
		value: { date: '2026-12-07' },
		fetchedAt: originalFetchTime,
	}))
	const result = await cache.get()
	assert.equal(result.cached, true)
	assert.equal(result.stale, false)
	assert.equal(result.fetchedAt, new Date(originalFetchTime).toISOString())
	assert.equal(calls, 0)
})

test('stale requests await one shared refresh when no platform lifetime is provided', async () => {
	let resolve
	let calls = 0
	const { cache } = cacheFixture(() => {
		calls++
		return new Promise((done) => {
			resolve = done
		})
	}, { value: { date: '2026-12-07', content: 'saved' }, fetchedAt: instant - 2000 })
	let settled = false
	const requests = Promise.all([cache.get(), cache.get()]).then((results) => {
		settled = true
		return results
	})
	await setImmediate()
	assert.equal(settled, false)
	assert.equal(calls, 1)
	resolve({ date: '2026-12-07', content: 'updated' })
	const results = await requests
	assert.ok(results.every(result => result.data.content === 'updated' && !result.stale && !result.cached))
	assert.equal((await cache.get()).data.content, 'updated')
})

test('platform waitUntil retains immediate stale responses and tracks refresh completion', async () => {
	let resolve
	let calls = 0
	const { cache } = cacheFixture(() => {
		calls++
		return new Promise((done) => {
			resolve = done
		})
	}, { value: { date: '2026-12-07', content: 'saved' }, fetchedAt: instant - 2000 })
	const lifetimes = []
	const context = { waitUntil: promise => lifetimes.push(promise) }
	const results = await Promise.all([cache.get(context), cache.get(context)])
	assert.ok(results.every(result => result.data.content === 'saved' && result.stale))
	assert.equal(calls, 1)
	assert.equal(lifetimes.length, 2)
	let completed = false
	const lifetime = Promise.all(lifetimes).then(() => {
		completed = true
	})
	await setImmediate()
	assert.equal(completed, false)
	resolve({ date: '2026-12-07', content: 'updated' })
	await lifetime
	assert.equal((await cache.get()).data.content, 'updated')
})

test('failed platform registration falls back to an awaited refresh', async () => {
	let resolve
	const { cache } = cacheFixture(() => new Promise((done) => {
		resolve = done
	}), { value: { date: '2026-12-07', content: 'saved' }, fetchedAt: instant - 2000 })
	let settled = false
	const request = cache.get({
		waitUntil: () => {
			throw new Error('host unavailable')
		},
	}).then((result) => {
		settled = true
		return result
	})
	await setImmediate()
	assert.equal(settled, false)
	resolve({ date: '2026-12-07', content: 'updated' })
	assert.equal((await request).data.content, 'updated')
})

test('background refresh failures retain old data and settle the platform lifetime', async () => {
	let calls = 0
	const { cache } = cacheFixture(async () => {
		calls++
		throw new Error('offline')
	}, { value: { date: '2026-12-07', content: 'saved' }, fetchedAt: instant - 2000 })
	const lifetimes = []
	assert.equal((await cache.get({ waitUntil: promise => lifetimes.push(promise) })).data.content, 'saved')
	await Promise.all(lifetimes)
	assert.equal((await cache.get()).data.content, 'saved')
	assert.equal(calls, 1)
})

test('upstream failure retains stale data and rate limits retries', async () => {
	let calls = 0
	const { cache, advance } = cacheFixture(async () => {
		calls++
		throw new Error('offline')
	}, { value: { date: '2026-12-07' }, fetchedAt: instant - 2000 })
	assert.equal((await cache.get()).stale, true)
	await setImmediate()
	assert.equal((await cache.get()).stale, true)
	assert.equal(calls, 1)
	advance(501)
	await cache.get()
	await setImmediate()
	assert.equal(calls, 2)
})

test('expired cache cannot silently serve arbitrarily old data', async () => {
	const { cache } = cacheFixture(async () => {
		throw new Error('offline')
	}, {
		value: { date: '2026-12-06' },
		fetchedAt: instant - 6000,
	})
	await assert.rejects(cache.get(), /offline/)
	await assert.rejects(cache.get(), /temporarily unavailable/)
})

test('a failed awaited refresh cannot exceed the stale fallback age limit', async () => {
	let reject
	const { cache, advance } = cacheFixture(() => new Promise((_, fail) => {
		reject = fail
	}), { value: { date: '2026-12-07' }, fetchedAt: instant - 4900 })
	const request = cache.get()
	await setImmediate()
	advance(101)
	reject(new Error('offline'))
	await assert.rejects(request, /offline/)
})

test('synchronous loader failures release the pending request for later retries', async () => {
	let calls = 0
	const { cache, advance } = cacheFixture(() => {
		calls++
		if (calls === 1)
			throw new Error('offline')
		return { date: '2026-12-07', content: 'recovered' }
	})
	await assert.rejects(cache.get(), /offline/)
	advance(501)
	assert.equal((await cache.get()).data.content, 'recovered')
	assert.equal(calls, 2)
})

test('a date rollover marks a young cache stale without relabeling it', async () => {
	const { cache } = cacheFixture(async () => {
		throw new Error('offline')
	}, {
		value: { date: '2026-12-06' },
		fetchedAt: instant - 100,
	})
	const result = await cache.get()
	assert.equal(result.data.date, '2026-12-06')
	assert.equal(result.stale, true)
	assert.equal(shanghaiDate(Date.parse('2026-12-06T16:00:00Z')), '2026-12-07')
})

test('an unpublished new edition cannot trigger a fetch for every reader', async () => {
	let calls = 0
	const { cache, advance } = cacheFixture(async () => {
		calls++
		return { date: '2026-12-06' }
	})
	assert.equal((await cache.get()).stale, true)
	await cache.get()
	await cache.get()
	assert.equal(calls, 1)
	advance(501)
	await cache.get()
	await setImmediate()
	assert.equal(calls, 2)
})

test('briefings require the requested publication date and real content', () => {
	const raw = {
		date: '2026-12-07',
		news: Array.from({ length: 15 }, (_, i) => `新闻 ${i + 1}`),
		updated_at: instant,
		image: 'javascript:alert(1)',
	}
	const parsed = parseBriefing(JSON.stringify(raw), '2026-12-07')
	assert.equal(parsed.news.length, 15)
	assert.equal(parsed.imageUrl, '')
	assert.throws(() => parseBriefing(JSON.stringify(raw), '2026-12-06'), /date or content/)
	assert.throws(() => parseBriefing(JSON.stringify({ ...raw, news: [' '] }), raw.date), /date or content/)
	assert.throws(() => parseBriefing(JSON.stringify({ ...raw, updated_at: instant - 86400000 }), raw.date), /update time/)
})

// Excerpts preserve the real source's nested icon list and distinct period markup.
const weatherHead = '<input id="fc_24h_internal_update_time" value="2026-12-07 07:30"><input id="hidden_title" value="12月07日08时 周一 中雪转小雪 2/0°C">'
const weatherDay = `${weatherHead}<div id="today"><ul><li><h1>7日白天</h1><div><li>天气图标</li></div><p class="wea">中雪</p><p class="tem"><span>2</span><em>°C</em></p><p class="win"><span title="东北风"></span><span>&lt;3级</span></p></li><li><h1>7日夜间</h1><p class="wea">小雪</p><p class="tem"><span>0</span><em>°C</em></p></li></ul></div>`
const weatherWeek = `${weatherHead}<div id="7d"><ul><li><h1>7日（今天）</h1><p class="wea">中雪转小雪</p><p class="tem"><span>2</span>/<i>0℃</i></p></li></ul></div>`

test('weather parses real day/night and seven-day structures', () => {
	const today = parseWeatherPage(weatherDay, instant)
	const week = parseWeatherPage(weatherWeek, instant)
	assert.equal(today.high, 2)
	assert.equal(today.low, 0)
	assert.equal(today.day, '中雪')
	assert.equal(today.night, '小雪')
	assert.equal(today.wind, '东北风 <3级')
	assert.equal(week.high, today.high)
	assert.equal(week.night, today.night)
})

test('weather rejects obsolete, mismatched and incomplete forecasts', () => {
	assert.throws(() => parseWeatherPage(weatherDay, instant + 86400000), /not current/)
	assert.throws(() => parseWeatherPage(weatherDay.replace('12月07日', '12月06日'), instant), /does not match/)
	assert.throws(() => parseWeatherPage(weatherDay.replace('<span>2</span>', '<span></span>'), instant), /incomplete temperature/)
	assert.throws(() => parseWeatherPage(weatherWeek.replace('<span>2</span>', '<span>-1</span>'), instant), /below its low/)
})
