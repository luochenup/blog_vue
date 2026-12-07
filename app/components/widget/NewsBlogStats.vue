<script setup lang="ts">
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
		<div class="section-title">
			今日状态
		</div>
		<div class="stats-horizontal">
			<div
				v-for="(item, index) in newsStats"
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
	</div>

	<div class="stats-section">
		<div class="section-title">
			总体统计
		</div>
		<div class="stats-horizontal">
			<div
				v-for="(item, index) in zaobaoStats"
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
