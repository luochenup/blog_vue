import type { CityWeather, DailyDataResponse } from '../types/daily-data.ts'
import { shouldReplaceDailyData } from './daily-data.ts'

export interface WeatherCoordinates {
	latitude: number
	longitude: number
}

export interface LocationWeatherState {
	status: 'idle' | 'locating' | 'ready' | 'denied' | 'unavailable'
	coordinates: WeatherCoordinates | null
	key: string
	responseKey: string
	response: DailyDataResponse<CityWeather> | null
	loading: boolean
	error: string | null
}

interface LocationWeatherOptions {
	geolocation?: Pick<Geolocation, 'watchPosition' | 'clearWatch'>
	secureContext: boolean
	available: boolean
	fetchWeather: (coordinates: WeatherCoordinates, signal: AbortSignal) => Promise<DailyDataResponse<CityWeather>>
	now?: () => number
}

export function createLocationWeatherState(): LocationWeatherState {
	return { status: 'idle', coordinates: null, key: '', responseKey: '', response: null, loading: false, error: null }
}

/** City forecasts only need coarse coordinates; never persist a visitor's precise position. */
export function weatherCoordinates(latitude: number, longitude: number): WeatherCoordinates {
	if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180)
		throw new Error('Invalid coordinates')
	return { latitude: Number(latitude.toFixed(2)), longitude: Number(longitude.toFixed(2)) }
}

export function createLocationWeatherController(state: LocationWeatherState, options: LocationWeatherOptions) {
	const now = options.now || Date.now
	const cache = new Map<string, { response: DailyDataResponse<CityWeather>, checkedAt: number }>()
	let watchId: number | null = null
	let watchGeneration = 0
	let request: { key: string, abort: AbortController, task: Promise<void> } | null = null
	let forceNext = false

	function stop() {
		watchGeneration++
		if (watchId !== null)
			options.geolocation?.clearWatch(watchId)
		watchId = null
		request?.abort.abort()
		request = null
		state.loading = false
		if (state.status === 'locating')
			state.status = 'idle'
	}

	function fetchWeather(force = false): Promise<void> | undefined {
		if (!state.coordinates || state.status !== 'ready')
			return
		const key = state.key
		if (request?.key === key)
			return request.task
		request?.abort.abort()
		request = null
		const saved = cache.get(key)
		if (saved) {
			state.response = saved.response
			state.responseKey = key
			if (!force && now() - saved.checkedAt < 5 * 60 * 1000) {
				state.loading = false
				state.error = null
				return
			}
		}
		state.loading = true
		state.error = null
		const abort = new AbortController()
		const coordinates = state.coordinates
		const task = Promise.resolve().then(() => {
			if (!abort.signal.aborted)
				return options.fetchWeather(coordinates, abort.signal)
		}).then((response) => {
			if (abort.signal.aborted)
				return
			if (response?.success !== true || !response.data?.city || !response.data.date || !response.fetchedAt)
				throw new Error('Invalid weather response')
			const previous = cache.get(key)?.response
			const next = previous && previous.data.cityCode === response.data.cityCode && !shouldReplaceDailyData(previous, response)
				? previous
				: response
			cache.delete(key)
			cache.set(key, { response: next, checkedAt: now() })
			if (cache.size > 20)
				cache.delete(cache.keys().next().value!)
			if (state.key === key) {
				state.response = next
				state.responseKey = key
			}
		}).catch((error: unknown) => {
			if (!abort.signal.aborted && state.key === key) {
				const reason = (error as { data?: { data?: { reason?: string } } })?.data?.data?.reason
				state.error = reason === 'unsupported-region'
					? '暂不支持当前位置的天气预报。'
					: '暂时无法获取所在地天气，请稍后重试。'
			}
		}).finally(() => {
			if (request?.abort === abort) {
				state.loading = false
				request = null
			}
		})
		request = { key, abort, task }
		return task
	}

	function start(retry = false) {
		if (watchId !== null && !retry)
			return
		if (state.status === 'denied' && !retry)
			return
		stop()
		if (!options.available) {
			state.status = 'unavailable'
			state.error = '当前站点未启用位置天气服务，正在显示默认城市。'
			return
		}
		if (!options.secureContext || !options.geolocation) {
			state.status = 'unavailable'
			state.error = '此浏览器暂不支持定位，正在显示默认城市。'
			return
		}
		state.status = 'locating'
		state.error = null
		forceNext = retry
		const generation = watchGeneration
		try {
			watchId = options.geolocation.watchPosition((position) => {
				if (generation !== watchGeneration)
					return
				let coordinates: WeatherCoordinates
				try {
					coordinates = weatherCoordinates(position.coords.latitude, position.coords.longitude)
				}
				catch {
					state.status = 'unavailable'
					state.error = '定位信息无效，可点击重新定位。'
					return
				}
				state.coordinates = coordinates
				state.key = `${coordinates.latitude},${coordinates.longitude}`
				state.status = 'ready'
				void fetchWeather(forceNext)
				forceNext = false
			}, (error) => {
				if (generation !== watchGeneration)
					return
				state.status = error.code === 1 ? 'denied' : 'unavailable'
				state.error = error.code === 1
					? '未获得定位权限，可在浏览器设置中允许位置访问后重新定位。'
					: '暂时无法定位，可点击重新定位。'
				if (error.code === 1)
					stop()
			}, { enableHighAccuracy: false, maximumAge: 60 * 1000, timeout: 10000 })
		}
		catch {
			state.status = 'unavailable'
			state.error = '暂时无法定位，可点击重新定位。'
		}
	}

	return { start, stop, refresh: () => fetchWeather(true), check: () => fetchWeather() }
}
