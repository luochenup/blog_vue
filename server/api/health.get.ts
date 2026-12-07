export default defineEventHandler(async (event) => {
	const startTime = Date.now()
	
	try {
		// 检查内容集合是否可访问
		const novelsResponse: any = await $fetch('/api/_content/query', {
			query: {
				where: {
					_collection: 'novel'
				}
			}
		})
		
		const novels = novelsResponse?.data || novelsResponse || []
		
		const postsResponse: any = await $fetch('/api/_content/query', {
			query: {
				where: {
					_collection: 'content'
				}
			}
		})
		
		const posts = postsResponse?.data || postsResponse || []
		
		const duration = Date.now() - startTime
		
		// 设置响应头
		setHeaders(event, {
			'Cache-Control': 'no-cache, no-store, must-revalidate',
			'Content-Type': 'application/json',
			'X-Response-Time': `${duration}ms`
		})
		
		return {
			status: 'healthy',
			timestamp: new Date().toISOString(),
			uptime: process.uptime(),
			collections: {
				novels: {
					count: novels.length,
					accessible: true
				},
				posts: {
					count: posts.length,
					accessible: true
				}
			},
			performance: {
				responseTime: `${duration}ms`
			},
			environment: {
				nodeVersion: process.version,
				platform: process.platform,
				arch: process.arch
			}
		}
		
	} catch (error) {
		const duration = Date.now() - startTime
		
		console.error('Health check failed:', error)
		
		// 设置错误响应头
		setHeaders(event, {
			'Cache-Control': 'no-cache, no-store, must-revalidate',
			'Content-Type': 'application/json',
			'X-Response-Time': `${duration}ms`
		})
		
		throw createError({
			statusCode: 503,
			statusMessage: 'Service Unavailable',
			data: {
				status: 'unhealthy',
				timestamp: new Date().toISOString(),
				error: error instanceof Error ? error.message : 'Unknown error',
				responseTime: `${duration}ms`
			}
		})
	}
})
