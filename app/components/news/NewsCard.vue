<template>
	<div class="news-card" @click="openNews">
		<div class="news-image">
			<img :src="news.image || '/img/default-news.jpg'" :alt="news.title" loading="lazy">
			<div class="news-category" v-if="news.category">{{ news.category }}</div>
		</div>
		<div class="news-content">
			<h3 class="news-title">{{ news.title }}</h3>
			<p class="news-description">{{ news.description }}</p>
			<div class="news-meta">
				<span class="news-source">{{ news.source }}</span>
				<span class="news-time">{{ formatTime(news.publishedAt) }}</span>
			</div>
		</div>
	</div>
</template>

<script setup lang="ts">
import type { NewsItem } from '~/types/news'

interface Props {
	news: NewsItem
}

const props = defineProps<Props>()

// 格式化时间
const formatTime = (time: string) => {
	const date = new Date(time)
	const now = new Date()
	const diff = now.getTime() - date.getTime()
	
	const minutes = Math.floor(diff / (1000 * 60))
	const hours = Math.floor(diff / (1000 * 60 * 60))
	const days = Math.floor(diff / (1000 * 60 * 60 * 24))
	
	if (minutes < 60) {
		return `${minutes}分钟前`
	} else if (hours < 24) {
		return `${hours}小时前`
	} else if (days < 7) {
		return `${days}天前`
	} else {
		return date.toLocaleDateString('zh-CN')
	}
}

// 打开新闻链接
const openNews = () => {
	window.open(props.news.url, '_blank', 'noopener,noreferrer')
}
</script>

<style lang="scss" scoped>
.news-card {
	background: var(--c-bg);
	border: 1px solid var(--c-border);
	border-radius: 12px;
	overflow: hidden;
	cursor: pointer;
	transition: all 0.3s ease;
	
	&:hover {
		transform: translateY(-2px);
		box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
		border-color: var(--c-primary);
	}
}

.news-image {
	position: relative;
	height: 200px;
	overflow: hidden;
	
	img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		transition: transform 0.3s ease;
	}
	
	.news-category {
		position: absolute;
		top: 12px;
		right: 12px;
		background: var(--c-primary);
		color: white;
		padding: 4px 8px;
		border-radius: 6px;
		font-size: 12px;
		font-weight: 500;
	}
}

.news-content {
	padding: 16px;
}

.news-title {
	margin: 0 0 8px 0;
	font-size: 16px;
	font-weight: 600;
	line-height: 1.4;
	color: var(--c-text);
	display: -webkit-box;
	-webkit-line-clamp: 2;
	-webkit-box-orient: vertical;
	overflow: hidden;
}

.news-description {
	margin: 0 0 12px 0;
	font-size: 14px;
	line-height: 1.5;
	color: var(--c-text-secondary);
	display: -webkit-box;
	-webkit-line-clamp: 2;
	-webkit-box-orient: vertical;
	overflow: hidden;
}

.news-meta {
	display: flex;
	justify-content: space-between;
	align-items: center;
	font-size: 12px;
	color: var(--c-text-tertiary);
}

.news-source {
	font-weight: 500;
}

.news-time {
	opacity: 0.8;
}

// 响应式设计
@media (max-width: 768px) {
	.news-image {
		height: 150px;
	}
	
	.news-content {
		padding: 12px;
	}
	
	.news-title {
		font-size: 14px;
	}
	
	.news-description {
		font-size: 13px;
	}
}
</style>
