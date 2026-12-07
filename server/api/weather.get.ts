import { locatedWeatherCache, weatherCache } from '../utils/daily-data'
import { parseWeatherCoordinates, resolveWeatherCity, WeatherLocationError } from '../utils/weather-location'

export default defineEventHandler(async (event) => {
	const query = getQuery(event)
	const hasLocation = query.lat !== undefined || query.lon !== undefined
	setHeader(event, 'Cache-Control', hasLocation ? 'private, no-store' : 'public, max-age=60, stale-while-revalidate=300')
	try {
		const coordinates = parseWeatherCoordinates(query)
		if (!coordinates)
			return await weatherCache.get()
		const city = await resolveWeatherCity(coordinates.lat, coordinates.lon)
		return await locatedWeatherCache.get(city)
	}
	catch (error) {
		if (error instanceof WeatherLocationError) {
			throw createError({
				statusCode: error.reason === 'invalid-coordinates' ? 400 : 503,
				statusMessage: error.reason === 'invalid-coordinates' ? 'Invalid location' : 'Weather location unavailable',
				message: error.message,
				data: { reason: error.reason },
			})
		}
		throw createError({ statusCode: 503, statusMessage: 'Weather unavailable', message: '天气暂不可用，请稍后重试', data: { reason: 'weather-unavailable' } })
	}
})
