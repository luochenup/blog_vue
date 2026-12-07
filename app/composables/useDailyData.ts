import type { DailyDataResponse } from '#shared/types/daily-data'
import { shouldReplaceDailyData } from '#shared/utils/daily-data'

const requests = new WeakMap<object, Map<string, Promise<void>>>()

function todayInShanghai(timestamp = Date.now()) {
	return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Shanghai' }).format(timestamp)
}

/** 页面之间共享快照与进行中的请求，切换模块时可立即显示已有内容。 */
export function useDailyData<T extends { date: string }>(kind: 'zaobao' | 'weather') {
	const nuxtApp = useNuxtApp()
	const config = useRuntimeConfig()
	const response = useState<DailyDataResponse<T> | null>(`daily:${kind}:response`, () => null)
	const loading = useState(`daily:${kind}:loading`, () => false)
	const error = useState<string | null>(`daily:${kind}:error`, () => null)
	const checkedAt = useState(`daily:${kind}:checked-at`, () => 0)
	const checkedDate = useState(`daily:${kind}:checked-date`, () => '')
	const fallback = useState(`daily:${kind}:fallback`, () => false)
	const now = ref(Date.now())
	const data = computed(() => response.value?.data ?? null)
	const stale = computed(() => !!response.value && (
		fallback.value || response.value.stale || data.value?.date !== todayInShanghai(now.value)
		|| (kind === 'weather' && now.value - Date.parse(response.value.fetchedAt) > 15 * 60 * 1000)
	))

	if (!requests.has(nuxtApp))
		requests.set(nuxtApp, new Map())
	const inFlight = requests.get(nuxtApp)!
	const base = config.app.baseURL.replace(/\/$/, '')

	async function fetchData(force = false) {
		now.value = Date.now()
		if (inFlight.has(kind))
			return inFlight.get(kind)
		if (!force && response.value && checkedDate.value === todayInShanghai() && now.value - checkedAt.value < 5 * 60 * 1000)
			return

		const task = (async () => {
			loading.value = true
			error.value = null
			try {
				let result: DailyDataResponse<T>
				fallback.value = false
				if (config.public.dailyDataMode === 'static') {
					result = await $fetch(`${base}/data/${kind}.json`, { timeout: 8000, retry: 0 })
				}
				else {
					try {
						result = await $fetch(`${base}/api/${kind}`, { timeout: 10000, retry: 0 })
					}
					catch {
						result = await $fetch(`${base}/data/${kind}.json`, { timeout: 5000, retry: 0 })
						fallback.value = true
					}
				}
				if (result?.success !== true || !result.data?.date || !result.fetchedAt)
					throw new Error('Invalid daily data')
				if (shouldReplaceDailyData(response.value, result))
					response.value = result
				checkedAt.value = Date.now()
				checkedDate.value = todayInShanghai()
			}
			catch {
				error.value = response.value ? '暂时无法更新，正在显示上次保存的内容。' : '暂时无法获取数据，请稍后重试。'
				fallback.value = true
			}
			finally {
				now.value = Date.now()
				loading.value = false
				inFlight.delete(kind)
			}
		})()
		inFlight.set(kind, task)
		return task
	}

	let refreshTimer: ReturnType<typeof setInterval> | undefined
	function checkWhenVisible() {
		if (document.visibilityState === 'visible')
			void fetchData()
	}
	onMounted(() => {
		void fetchData()
		refreshTimer = setInterval(checkWhenVisible, 5 * 60 * 1000)
		document.addEventListener('visibilitychange', checkWhenVisible)
	})
	onUnmounted(() => {
		clearInterval(refreshTimer)
		document.removeEventListener('visibilitychange', checkWhenVisible)
	})

	return { data, loading: readonly(loading), error: readonly(error), stale, fetchData, refresh: () => fetchData(true) }
}
