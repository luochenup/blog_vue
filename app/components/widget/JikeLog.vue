<script setup lang="ts">
const appConfig = useAppConfig()
const timeEstablished = appConfig.timeEstablished

const jikeLog = [
	{ date: '2025-01-15', content: '说说模块重构完成，支持即刻短文展示' },
	{ date: '2025-01-10', content: '新增说说瀑布流布局，优化移动端体验' },
	{ date: '2024-12-20', content: '说说系统支持图片和视频内容展示' },
	{ date: '2024-11-15', content: '优化说说加载性能，支持懒加载' },
	{ date: '2024-10-10', content: '新增说说时间轴展示，按时间排序' },
	{ date: '2024-09-05', content: '说说模块上线，支持短文发布和展示' },
	{ date: '2024-08-11', content: 'Nuxt Content 重构博客，说说系统建立' },
	{ date: '2023-05-24', content: 'Hexo 框架升级，说说功能规划' },
	{ date: '2020-08-24', content: '更换到当前域名，说说模块规划' },
	{ date: timeEstablished, content: '博客上线，说说功能开始规划' },
]
</script>

<template>
<ZWidget card title="说说更新">
	<div class="timeline">
		<div
			v-for="(item, index) in jikeLog"
			:key="index"
			class="timeline-item"
		>
			<div class="timeline-marker">
				<div class="timeline-dot" />
				<div v-if="index < jikeLog.length - 1" class="timeline-line" />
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
