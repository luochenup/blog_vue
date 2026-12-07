<script setup lang="ts">
const timelineData = [
  {
    period: '2001 - 2016',
    stage: '学生',
    title: '基础教育阶段',
    description: '数学、理科兴趣浓厚，逐渐对计算机产生兴趣'
  },
  {
    period: '2016 - 2019',
    stage: '高中',
    title: '信息技术启蒙',
    description: '初步接触编程、算法竞赛，坚定选择 IT 方向'
  },
  {
    period: '2019 - 2023',
    stage: '大学',
    title: '计算机科学与技术',
    description: '系统学习操作系统、数据库、网络、编程语言等'
  },
  {
    period: '2021 - 2022',
    stage: '实习',
    title: '软件研发/实验室项目',
    description: '参与课程设计与实验室项目，掌握团队协作与工程实践'
  },
  {
    period: '2023 - Now',
    stage: '工作',
    title: 'OceanBase 技术支持',
    description: '专注分布式数据库支持与性能调优，帮助客户解决实际问题'
  }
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
        <div class="timeline-dot"></div>
        <div class="timeline-line" v-if="index < timelineData.length - 1"></div>
      </div>
      <div class="timeline-content">
        <div class="timeline-period">{{ item.period }}</div>
        <div class="timeline-info">
          <span class="timeline-stage">{{ item.stage }}</span>
          <span class="timeline-separator">·</span>
          <span class="timeline-title">{{ item.title }}</span>
        </div>
        <div class="timeline-description">{{ item.description }}</div>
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

.timeline-period {
  font-size: 0.75rem;
  color: var(--c-text-2);
  margin-bottom: 0.25rem;
  font-weight: 500;
}

.timeline-info {
  margin-bottom: 0.25rem;
  line-height: 1.4;
}

.timeline-stage {
  font-size: 0.8rem;
  color: var(--c-text);
  font-weight: normal;
}

.timeline-separator {
  font-size: 0.8rem;
  color: var(--c-text-2);
  margin: 0 0.3rem;
  opacity: 0.6;
}

.timeline-title {
  font-size: 0.8rem;
  color: var(--c-text);
  font-weight: normal;
}

.timeline-description {
  font-size: 0.8rem;
  color: var(--c-text-2);
  line-height: 1.4;
}
</style>
