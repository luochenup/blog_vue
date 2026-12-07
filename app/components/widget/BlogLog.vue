<script setup lang="ts">
const blogLog = [
	{ date: '2025-08-27', content: '说说模块正式上线，功能完善，增强体验优化。' },
	{ date: '2025-08-26', content: '新增用户头像、昵称、认证标识及评论互动功能，提升社交互动性。' },
	{ date: '2025-08-25', content: '对说说模块进行全面优化，增加标签、时间戳及位置信息，增强内容组织与展示效果。' },
	{ date: '2025-08-24', content: '完成说说模块初稿，仅包含基础文字内容，持续更新中。' },
	{ date: '2025-08-23', content: '规划并搭建说说模块整体框架，明确内容结构与展示逻辑。' },
]
</script>

<template>
<ZWidget card title="更新日志">
	<div class="timeline">
		<div
			v-for="(item, index) in blogLog"
			:key="index"
			class="timeline-item"
		>
			<div class="timeline-marker">
				<div class="timeline-dot" />
				<div v-if="index < blogLog.length - 1" class="timeline-line" />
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
