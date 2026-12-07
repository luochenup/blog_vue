<script setup lang="ts">
const timelineData = [
	{
		period: '2001 - 2016',
		stage: '学生',
		title: '基础教育阶段',
		description: '数学、理科兴趣浓厚，逐渐对计算机产生兴趣',
	},
	{
		period: '2016 - 2019',
		stage: '高中',
		title: '信息技术启蒙',
		description: '初步接触编程、算法竞赛，坚定选择 IT 方向',
	},
	{
		period: '2019 - 2023',
		stage: '大学',
		title: '计算机科学与技术',
		description: '系统学习操作系统、数据库、网络、编程语言等',
	},
	{
		period: '2021 - 2022',
		stage: '实习',
		title: '软件研发/实验室项目',
		description: '参与课程设计与实验室项目，掌握团队协作与工程实践',
	},
	{
		period: '2023 - Now',
		stage: '工作',
		title: 'OceanBase 技术支持',
		description: '专注分布式数据库支持与性能调优，帮助客户解决实际问题',
	},
	// ,
	// {
	//   period: '2024 - Future',
	//   stage: '成长',
	//   title: '数据库与分布式系统专家',
	//   description: '持续深耕数据库内核、云原生技术，积累技术壁垒'
	// }
]
</script>

<template>
<ZWidget card title="时光刻度">
	<div class="timeline">
		<div
			v-for="(item, index) in timelineData"
			:key="index"
			class="timeline-item"
		>
			<div class="timeline-marker">
				<div class="timeline-dot" />
				<div v-if="index < timelineData.length - 1" class="timeline-line" />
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
