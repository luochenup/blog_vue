export interface DailyBriefing {
	date: string
	news: string[]
	tip: string
	imageUrl: string
	source: string
	sourceUrl: string
	updatedAt: string
}

export interface CityWeather {
	city: string
	cityCode?: string
	date: string
	updatedAt: string
	source: string
	sourceUrl: string
	high: number
	low: number
	day: string
	night: string
	wind?: string
}

export interface DailyDataResponse<T> {
	success: true
	data: T
	fetchedAt: string
	stale: boolean
	cached: boolean
}
