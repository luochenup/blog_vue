<script setup lang="ts">
const appConfig = useAppConfig()
const timeEstablished = appConfig.timeEstablished

const blogLog = [
{ date: '2025-08-27', content: '说说模块正式上线，功能完善，增强体验优化。' },
  { date: '2025-08-26', content: '新增用户头像、昵称、认证标识及评论互动功能，提升社交互动性。' },
  { date: '2025-08-25', content: '对说说模块进行全面优化，增加标签、时间戳及位置信息，增强内容组织与展示效果。' },
  { date: '2025-08-24', content: '完成说说模块初稿，仅包含基础文字内容，持续更新中。' },
  { date: '2025-08-23', content: '规划并搭建说说模块整体框架，明确内容结构与展示逻辑。' }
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
				<div class="timeline-dot"></div>
				<div class="timeline-line" v-if="index < blogLog.length - 1"></div>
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
