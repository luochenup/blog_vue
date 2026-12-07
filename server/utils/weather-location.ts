export interface WeatherCity {
	city: string
	code: string
}

export const defaultWeatherCity: WeatherCity = { city: '郑州', code: '101180101' }

type LocationFailure = 'invalid-coordinates' | 'unsupported-region' | 'location-unavailable'

export class WeatherLocationError extends Error {
	reason: LocationFailure

	constructor(reason: LocationFailure, message: string) {
		super(message)
		this.reason = reason
		this.name = 'WeatherLocationError'
	}
}

function coordinate(value: unknown, limit: number) {
	if (typeof value !== 'number' && (typeof value !== 'string' || value.length > 64
		|| !/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(value.trim()))) {
		throw new WeatherLocationError('invalid-coordinates', '定位坐标无效，请重新定位')
	}
	const parsed = Number(value)
	if (!Number.isFinite(parsed) || Math.abs(parsed) > limit)
		throw new WeatherLocationError('invalid-coordinates', '定位坐标无效，请重新定位')
	return parsed
}

/** A missing pair keeps the default endpoint compatible; a partial pair is invalid. */
export function parseWeatherCoordinates(query: { lat?: unknown, lon?: unknown }) {
	if (query.lat === undefined && query.lon === undefined)
		return null
	return { lat: coordinate(query.lat, 90), lon: coordinate(query.lon, 180) }
}

function validCityName(value: unknown): value is string {
	return typeof value === 'string' && value === value.trim()
		&& /^[\p{L}\p{N} ·().（）-]{1,48}$/u.test(value) && /[\p{L}\p{N}]/u.test(value)
}

export function isWeatherCity(value: unknown): value is WeatherCity {
	if (!value || typeof value !== 'object')
		return false
	const city = value as WeatherCity
	return typeof city.code === 'string' && /^101\d{6}$/.test(city.code) && validCityName(city.city)
}

export function parseWeatherStation(value: unknown): WeatherCity {
	const result = value as { status?: unknown, data?: { station?: { areaid?: unknown, namecn?: unknown } } } | null
	const station = result?.data?.station
	if (result?.status !== 'success' || !station || typeof station.areaid !== 'string'
		|| !/^\d{9}$/.test(station.areaid) || !validCityName(station.namecn)) {
		throw new WeatherLocationError('location-unavailable', '暂时无法识别所在城市，请稍后重新定位')
	}
	if (!station.areaid.startsWith('101'))
		throw new WeatherLocationError('unsupported-region', '当前地区暂不支持中国天气网预报')
	return { city: station.namecn, code: station.areaid }
}

async function limitedJson(response: Response) {
	const limit = 16 * 1024
	if (Number(response.headers.get('content-length')) > limit || !response.body)
		throw new Error('Invalid station response size')
	const reader = response.body.getReader()
	const chunks: Uint8Array[] = []
	let length = 0
	try {
		for (;;) {
			const { done, value } = await reader.read()
			if (done)
				break
			length += value.byteLength
			if (length > limit)
				throw new Error('Station response too large')
			chunks.push(value)
		}
	}
	finally {
		await reader.cancel().catch(() => {})
		reader.releaseLock()
	}
	const bytes = new Uint8Array(length)
	let offset = 0
	for (const chunk of chunks) {
		bytes.set(chunk, offset)
		offset += chunk.length
	}
	return JSON.parse(new TextDecoder().decode(bytes)) as unknown
}

interface LocationOptions {
	fetch?: typeof fetch
	now?: () => number
	maxEntries?: number
	maxAge?: number
	timeout?: number
}

export function createWeatherLocationResolver(options: LocationOptions = {}) {
	const request = options.fetch || fetch
	const now = options.now || Date.now
	const maxEntries = Math.max(1, options.maxEntries || 256)
	const maxAge = options.maxAge || 24 * 60 * 60 * 1000
	const entries = new Map<string, { expiresAt: number, result: Promise<WeatherCity> }>()

	return async (latitude: number, longitude: number): Promise<WeatherCity> => {
		const coordinates = parseWeatherCoordinates({ lat: latitude, lon: longitude })!
		// Only an approximate 1 km grid is sent upstream or retained in memory.
		// Coordinates are never persisted in Nitro storage or returned to the browser.
		const lat = Number(coordinates.lat.toFixed(2))
		const lng = Number(coordinates.lon.toFixed(2))
		const key = `${lat},${lng}`
		const saved = entries.get(key)
		if (saved && saved.expiresAt > now()) {
			entries.delete(key)
			entries.set(key, saved)
			return saved.result
		}
		entries.delete(key)
		const controller = new AbortController()
		const timer = setTimeout(() => controller.abort(), options.timeout || 4000)
		const result = (async () => {
			try {
				// This is the endpoint used by China Weather's own city selector.
				const url = new URL('https://d4.weather.com.cn/geong/v1/api')
				url.searchParams.set('params', JSON.stringify({ method: 'stationinfo', lat, lng }))
				const response = await request(url, {
					signal: controller.signal,
					redirect: 'error',
					headers: {
						'User-Agent': 'LuochenBlog/1.0 (location-weather-cache)',
						'Referer': 'https://yidian.weather.com.cn/city/citysearch.shtml',
					},
				})
				if (!response.ok)
					throw new Error('Station service unavailable')
				return parseWeatherStation(await limitedJson(response))
			}
			catch (error) {
				if (error instanceof WeatherLocationError)
					throw error
				throw new WeatherLocationError('location-unavailable', '暂时无法识别所在城市，请稍后重新定位')
			}
			finally {
				clearTimeout(timer)
			}
		})()
		const entry = { expiresAt: now() + maxAge, result }
		entries.set(key, entry)
		while (entries.size > maxEntries)
			entries.delete(entries.keys().next().value!)
		try {
			return await result
		}
		catch (error) {
			if (entries.get(key) === entry)
				entries.delete(key)
			throw error
		}
	}
}

export const resolveWeatherCity = createWeatherLocationResolver()
