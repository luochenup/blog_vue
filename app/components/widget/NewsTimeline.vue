<script setup lang="ts">
// 早报相关的时间线数据
const newsTimeline = [
	{
		period: '06:00',
		stage: '制作',
		title: '早报制作',
		description: '收集整理当日重要新闻',
		icon: '🌅',
	},
	{
		period: '08:00',
		stage: '发布',
		title: '早报发布',
		description: '每日早报正式发布上线',
		icon: '📰',
	},
	{
		period: '12:00',
		stage: '午间',
		title: '午间新闻',
		description: '更新午间重要新闻动态',
		icon: '☀️',
	},
	{
		period: '18:00',
		stage: '晚间',
		title: '晚间新闻',
		description: '汇总当日新闻要点',
		icon: '🌙',
	},
]

// 早报发展历程
const zaobaoHistory = [
	{
		period: '2024-01',
		stage: '上线',
		title: '早报系统上线',
		description: '每日早报功能正式启动',
		icon: '🚀',
	},
	{
		period: '2024-06',
		stage: '优化',
		title: '界面优化升级',
		description: '提升用户体验和阅读体验',
		icon: '✨',
	},
	{
		period: '2024-12',
		stage: '完善',
		title: '功能完善',
		description: '增加新闻分类和搜索功能',
		icon: '🔧',
	},
	{
		period: '2025-01',
		stage: '重构',
		title: '系统重构',
		description: '采用新技术架构重构',
		icon: '🔄',
	},
]
</script>

<template>
<ZWidget card title="早报时光">
	<div class="timeline-section">
		<div class="section-title">
			今日流程
		</div>
		<div class="timeline">
			<div
				v-for="(item, index) in newsTimeline"
				:key="index"
				class="timeline-item"
			>
				<div class="timeline-marker">
					<div class="timeline-dot" aria-hidden="true" />
					<div v-if="index < newsTimeline.length - 1" class="timeline-line" />
				</div>
				<div class="timeline-content">
					<div class="timeline-period">
						{{ item.period }}
					</div>
					<div class="timeline-info">
						<span class="timeline-stage">{{ item.stage }}</span>
						<span class="timeline-separator">·</span>
						<span class="timeline-title">{{ item.title }}</span>
					</div>
					<div class="timeline-description">
						{{ item.description }}
					</div>
				</div>
			</div>
		</div>
	</div>

	<div class="timeline-section">
		<div class="section-title">
			发展历程
		</div>
		<div class="timeline">
			<div
				v-for="(item, index) in zaobaoHistory"
				:key="index"
				class="timeline-item"
			>
				<div class="timeline-marker">
					<div class="timeline-dot" aria-hidden="true" />
					<div v-if="index < zaobaoHistory.length - 1" class="timeline-line" />
				</div>
				<div class="timeline-content">
					<div class="timeline-period">
						{{ item.period }}
					</div>
					<div class="timeline-info">
						<span class="timeline-stage">{{ item.stage }}</span>
						<span class="timeline-separator">·</span>
						<span class="timeline-title">{{ item.title }}</span>
					</div>
					<div class="timeline-description">
						{{ item.description }}
					</div>
				</div>
			</div>
		</div>
	</div>
</ZWidget>
</template>

<style lang="scss" scoped>
.timeline {
	position: relative;
}

.timeline-item {
	display: flex;
	gap: 0.875rem;
	position: relative;
	padding-bottom: 1.25rem;

	&:last-child { padding-bottom: 0; }
}

.timeline-marker {
	flex-shrink: 0;
	position: relative;
	width: 4px;
}

.timeline-dot {
	position: absolute;
	top: 0.55rem;
	left: 0;
	width: 4px;
	height: 4px;
	border-radius: 50%;
	background: var(--c-text-2);
	z-index: 1;
}

.timeline-line {
	position: absolute;
	top: 0.8rem;
	bottom: 0;
	left: 1.5px;
	width: 1px;
	background: var(--c-border);
}

.timeline-content {
	flex: 1;
	min-width: 0;
}

.timeline-date,
.timeline-period {
	margin-bottom: 0.4rem;
	font-family: var(--font-monospace);
	font-size: 0.625rem;
	font-weight: 400;
	line-height: 1.8;
	color: var(--c-text-2);
}

.timeline-text,
.timeline-info {
	overflow-wrap: anywhere;
	font-size: 0.8125rem;
	line-height: 1.85;
	color: var(--c-text-1);
}

.timeline-stage,
.timeline-title {
	font-weight: 400;
}

.timeline-separator {
	margin: 0 0.25rem;
	color: var(--c-text-2);
}

.timeline-description {
	margin-top: 0.25rem;
	font-size: 0.75rem;
	line-height: 1.85;
	color: var(--c-text-2);
}

.timeline-section + .timeline-section {
	margin-top: 1.5rem;
	padding-top: 1.25rem;
	border-top: 1px solid var(--c-border);
}

.section-title {
	margin-bottom: 1.25rem;
	font-size: 0.6875rem;
	font-weight: 500;
	letter-spacing: 0.08em;
	color: var(--c-text-2);
}
</style>
