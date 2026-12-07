export default defineEventHandler(async (event) => {
	console.log('备用API: /api/novels-fallback called')
	
	// 设置CORS头
	setHeaders(event, {
		'Access-Control-Allow-Origin': '*',
		'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
		'Access-Control-Allow-Headers': 'Content-Type, Authorization',
		'Cache-Control': 'public, max-age=300, stale-while-revalidate=600',
		'Content-Type': 'application/json'
	})
	
	// 处理OPTIONS请求
	if (event.method === 'OPTIONS') {
		return { status: 'ok' }
	}
	
	try {
		// 返回静态数据作为备用方案
		const fallbackNovels = [
			{
				title: "备用数据：今天的心情",
				description: "这是备用API返回的数据",
				date: "2025-01-15T15:20:00",
				updated: "2025-01-15T15:20:00",
				mood: "平静",
				weather: "晴天",
				location: "家里",
				tags: ["备用", "心情", "日常"],
				image: "",
				video: [],
				content: "这是备用API提供的数据，确保系统在主要API失败时仍能正常工作。",
				_path: "/novel/备用数据"
			}
		]
		
		console.log(`备用API: 成功返回 ${fallbackNovels.length} 条小说`)
		
		return fallbackNovels
		
	} catch (error) {
		console.error('备用API: 获取小说数据失败:', error)
		
		// 返回错误响应
		throw createError({
			statusCode: 500,
			statusMessage: 'Failed to fetch novels from fallback API',
			data: {
				message: 'Fallback API failed to fetch novels',
				error: error instanceof Error ? error.message : 'Unknown error'
			}
		})
	}
})
