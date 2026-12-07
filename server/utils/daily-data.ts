import type { CityWeather, DailyBriefing, DailyDataResponse } from '../../shared/types/daily-data'
import { useStorage } from 'nitropack/runtime'
import { createDailyCache } from './daily-cache'
import { fetchBriefing, fetchWeather } from './daily-sources'
import { createCityWeatherCache } from './weather-city-cache'

const minute = 60 * 1000
const hour = 60 * minute

async function snapshot(name: string) {
	const saved = await useStorage('assets:daily-data').getItem(`${name}.json`) as DailyDataResponse<unknown> | null
	if (!saved?.success || typeof saved.fetchedAt !== 'string')
		return null
	// Preserve the original fetch time so a restart never makes old data fresh.
	return { value: saved.data, fetchedAt: Date.parse(saved.fetchedAt) }
}

export const briefingCache = createDailyCache<DailyBriefing>({
	key: 'daily-data:briefing:v1',
	load: fetchBriefing,
	validate: (value): value is DailyBriefing => !!value && typeof value === 'object'
		&& typeof (value as DailyBriefing).date === 'string' && Array.isArray((value as DailyBriefing).news),
	store: () => useStorage('cache'),
	seed: () => snapshot('zaobao'),
	maxAge: hour,
	maxStale: 48 * hour,
	retryDelay: minute,
})

export const weatherCache = createDailyCache<CityWeather>({
	key: 'daily-data:weather:v1',
	load: fetchWeather,
	validate: (value): value is CityWeather => !!value && typeof value === 'object'
		&& typeof (value as CityWeather).date === 'string' && Number.isFinite((value as CityWeather).high)
		&& Number.isFinite((value as CityWeather).low),
	store: () => useStorage('cache'),
	seed: () => snapshot('weather'),
	maxAge: 15 * minute,
	maxStale: 24 * hour,
	retryDelay: 30 * 1000,
})

export const locatedWeatherCache = createCityWeatherCache({
	load: fetchWeather,
	store: () => useStorage('cache'),
})
