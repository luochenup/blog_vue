import { briefingCache } from '../utils/daily-data'

export default defineEventHandler(async (event) => {
	try {
		const result = await briefingCache.get()
		setHeader(event, 'Cache-Control', 'public, max-age=60, stale-while-revalidate=300')
		return result
	}
	catch {
		throw createError({ statusCode: 503, statusMessage: 'Daily briefing unavailable', message: '早报暂不可用，请稍后重试' })
	}
})
