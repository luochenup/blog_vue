<script setup lang="ts">
const archiveLog = [
	{ date: '2025-08-15', content: '归档页面重构完成，支持按年份、分类、排序方式浏览' },
	{ date: '2025-05-20', content: '新增文章阅读时间统计，优化归档展示效果' },
	{ date: '2025-03-10', content: '归档页面支持按更新时间排序，方便查看最新修改' },
	{ date: '2025-02-05', content: '优化归档页面性能，支持大量文章快速加载' },
	{ date: '2025-01-15', content: '新增文章分类筛选功能，提升归档浏览体验' },
]
</script>

<template>
<ZWidget card title="归档更新">
	<div class="timeline">
		<div
			v-for="(item, index) in archiveLog"
			:key="index"
			class="timeline-item"
		>
			<div class="timeline-marker">
				<div class="timeline-dot" />
				<div v-if="index < archiveLog.length - 1" class="timeline-line" />
			</div>
			<div class="timeline-content">
				<div class="timeline-date">
					{{ item.date }}
				</div>
				<div class="timeline-text">
					{{ item.content }}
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
</style>
