interface TwikooClient {
	version: string
	init: (options: { envId?: string, el: string, path?: string, lang?: string }) => unknown | Promise<unknown>
}

declare global {
	interface Window {
		twikoo?: TwikooClient
	}
}

let loading: Promise<TwikooClient> | undefined
let initialization: Promise<unknown> = Promise.resolve()
let latestInitialization = 0
const twikooVersion = '2.0.19'

/** Twikoo owns one global app; let the latest connected comment container win. */
function guardClient(client: TwikooClient): TwikooClient {
	return {
		version: client.version,
		init(options) {
			const request = ++latestInitialization
			const element = document.querySelector(options.el)
			const task = initialization.catch(() => {}).then(async () => {
				if (request !== latestInitialization)
					return
				if (!element)
					throw new Error('评论容器不存在，请重试')
				if (!element.isConnected || document.querySelector(options.el) !== element)
					return
				await client.init({ lang: 'zh-CN', ...options })
			})
			initialization = task
			return task
		},
	}
}

function isCurrentClient(client: TwikooClient | undefined): client is TwikooClient {
	return client?.version === twikooVersion && typeof client.init === 'function'
}

function loadTwikoo(source: string): Promise<TwikooClient> {
	if (typeof window === 'undefined')
		return Promise.reject(new Error('评论组件只能在浏览器中加载'))
	if (loading)
		return loading
	if (isCurrentClient(window.twikoo))
		return Promise.resolve(guardClient(window.twikoo))

	const pending = new Promise<TwikooClient>((resolve, reject) => {
		const script = document.createElement('script')
		script.src = source
		script.async = true
		const timeout = setTimeout(fail, 15000)
		let settled = false

		function cleanup() {
			clearTimeout(timeout)
			script.onload = null
			script.onerror = null
		}

		function fail() {
			if (settled)
				return
			settled = true
			cleanup()
			script.remove()
			reject(new Error('评论组件暂时无法加载'))
		}

		script.onerror = fail
		script.onload = () => {
			if (settled)
				return
			if (!isCurrentClient(window.twikoo))
				return fail()
			settled = true
			cleanup()
			resolve(guardClient(window.twikoo))
		}
		document.head.append(script)
	})
	loading = pending
	void pending.catch(() => {
		if (loading === pending)
			loading = undefined
	})
	return pending
}

/** 按需加载随站点发布的固定版本，避免第三方 CDN 失效；失败后允许重试。 */
export function useTwikoo() {
	const baseURL = useRuntimeConfig().app.baseURL.replace(/\/?$/, '/')
	return {
		load: () => loadTwikoo(`${baseURL}vendor/twikoo/${twikooVersion}/twikoo.min.js`),
		envId: useAppConfig().twikoo?.envId,
	}
}
