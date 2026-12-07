import type { DailyBriefing } from '../../shared/types/daily-data'
import type { WeatherCity } from './weather-location.ts'
import { shanghaiDate } from './daily-cache.ts'
import { defaultWeatherCity, isWeatherCity } from './weather-location.ts'
import { parseWeatherPage } from './weather-parser.ts'

// Public static editions allow direct retrieval without the old image API/proxy.
const briefingHosts = [
	'https://60s-static.viki.moe/60s/',
	'https://cdn.jsdmirror.com/gh/vikiboss/60s-static-host@main/static/60s/',
]

function safeUrl(value: unknown) {
	if (typeof value !== 'string')
		return ''
	try {
		const url = new URL(value)
		return ['http:', 'https:'].includes(url.protocol) ? url.href : ''
	}
	catch {
		return ''
	}
}

export function parseBriefing(text: string, expectedDate: string): DailyBriefing {
	const raw = JSON.parse(text)
	if (!raw || raw.date !== expectedDate || !Array.isArray(raw.news)
		|| raw.news.length < 5 || raw.news.length > 50
		|| !raw.news.every((item: unknown) => typeof item === 'string' && item.trim().length > 0 && item.length < 2000)) {
		throw new Error('Invalid briefing date or content')
	}
	const updatedAt = new Date(raw.updated_at || raw.created_at).toISOString()
	if (shanghaiDate(Date.parse(updatedAt)) !== expectedDate)
		throw new Error('Invalid briefing update time')
	return {
		date: expectedDate,
		news: raw.news.map((item: string) => item.trim()),
		tip: typeof raw.tip === 'string' ? raw.tip.slice(0, 1000) : '',
		imageUrl: safeUrl(raw.image),
		source: '每天60秒读懂世界',
		sourceUrl: safeUrl(raw.link) || 'https://github.com/vikiboss/60s-static-host',
		updatedAt,
	}
}

async function firstValid<T>(urls: string[], parse: (text: string) => T, timeout: number) {
	const controllers = urls.map(() => new AbortController())
	try {
		return await Promise.any(urls.map(async (url, index) => {
			const timer = setTimeout(() => controllers[index]!.abort(), timeout)
			try {
				const response = await fetch(url, {
					signal: controllers[index]!.signal,
					headers: { 'User-Agent': 'LuochenBlog/1.0 (daily-briefing-weather-cache)' },
				})
				if (!response.ok)
					throw new Error(`Upstream status ${response.status}`)
				const text = await response.text()
				if (text.length > 1024 * 1024)
					throw new Error('Upstream response too large')
				return parse(text)
			}
			finally {
				clearTimeout(timer)
			}
		}))
	}
	finally {
		controllers.forEach(controller => controller.abort())
	}
}

export async function fetchBriefing() {
	const now = Date.now()
	// Before publication, yesterday's edition retains its actual date.
	for (const date of [shanghaiDate(now), shanghaiDate(now - 24 * 60 * 60 * 1000)]) {
		try {
			return await firstValid(briefingHosts.map(host => `${host}${date}.json`), text => parseBriefing(text, date), 6000)
		}
		catch {
			// An unavailable edition must not hide the latest published briefing.
		}
	}
	throw new Error('No recent briefing available')
}

export function fetchWeather(city: WeatherCity = defaultWeatherCity) {
	if (!isWeatherCity(city))
		throw new Error('Invalid weather city')
	const pages = ['weather1d', 'weather'].map(period => `https://www.weather.com.cn/${period}/${city.code}.shtml`)
	return firstValid(pages, text => parseWeatherPage(text, Date.now(), city), 4000)
}
