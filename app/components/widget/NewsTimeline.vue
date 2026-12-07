<script setup lang="ts">
// 早报相关的时间线数据
const newsTimeline = [
  {
    period: '06:00',
    stage: '制作',
    title: '早报制作',
    description: '收集整理当日重要新闻',
    icon: '🌅'
  },
  {
    period: '08:00',
    stage: '发布',
    title: '早报发布',
    description: '每日早报正式发布上线',
    icon: '📰'
  },
  {
    period: '12:00',
    stage: '午间',
    title: '午间新闻',
    description: '更新午间重要新闻动态',
    icon: '☀️'
  },
  {
    period: '18:00',
    stage: '晚间',
    title: '晚间新闻',
    description: '汇总当日新闻要点',
    icon: '🌙'
  }
]

// 早报发展历程
const zaobaoHistory = [
  {
    period: '2024-01',
    stage: '上线',
    title: '早报系统上线',
    description: '每日早报功能正式启动',
    icon: '🚀'
  },
  {
    period: '2024-06',
    stage: '优化',
    title: '界面优化升级',
    description: '提升用户体验和阅读体验',
    icon: '✨'
  },
  {
    period: '2024-12',
    stage: '完善',
    title: '功能完善',
    description: '增加新闻分类和搜索功能',
    icon: '🔧'
  },
  {
    period: '2025-01',
    stage: '重构',
    title: '系统重构',
    description: '采用新技术架构重构',
    icon: '🔄'
  }
]
</script>

<template>
<ZWidget card title="早报时光">
  <div class="timeline-section">
    <div class="section-title">今日流程</div>
    <div class="timeline">
      <div 
        v-for="(item, index) in newsTimeline" 
        :key="index" 
        class="timeline-item"
      >
        <div class="timeline-marker">
          <div class="timeline-icon">{{ item.icon }}</div>
          <div class="timeline-line" v-if="index < newsTimeline.length - 1"></div>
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
  </div>
  
  <div class="timeline-section">
    <div class="section-title">发展历程</div>
    <div class="timeline">
      <div 
        v-for="(item, index) in zaobaoHistory" 
        :key="index" 
        class="timeline-item"
      >
        <div class="timeline-marker">
          <div class="timeline-icon">{{ item.icon }}</div>
          <div class="timeline-line" v-if="index < zaobaoHistory.length - 1"></div>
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
  </div>
</ZWidget>
</template>

<style lang="scss" scoped>
.timeline-section {
  margin-bottom: 1.5rem;
  
  &:last-child {
    margin-bottom: 0;
  }
}

.section-title {
  font-size: 0.8rem;
  color: var(--c-text-2);
  margin-bottom: 0.75rem;
  font-weight: 500;
  text-align: center;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.timeline {
  position: relative;
  padding-left: 1rem;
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
  width: 2rem;
  margin-right: 1rem;
}

.timeline-icon {
  width: 2rem;
  height: 2rem;
  border-radius: 50%;
  background: var(--c-primary);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.8rem;
  z-index: 2;
  position: relative;
}

.timeline-line {
  position: absolute;
  left: 50%;
  top: 2rem;
  bottom: -1.5rem;
  width: 2px;
  background: var(--c-border);
  transform: translateX(-50%);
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
}

.timeline-info {
  margin-bottom: 0.25rem;
  line-height: 1.4;
}

.timeline-stage {
  font-size: 0.8rem;
  color: var(--c-primary);
  font-weight: 600;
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
  font-weight: 500;
}

.timeline-description {
  font-size: 0.75rem;
  color: var(--c-text-2);
  line-height: 1.4;
}
</style>
