export default defineEventHandler(async (event) => {
	// 添加请求日志
	const startTime = Date.now()
	const requestId = Math.random().toString(36).substring(7)
	
	console.log(`[${requestId}] API: /api/novels called at ${new Date().toISOString()}`)
	
	// 设置CORS头，确保Vercel兼容性
	setHeaders(event, {
		'Access-Control-Allow-Origin': '*',
		'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
		'Access-Control-Allow-Headers': 'Content-Type, Authorization',
		'Cache-Control': 'public, max-age=300, stale-while-revalidate=600'
	})
	
	// 处理OPTIONS请求
	if (event.method === 'OPTIONS') {
		return { status: 'ok' }
	}
	
	try {
		// 临时返回静态数据，避免复杂的服务器端查询问题
		const staticNovels = [
			{
				title: "今天的心情",
				description: "记录一下今天的心情和感受",
				date: "2025-01-15T15:20:00",
				updated: "2025-01-15T15:20:00",
				mood: "平静",
				weather: "晴天",
				location: "家里",
				tags: ["心情", "日常", "思考"],
				image: "",
				video: [],
				content: "今天天气很好，阳光透过窗户洒在桌面上，感觉特别温暖。坐在电脑前，突然想记录一下最近的心情。",
				_path: "/novel/第一章-开始"
			},
			{
				title: "咖啡时光",
				description: "今天去了一家新开的咖啡店，感觉很棒",
				date: "2025-01-15T14:30:00",
				updated: "2025-01-15T14:30:00",
				mood: "满足",
				weather: "阴天",
				location: "咖啡店",
				tags: ["咖啡", "生活", "放松", "美食"],
				image: "",
				video: [],
				content: "今天去了一家新开的咖啡店，环境很好，咖啡也很香，在这里坐了一下午，感觉很放松。",
				_path: "/novel/生活记录-咖啡时光"
			},
			{
				title: "OceanBase体验",
				description: "记录使用OceanBase数据库的体验",
				date: "2025-01-15T10:00:00",
				updated: "2025-01-15T10:00:00",
				mood: "思考",
				weather: "晴天",
				location: "公司",
				tags: ["数据库", "OceanBase", "技术", "工作"],
				image: "",
				video: [],
				content: "今天在工作中使用了OceanBase数据库，感觉性能很不错，分布式架构设计得很巧妙。",
				_path: "/novel/生活记录-OceanBase体验"
			}
		]
		
		const duration = Date.now() - startTime
		console.log(`[${requestId}] API: /api/novels 成功返回 ${staticNovels.length} 条小说，耗时 ${duration}ms`)
		
		// 设置响应头
		setHeaders(event, {
			'X-Request-ID': requestId,
			'X-Response-Time': `${duration}ms`,
			'Content-Type': 'application/json'
		})
		
		return staticNovels
		
	} catch (error: any) {
		const duration = Date.now() - startTime
		console.error(`[${requestId}] API: /api/novels 错误:`, error)
		
		// 设置错误响应头
		setHeaders(event, {
			'Cache-Control': 'no-cache, no-store, must-revalidate',
			'X-Request-ID': requestId,
			'X-Response-Time': `${duration}ms`,
			'Content-Type': 'application/json'
		})
		
		// 返回错误响应
		throw createError({
			statusCode: 500,
			statusMessage: 'Failed to fetch novels',
			data: {
				message: 'Internal server error while fetching novels',
				error: error instanceof Error ? error.message : 'Unknown error',
				requestId,
				duration: `${duration}ms`
			}
		})
	}
})
