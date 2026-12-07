<script setup lang="ts">
import { toZonedTime } from 'date-fns-tz'

const appConfig = useAppConfig()
const runtimeConfig = useRuntimeConfig()
// 将服务器时区转换为博客指定时区
const buildTime = toZonedTime(runtimeConfig.public.buildTime, appConfig.timezone)
const { data: contentStats, error: statsError } = useBlogContentStats()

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
	value: timeElapse(appConfig.timeEstablished),
	tip: `博客于${appConfig.timeEstablished}上线`,
}, {
	label: '上次更新',
	value: timeElapse(buildTime),
	tip: `构建于${getLocaleDatetime(buildTime)}`,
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
	display: flex;
	justify-content: space-around;
	align-items: center;
	padding: 1rem 0.5rem;
	gap: 1rem;
}

.stats-item {
	display: flex;
	flex-direction: column;
	align-items: center;
	text-align: center;
	flex: 1;
	min-width: 0;
}

.stats-label {
	font-size: 0.8rem;
	color: var(--c-text);
	line-height: 1.2;
	margin-bottom: 0.5rem;
	font-weight: normal;
}

.stats-value {
	font-size: 0.8rem;
	font-weight: normal;
	color: var(--c-text);
	line-height: 1.2;
}

@media (max-width: 640px) {
	.stats-horizontal {
		flex-direction: column;
		gap: 1.5rem;
	}

	.stats-item {
		flex: none;
	}

	.stats-label {
		font-size: 0.9rem;
		color: var(--c-text);
		font-weight: normal;
	}

	.stats-value {
		font-size: 0.9rem;
		color: var(--c-text);
		font-weight: normal;
	}
}
</style>
