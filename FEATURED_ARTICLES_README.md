# 精选文章模块使用说明

## 功能概述

精选文章模块是一个新的主内容区域轮播组件，用于展示博客中的精选文章。该模块会根据文章的推荐值（recommend字段）来筛选和排序文章，采用轮播方式节省空间，为读者推荐优质内容。

## 功能特性

- **智能筛选**: 自动筛选推荐值大于0的文章
- **智能排序**: 按推荐值降序排列，推荐值相同时按发布日期降序
- **轮播展示**: 采用轮播方式展示精选文章，大幅节省页面空间
- **极简设计**: 极简布局，只显示标题和简介，最大化空间利用
- **自动播放**: 支持自动轮播，4秒切换一次，鼠标悬停时暂停
- **手动控制**: 提供左右箭头按钮和底部指示器，支持手动切换
- **美观设计**: 现代化的卡片式设计，包含文章标题和简介，采用渐变背景和毛玻璃效果
- **响应式设计**: 桌面端横向布局，移动端纵向布局
- **懒加载**: 使用懒加载技术优化性能
- **动画效果**: 平滑的轮播过渡动画、悬停效果和毛玻璃背景
- **主内容区域**: 显示在首页主内容区域上方，更加突出

## 使用方法

### 1. 为文章设置推荐值

在文章的frontmatter中添加`recommend`字段：

```yaml
---
title: 文章标题
description: 文章描述
date: 2025-01-01
categories: [代码]
recommend: 5  # 推荐值，数字越大越推荐
---
```

### 2. 推荐值说明

- `recommend: 0` 或 不设置：不显示在精选列表中
- `recommend: 1-3`：一般推荐
- `recommend: 4-5`：强烈推荐
- `recommend: 6+`：特别推荐

### 3. 在页面中显示精选文章

精选文章轮播模块已经自动添加到首页的主内容区域上方。如需在其他页面显示，可以直接在模板中使用：

```vue
<template>
  <div class="featured-section">
    <LazyWidgetFeaturedArticlesCarousel />
  </div>
  <!-- 其他内容 -->
</template>
```

## 技术实现

### 组件结构

- `FeaturedArticlesCarousel.vue`: 主要的精选文章轮播组件
- `LazyWidgetFeaturedArticlesCarousel.vue`: 懒加载包装组件
- `useFeaturedArticles.ts`: 精选文章相关的composable函数

### 核心功能

1. **数据获取**: 使用`useFeaturedArticles()`获取精选文章数据
2. **排序逻辑**: 客户端排序，按推荐值和日期排序
3. **轮播控制**: 自动播放、手动切换、指示器导航
4. **样式设计**: 使用SCSS实现响应式轮播设计
5. **性能优化**: 懒加载和Suspense组件
6. **交互体验**: 鼠标悬停暂停、平滑过渡动画

### 可用的Composable函数

```typescript
// 获取精选文章（默认5篇，推荐值>=1）
const { data: featuredArticles } = await useFeaturedArticles(5, 1)

// 获取热门文章（默认3篇）
const { data: popularArticles } = await usePopularArticles(3)

// 获取最新精选文章（默认3篇）
const { data: latestFeatured } = await useLatestFeaturedArticles(3)

// 获取分类精选文章
const { data: categoryFeatured } = await useCategoryFeaturedArticles('代码', 3)
```

## 自定义配置

### 修改显示数量

在`FeaturedArticlesCarousel.vue`中修改：

```typescript
const { data: featuredArticles } = await useFeaturedArticles(5, 1) // 改为其他数量
```

### 修改最小推荐值

```typescript
const { data: featuredArticles } = await useFeaturedArticles(5, 2) // 最小推荐值为2
```

### 自定义样式

可以在`FeaturedArticlesCarousel.vue`的`<style>`部分修改样式，支持：

- 轮播容器样式
- 卡片样式和布局
- 控制按钮样式
- 指示器样式
- 颜色主题
- 动画效果和过渡时间
- 响应式布局
- 自动播放间隔时间

## 注意事项

1. **推荐值类型**: 推荐值必须是数字类型，不能是布尔值
2. **性能考虑**: 精选文章数量建议控制在10篇以内
3. **内容质量**: 建议为真正优质的文章设置推荐值
4. **定期更新**: 建议定期更新文章的推荐值，保持内容新鲜度
5. **轮播体验**: 轮播会自动播放，鼠标悬停时会暂停，提供良好的用户体验
6. **移动端优化**: 移动端会隐藏控制按钮，只显示指示器，优化触摸体验
7. **美观布局**: 采用现代化设计，只显示核心信息（标题+简介），具有渐变背景、毛玻璃效果和优雅的动画

## 示例文章

项目中已经为以下文章设置了推荐值作为示例：

- `cursor.md`: recommend: 5 (强烈推荐)
- `weather.md`: recommend: 3 (一般推荐)

这些文章将显示在精选文章模块中，可以作为参考。
