<script setup lang="ts">
import { toZonedTime } from 'date-fns-tz'

const appConfig = useAppConfig()
const runtimeConfig = useRuntimeConfig()
const buildTime = runtimeConfig.public.buildTime
const { data: contentStats, error: statsError } = useBlogContentStats()
// 将服务端的参考时刻带给客户端，避免 hydration 时相差几秒。
const now = useState('blog-stats-now', () => Date.now())
let clockTimer: ReturnType<typeof setInterval> | undefined

onMounted(() => {
	now.value = Date.now()
	clockTimer = setInterval(() => {
		now.value = Date.now()
	}, 1000)
})

onBeforeUnmount(() => {
	clearInterval(clockTimer)
})

const totalWords = computed(() => {
	if (contentStats.value)
		return formatNumber(contentStats.value.totalWords)
	return statsError.value ? '暂不可用' : '统计中'
})
const yearlyTip = computed(() => {
	if (!contentStats.value)
		return statsError.value ? '统计信息暂时不可用' : '正在统计内容字数'

	return Object.entries(contentStats.value.annual)
		.sort(([a], [b]) => Number(b) - Number(a))
		.map(([year, item]) => `${year}年：${item.posts}篇，${formatNumber(item.words)}字`)
		.join('\n') || '暂无年度统计信息'
})

const blogStats = computed(() => [{
	label: '运营时长',
	value: timeElapse(appConfig.timeEstablished, 2, now.value),
	tip: `博客于${appConfig.timeEstablished}上线`,
}, {
	label: '上次更新',
	value: timeElapse(buildTime, 2, now.value),
	tip: `构建于${getLocaleDatetime(toZonedTime(buildTime, appConfig.timezone))}`,
}, {
	label: '总字数',
	value: totalWords.value,
	tip: yearlyTip.value,
}])
</script>

<template>
<ZWidget card title="博客统计">
	<div class="stats-horizontal">
		<div
			v-for="(item, index) in blogStats"
			:key="index"
			class="stats-item"
			:title="item.tip"
		>
			<div class="stats-label">
				{{ item.label }}
			</div>
			<div class="stats-value">
				{{ item.value }}
			</div>
		</div>
	</div>
</ZWidget>
</template>

<style lang="scss" scoped>
.stats-horizontal {
	display: grid;
	gap: 0;
}

.stats-item {
	display: flex;
	align-items: baseline;
	justify-content: space-between;
	gap: 1rem;
	padding: 0.6rem 0;

	& + .stats-item { border-top: 1px solid var(--c-border); }
}

.stats-label {
	flex-shrink: 0;
	font-size: 0.6875rem;
	line-height: 1.8;
	color: var(--c-text-2);
}

.stats-value {
	overflow-wrap: anywhere;
	font-family: var(--font-serif);
	font-size: 1.0625rem;
	font-weight: 400;
	line-height: 1.5;
	text-align: right;
	color: var(--c-text-1);
}

.stats-section + .stats-section {
	margin-top: 1.25rem;
	padding-top: 1rem;
	border-top: 1px solid var(--c-border-light);
}

.section-title {
	margin-bottom: 0.75rem;
	font-size: 0.6875rem;
	font-weight: 500;
	letter-spacing: 0.08em;
	color: var(--c-text-2);
}
</style>
