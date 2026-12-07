import type { WeatherCity } from './weather-location.ts'
import { defaultWeatherCity, isWeatherCity } from './weather-location.ts'

export interface ParsedWeather {
	city: string
	cityCode: string
	date: string
	updatedAt: string
	source: '中国天气网'
	sourceUrl: string
	high: number
	low: number
	day: string
	night: string
	wind?: string
}

const shanghaiOffset = 8 * 60 * 60 * 1000

function textContent(value: string) {
	const entities: Record<string, string> = {
		amp: '&',
		lt: '<',
		gt: '>',
		quot: '"',
		apos: '\'',
		nbsp: ' ',
	}
	return value.replace(/<\/?[a-z][^>]*>/gi, '')
		.replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi, (_, entity: string) => {
			if (entity[0] !== '#')
				return entities[entity.toLowerCase()] || ''
			const number = entity[1]?.toLowerCase() === 'x'
				? Number.parseInt(entity.slice(2), 16)
				: Number.parseInt(entity.slice(1), 10)
			return number >= 0 && number <= 0x10FFFF ? String.fromCodePoint(number) : ''
		})
		.replace(/\s+/g, ' ')
		.trim()
}

function inputValue(html: string, id: string) {
	const input = html.match(new RegExp(`<input\\b(?=[^>]*\\bid=["']${id}["'])[^>]*>`, 'i'))?.[0]
	return input?.match(/\bvalue=["']([^"']*)["']/i)?.[1]
}

function paragraph(html: string, className: string) {
	return html.match(new RegExp(`<p\\b(?=[^>]*\\bclass=["'][^"']*\\b${className}\\b[^"']*["'])[^>]*>([\\s\\S]*?)<\\/p>`, 'i'))?.[1] || ''
}

function temperature(value: string | undefined) {
	const normalized = textContent(value || '').replace(/[℃°C\s]/g, '')
	if (!/^-?\d{1,2}(?:\.\d)?$/.test(normalized))
		throw new Error('Weather forecast has an incomplete temperature')
	const parsed = Number(normalized)
	if (parsed < -80 || parsed > 65)
		throw new Error('Weather forecast temperature is out of range')
	return parsed
}

function description(html: string) {
	const value = textContent(paragraph(html, 'wea'))
	if (!value || value.length > 48)
		throw new Error('Weather forecast has an incomplete description')
	return value
}

function forecastTime(html: string, fetchedAt: number) {
	const value = inputValue(html, 'fc_24h_internal_update_time') || ''
	const full = value.match(/^(\d{4})-(\d{2})-(\d{2})\s+(\d{2}):(\d{2})(?::\d{2})?$/)
	const compact = value.match(/^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})?$/)
	const parts = full || compact
	if (!parts || !Number.isFinite(fetchedAt))
		throw new Error('Weather forecast has no valid publication date')

	const [, year, month, day, hour, minute = '00'] = parts
	// The seven-day page has an hourly edition code plus its actual issue time.
	const clock = !full && inputValue(html, 'update_time')?.match(/^(\d{2}):(\d{2})$/)
	const updatedAt = `${year}-${month}-${day}T${clock ? clock[1] : hour}:${clock ? clock[2] : minute}:00+08:00`
	const date = `${year}-${month}-${day}`
	const epoch = Date.parse(updatedAt)
	if (!Number.isFinite(epoch) || new Date(epoch + shanghaiOffset).toISOString().slice(0, 16) !== updatedAt.slice(0, 16))
		throw new Error('Weather forecast has an invalid publication date')

	const today = new Date(fetchedAt + shanghaiOffset).toISOString().slice(0, 10)
	if (date !== today || epoch > fetchedAt + 30 * 60 * 1000)
		throw new Error('Weather forecast publication date is not current')

	const title = inputValue(html, 'hidden_title')?.match(/(\d{1,2})月(\d{1,2})日/)
	if (!title || Number(title[1]) !== Number(month) || Number(title[2]) !== Number(day))
		throw new Error('Weather forecast date does not match its publication date')
	return { date, updatedAt, dayOfMonth: Number(day) }
}

