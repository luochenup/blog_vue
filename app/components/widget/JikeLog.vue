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
				<div class="timeline-dot"></div>
				<div class="timeline-line" v-if="index < jikeLog.length - 1"></div>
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
