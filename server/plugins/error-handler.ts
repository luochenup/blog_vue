export default defineNitroPlugin((nitroApp) => {
	// 全局错误处理
	nitroApp.hooks.hook('error', (error, event) => {
		// 记录错误日志
		console.error(`[${event?.path || 'unknown'}] 全局错误:`, {
			message: error.message,
			stack: error.stack,
			statusCode: error.statusCode,
			timestamp: new Date().toISOString()
		})
		
		// 为API路由添加额外的错误处理
		if (event?.path?.startsWith('/api/')) {
			// 设置错误响应头
			if (event.node.res) {
				event.node.res.setHeader('X-Error-Type', error.name || 'UnknownError')
				event.node.res.setHeader('X-Error-Time', new Date().toISOString())
			}
		}
	})
	
	// 请求开始钩子
	nitroApp.hooks.hook('request', (event) => {
		const startTime = Date.now()
		
		// 添加请求开始时间到事件上下文
		event.context.startTime = startTime
		
		// 记录请求信息
		console.log(`[${event.path}] 请求开始: ${event.method} ${event.path}`)
	})
	
	// 响应钩子
	nitroApp.hooks.hook('afterResponse', (event, response) => {
		const startTime = event.context.startTime
		const duration = startTime ? Date.now() - startTime : 0
		
		// 记录响应信息
		console.log(`[${event.path}] 响应完成: ${response.status} (${duration}ms)`)
		
		// 为API路由添加性能监控头
		if (event.path?.startsWith('/api/') && response.headers) {
			response.headers['X-Response-Time'] = `${duration}ms`
		}
	})
})
