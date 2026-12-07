<script setup lang="ts">
const appConfig = useAppConfig()
const timeEstablished = appConfig.timeEstablished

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
				<div class="timeline-dot"></div>
				<div class="timeline-line" v-if="index < archiveLog.length - 1"></div>
			</div>
			<div class="timeline-content">
				<div class="timeline-date">{{ item.date }}</div>
				<div class="timeline-text">{{ item.content }}</div>
			</div>
		</div>
	</div>
</ZWidget>
</template>

<style lang="scss" scoped>
.timeline {
	position: relative;
	padding: 0.5rem 0.25rem;
}

.timeline-item {
	position: relative;
	display: flex;
	margin-bottom: 1.5rem;
	
	&:last-child {
		margin-bottom: 0;
	}
}

.timeline-marker {
	position: relative;
	flex-shrink: 0;
	width: 0.5rem;
	margin-right: 0.75rem;
}

.timeline-dot {
	width: 0.5rem;
	height: 0.5rem;
	border-radius: 50%;
	background: var(--c-text);
	opacity: 0.6;
	position: absolute;
	left: 0;
	top: 0.25rem;
	z-index: 2;
	transition: all 0.3s ease;
	cursor: pointer;
	
	&:hover {
		transform: scale(1.5);
		opacity: 0.8;
		background: #000;
	}
}

.timeline-line {
	position: absolute;
	left: 0.25rem;
	top: 0.75rem;
	bottom: -1.5rem;
	width: 1px;
	background: #ccc;
	opacity: 0.6;
	z-index: 1;
}

.timeline-content {
	flex: 1;
	min-width: 0;
}

.timeline-date {
	font-size: 0.75rem;
	color: var(--c-text-2);
	margin-bottom: 0.25rem;
	font-weight: 500;
}

.timeline-text {
	font-size: 0.8rem;
	color: var(--c-text);
	line-height: 1.4;
}
</style>
