import type { CityWeather } from '../../shared/types/daily-data'
import type { WeatherCity } from './weather-location.ts'
import { createDailyCache } from './daily-cache.ts'
import { isWeatherCity } from './weather-location.ts'

type LocatedWeather = CityWeather & { cityCode: string }

interface CityCacheOptions {
	load: (city: WeatherCity) => Promise<LocatedWeather>
	store: () => {
		getItem: (key: string) => Promise<unknown>
		setItem: (key: string, value: unknown) => Promise<unknown>
	}
	maxCities?: number
	now?: () => number
}

/** Each city owns its forecast and pending refresh; no default snapshot is reused. */
export function createCityWeatherCache(options: CityCacheOptions) {
	const caches = new Map<string, ReturnType<typeof createDailyCache<LocatedWeather>>>()
	const maxCities = Math.max(1, options.maxCities || 64)

	return {
		get(city: WeatherCity) {
			if (!isWeatherCity(city))
				throw new Error('Invalid weather city')
			let cache = caches.get(city.code)
			if (cache) {
				caches.delete(city.code)
			}
			else {
				cache = createDailyCache<LocatedWeather>({
					key: `daily-data:weather:city:v1:${city.code}`,
					load: () => options.load(city),
					validate: (value): value is LocatedWeather => !!value && typeof value === 'object'
						&& (value as LocatedWeather).cityCode === city.code && (value as LocatedWeather).city === city.city
						&& typeof (value as LocatedWeather).date === 'string'
						&& Number.isFinite((value as LocatedWeather).high) && Number.isFinite((value as LocatedWeather).low),
					store: options.store,
					maxAge: 15 * 60 * 1000,
					maxStale: 24 * 60 * 60 * 1000,
					retryDelay: 30 * 1000,
					now: options.now,
				})
			}
			caches.set(city.code, cache)
			while (caches.size > maxCities)
				caches.delete(caches.keys().next().value!)
			return cache.get()
		},
	}
}
