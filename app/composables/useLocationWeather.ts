import type { CityWeather } from '#shared/types/daily-data'
import { createLocationWeatherController, createLocationWeatherState } from '#shared/utils/location-weather'

const controllers = new WeakMap<object, ReturnType<typeof createLocationWeatherController>>()

export function useLocationWeather() {
	const nuxtApp = useNuxtApp()
	const config = useRuntimeConfig()
	const fallback = useDailyData<CityWeather>('weather')
	const location = useState('weather:location', createLocationWeatherState)
	const now = ref(Date.now())
	const isLocal = computed(() => !!location.value.response && location.value.responseKey === location.value.key
		&& location.value.status !== 'denied')
	const weather = computed(() => isLocal.value ? location.value.response!.data : fallback.data.value)
	const loading = computed(() => location.value.loading || (!isLocal.value && fallback.loading.value))
	const locating = computed(() => location.value.status === 'locating')
	const stale = computed(() => isLocal.value
		? location.value.response!.stale || now.value - Date.parse(location.value.response!.fetchedAt) > 15 * 60 * 1000
		|| weather.value?.date !== new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Shanghai' }).format(now.value)
		: fallback.stale.value)
	const notice = computed(() => {
		if (location.value.error)
			return `${location.value.error}${isLocal.value ? ' 正在显示上次定位的预报。' : ''}`
		if (locating.value)
			return '正在定位，允许位置访问后显示当地天气。'
		if (location.value.loading && !isLocal.value)
			return '正在获取所在地天气…'
		return isLocal.value ? null : fallback.error.value
	})

	let controller: ReturnType<typeof createLocationWeatherController> | undefined
	let timer: ReturnType<typeof setInterval> | undefined
	function checkWhenVisible() {
		now.value = Date.now()
		if (document.visibilityState === 'visible') {
			controller?.start()
			void controller?.check()
		}
		else {
			controller?.stop()
		}
	}
	onMounted(() => {
		if (!controllers.has(nuxtApp)) {
			const base = config.app.baseURL.replace(/\/$/, '')
			controllers.set(nuxtApp, createLocationWeatherController(location.value, {
				geolocation: navigator.geolocation,
				secureContext: window.isSecureContext,
				available: config.public.dailyDataMode !== 'static',
				fetchWeather: (coordinates, signal) => $fetch(`${base}/api/weather`, {
					query: { lat: coordinates.latitude, lon: coordinates.longitude },
					signal,
					timeout: 12000,
					retry: 0,
				}),
			}))
		}
		controller = controllers.get(nuxtApp)!
		checkWhenVisible()
		timer = setInterval(checkWhenVisible, 5 * 60 * 1000)
		document.addEventListener('visibilitychange', checkWhenVisible)
	})
	onUnmounted(() => {
		clearInterval(timer)
		document.removeEventListener('visibilitychange', checkWhenVisible)
		controller?.stop()
	})

	return {
		weather,
		loading,
		locating,
		stale,
		notice,
		isLocal,
		locationLabel: computed(() => isLocal.value
			? location.value.status === 'ready' ? '当前位置' : '上次定位'
			: '默认城市'),
		locate: () => controller?.start(true),
		refresh: () => isLocal.value ? controller?.refresh() : fallback.refresh(),
	}
}
