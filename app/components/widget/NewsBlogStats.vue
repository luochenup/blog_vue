<script setup lang="ts">
import { toZonedTime } from 'date-fns-tz'

const appConfig = useAppConfig()
const runtimeConfig = useRuntimeConfig()
// 将服务器时区转换为博客指定时区
const buildTime = toZonedTime(runtimeConfig.public.buildTime, appConfig.timezone)

// 早报相关的统计数据
const newsStats = computed(() => [{
	label: '今日早报',
	value: '已发布',
	tip: `今日早报已成功发布`,
}, {
	label: '本周早报',
	value: '7期',
	tip: `本周已发布7期早报`,
}, {
	label: '本月早报',
	value: '30期',
	tip: `本月已发布30期早报`,
}])

// 早报统计信息
const zaobaoStats = computed(() => [{
	label: '早报总数',
	value: '365期',
	tip: `累计发布365期早报`,
}, {
	label: '阅读人数',
	value: '15.6K',
	tip: `累计阅读人数15.6K`,
}, {
	label: '更新频率',
	value: '每日',
	tip: `每日更新一期早报`,
}])
</script>

<template>
<ZWidget card title="早报统计">
	<div class="stats-section">
		<div class="section-title">今日状态</div>
		<div class="stats-horizontal">
			<div 
				v-for="(item, index) in newsStats" 
				:key="index" 
				class="stats-item"
				:title="item.tip"
			>
				<div class="stats-label">{{ item.label }}</div>
				<div class="stats-value">{{ item.value }}</div>
			</div>
		</div>
	</div>
	
	<div class="stats-section">
		<div class="section-title">总体统计</div>
		<div class="stats-horizontal">
			<div 
				v-for="(item, index) in zaobaoStats" 
				:key="index" 
				class="stats-item"
				:title="item.tip"
			>
				<div class="stats-label">{{ item.label }}</div>
				<div class="stats-value">{{ item.value }}</div>
			</div>
		</div>
	</div>
</ZWidget>
</template>

<style lang="scss" scoped>
.stats-section {
	margin-bottom: 1.5rem;
	
	&:last-child {
		margin-bottom: 0;
	}
}

.section-title {
	font-size: 0.8rem;
	color: var(--c-text-2);
	margin-bottom: 0.75rem;
	font-weight: 500;
	text-align: center;
	text-transform: uppercase;
	letter-spacing: 0.5px;
}

.stats-horizontal {
	display: flex;
	justify-content: space-around;
	align-items: center;
	padding: 0.75rem 0.5rem;
	gap: 0.5rem;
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
	font-size: 0.75rem;
	color: var(--c-text-2);
	line-height: 1.2;
	margin-bottom: 0.4rem;
	font-weight: normal;
}

.stats-value {
	font-size: 0.85rem;
	font-weight: 600;
	color: var(--c-primary);
	line-height: 1.2;
}

@media (max-width: 640px) {
	.stats-horizontal {
		flex-direction: column;
		gap: 1rem;
	}
	
	.stats-item {
		flex: none;
	}
	
	.stats-label {
		font-size: 0.8rem;
	}
	
	.stats-value {
		font-size: 0.9rem;
	}
}
</style>