function windDescription(blocks: string[]) {
	const paragraphs = blocks.map(block => paragraph(block, 'win'))
	const directions = [...new Set(paragraphs.flatMap(block => [...block.matchAll(/\btitle=["']([^"']+)["']/gi)].map(match => textContent(match[1]!))))]
	const levels = [...new Set(paragraphs.flatMap(block => textContent(block).match(/[<≤]?\s*\d+(?:\s*[-~—]\s*\d+)?级/g) || []).map(value => value.trim()))]
	return [directions.join('转'), levels.join('转')].filter(Boolean).join(' ') || undefined
}

/** Parse the public forecast HTML only; freshness and missing fields must fail closed. */
export function parseWeatherPage(html: string, fetchedAt = Date.now(), city: WeatherCity = defaultWeatherCity): ParsedWeather {
	if (!isWeatherCity(city))
		throw new Error('Invalid weather city')
	const { date, updatedAt, dayOfMonth } = forecastTime(html, fetchedAt)
	let high: number
	let low: number
	let day: string
	let night: string
	let blocks: string[]
	let sourceUrl: string

	const todayStart = html.search(/<div\b[^>]+\bid=["']today["']/i)
	if (todayStart >= 0) {
		// A sky tooltip contains nested <li> elements, so split at period headings.
		const periods = [...html.slice(todayStart).matchAll(/<h1>\s*(\d{1,2})日(白天|夜间)\s*<\/h1>([\s\S]*?)(?=<h1>|$)/g)]
		const daytime = periods.find(period => period[2] === '白天')
		const nighttime = periods.find(period => period[2] === '夜间')
		if (!daytime || !nighttime || Number(daytime[1]) !== dayOfMonth || Number(nighttime[1]) !== dayOfMonth)
			throw new Error('Weather forecast has no complete day and night periods')
		blocks = [daytime[3]!, nighttime[3]!]
		high = temperature(paragraph(blocks[0]!, 'tem').match(/<span\b[^>]*>([\s\S]*?)<\/span>/i)?.[1])
		low = temperature(paragraph(blocks[1]!, 'tem').match(/<span\b[^>]*>([\s\S]*?)<\/span>/i)?.[1])
		day = description(blocks[0]!)
		night = description(blocks[1]!)
		sourceUrl = `https://www.weather.com.cn/weather1d/${city.code}.shtml`
	}
	else {
		const weekStart = html.search(/<div\b[^>]+\bid=["']7d["']/i)
		const first = weekStart >= 0 && html.slice(weekStart).match(/<li\b[^>]*>([\s\S]*?)<\/li>/i)?.[1]
		const heading = first && first.match(/<h1>\s*(\d{1,2})日/)
		if (!first || !heading || Number(heading[1]) !== dayOfMonth)
			throw new Error('Weather forecast has no current daily period')
		blocks = [first]
		const temperatures = paragraph(first, 'tem')
		high = temperature(temperatures.match(/<span\b[^>]*>([\s\S]*?)<\/span>/i)?.[1])
		low = temperature(temperatures.match(/<i\b[^>]*>([\s\S]*?)<\/i>/i)?.[1])
		const descriptions = description(first).split('转')
		if (descriptions.length > 2 || descriptions.some(value => !value))
			throw new Error('Weather forecast has an invalid daily description')
		day = descriptions[0]!
		night = descriptions[1] || day
		sourceUrl = `https://www.weather.com.cn/weather/${city.code}.shtml`
	}
	if (high < low)
		throw new Error('Weather forecast high temperature is below its low temperature')
	return { city: city.city, cityCode: city.code, date, updatedAt, source: '中国天气网', sourceUrl, high, low, day, night, wind: windDescription(blocks) }
}
