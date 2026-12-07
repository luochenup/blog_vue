<script setup lang="ts">
interface DlItem {
  label: string
  value: string | number
  tip?: string
}

interface Props {
  items: DlItem[]
  size?: 'small' | 'medium' | 'large'
}

const props = withDefaults(defineProps<Props>(), {
  size: 'medium'
})

const sizeClasses = {
  small: 'text-sm',
  medium: 'text-base',
  large: 'text-lg'
}
</script>

<template>
  <dl class="dl-group" :class="sizeClasses[size]">
    <div 
      v-for="(item, index) in items" 
      :key="index" 
      class="dl-item"
    >
      <dt class="dl-label">{{ item.label }}</dt>
      <dd class="dl-value" :title="item.tip">{{ item.value }}</dd>
    </div>
  </dl>
</template>

<style lang="scss" scoped>
.dl-group {
  padding: 0.5rem 0.25rem;
}

.dl-item {
  display: flex;
  align-items: baseline;
  margin-bottom: 0.75rem;
  
  &:last-child {
    margin-bottom: 0;
  }
}

.dl-label {
  flex-shrink: 0;
  width: 4rem;
  color: var(--c-text-2);
  font-weight: 500;
  font-size: 0.75rem;
}

.dl-value {
  flex: 1;
  color: var(--c-text);
  font-size: 0.8rem;
  margin: 0;
  cursor: help;
  
  &:hover {
    color: var(--c-primary);
  }
}

// 尺寸变体
.text-sm {
  .dl-label {
    font-size: 0.7rem;
  }
  
  .dl-value {
    font-size: 0.75rem;
  }
}

.text-lg {
  .dl-label {
    font-size: 0.8rem;
  }
  
  .dl-value {
    font-size: 0.9rem;
  }
}
</style>
