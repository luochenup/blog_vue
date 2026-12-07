<script setup lang="ts">
import type ArticleProps from '~/types/article'

// 获取精选文章数据
const { data: featuredArticles } = await useFeaturedArticles(5, 1)

const appConfig = useAppConfig()

// 计算文章信息
const processedArticles = computed(() => 
	(featuredArticles.value || []).map((article: ArticleProps) => ({
		...article,
		categoryLabel: article.categories?.[0],
		categoryColor: appConfig.article.categories[article.categories?.[0]!]?.color,
		categoryIcon: getCategoryIcon(article.categories?.[0]),
		showAllDate: isTimeDiffSignificant(article.date, article.updated)
	}))
)

// 检查是否有精选文章
const hasFeaturedArticles = computed(() => processedArticles.value.length > 0)



// 轮播相关状态
const currentIndex = ref(0)
const isAutoPlay = ref(true)
const autoPlayInterval = ref<NodeJS.Timeout | null>(null)
const isTransitioning = ref(true) // 默认启用过渡

// 轮播控制
const nextSlide = () => {
	if (processedArticles.value.length === 0) return
	
	currentIndex.value = currentIndex.value + 1
	
	// 当滑动到复制的第一篇时，需要无缝重置到真正的第一篇
	if (currentIndex.value >= processedArticles.value.length) {
		// 等待动画完成后，立即重置到第一篇（无动画）
		setTimeout(() => {
			isTransitioning.value = false
			currentIndex.value = 0
			// 短暂延迟后重新启用过渡
			setTimeout(() => {
				isTransitioning.value = true
			}, 50)
		}, 2200) // 与CSS transition时间一致
	}
}

const prevSlide = () => {
	if (processedArticles.value.length === 0 || isTransitioning.value) return
	
	isTransitioning.value = true
	currentIndex.value = currentIndex.value === 0 
		? processedArticles.value.length - 1 
		: currentIndex.value - 1
	
	setTimeout(() => {
		isTransitioning.value = false
	}, 100)
}



// 自动播放
const startAutoPlay = () => {
	if (autoPlayInterval.value) clearInterval(autoPlayInterval.value)
	autoPlayInterval.value = setInterval(() => {
		if (isAutoPlay.value) {
			nextSlide()
		}
	}, 4000) // 4秒切换一次，给用户更多时间阅读
}

const stopAutoPlay = () => {
	if (autoPlayInterval.value) {
		clearInterval(autoPlayInterval.value)
		autoPlayInterval.value = null
	}
}

// 鼠标悬停控制
const handleMouseEnter = () => {
	isAutoPlay.value = false
	stopAutoPlay()
}

const handleMouseLeave = () => {
	isAutoPlay.value = true
	startAutoPlay()
}

// 生命周期
onMounted(() => {
	if (processedArticles.value.length > 1) {
		startAutoPlay()
	}
})

onUnmounted(() => {
	stopAutoPlay()
})


</script>

<template>
<div class="featured-carousel-main">
	<div v-if="hasFeaturedArticles" class="carousel-container">
		<!-- 标题作为轮播图的一部分 -->
		<div class="carousel-header">
			<h2 class="featured-title">
				<div class="megaphone-container">
					<Icon name="ph:megaphone-bold" class="megaphone-icon" />
				</div>
				<span class="featured-text">精选</span>
			</h2>
		</div>
		<div 
			class="carousel-wrapper"
			@mouseenter="handleMouseEnter"
			@mouseleave="handleMouseLeave"
		>
			<div 
				class="carousel-track"
				:style="{ 
					transform: `translateY(-${currentIndex * 100}%)`,
					transition: isTransitioning ? 'transform 2.2s cubic-bezier(0.25, 0.46, 0.45, 0.94)' : 'none'
				}"
			>
				<!-- 原始文章列表 -->
				<div 
					v-for="(article, index) in processedArticles" 
					:key="`original-${article.path}`"
					class="carousel-slide"
				>
					<ZRawLink :to="article.path" class="featured-card">
						<div class="card-content">
							<div class="card-title-row">
								<h3 class="card-title">{{ article.title }}</h3>
								<div v-if="article.recommend" class="recommend-badge">
									<Icon name="ph:star-fill" />
									<span>{{ article.recommend }}</span>
								</div>
							</div>
							<p v-if="article.description" class="card-description">
								{{ article.description }}
							</p>
						</div>
					</ZRawLink>
				</div>
				<!-- 复制第一篇文章用于无缝循环 -->
				<div 
					v-if="processedArticles.length > 0 && processedArticles[0]"
					:key="`duplicate-${processedArticles[0]?.path}`"
					class="carousel-slide"
				>
					<ZRawLink :to="processedArticles[0]?.path" class="featured-card">
						<div class="card-content">
							<div class="card-title-row">
								<h3 class="card-title">{{ processedArticles[0]?.title }}</h3>
								<div v-if="processedArticles[0]?.recommend" class="recommend-badge">
									<Icon name="ph:star-fill" />
									<span>{{ processedArticles[0]?.recommend }}</span>
								</div>
							</div>
							<p v-if="processedArticles[0]?.description" class="card-description">
								{{ processedArticles[0]?.description }}
							</p>
						</div>
					</ZRawLink>
				</div>
			</div>
		</div>
	</div>
	
	<div v-else class="no-featured">
		<div class="no-featured-icon">
			<Icon name="ph:star-bold" />
		</div>
		<p class="no-featured-text">暂无精选文章</p>
		<p class="no-featured-hint">为文章设置推荐值即可显示在精选列表中</p>
	</div>
</div>
</template>

<style lang="scss" scoped>
.featured-carousel-main {
	margin: 0.5rem;
	margin-bottom: 0.75rem;
}



.featured-title {
	display: flex;
	align-items: center;
	gap: 0.8rem;
	font-size: 1.3rem;
	font-weight: 600;
	color: var(--c-text-1);
	margin: 0;
	letter-spacing: 1px;
	font-family: var(--font-creative, inherit);
	text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
}

.featured-text {
	position: relative;
	color: #2c3e50;
	font-weight: 700;
	text-shadow: 0 2px 4px rgba(0, 0, 0, 0.15);
	
	&::before {
		content: '';
		position: absolute;
		left: -0.5rem;
		top: 50%;
		transform: translateY(-50%);
		width: 2px;
		height: 1.5rem;
		background: linear-gradient(180deg, transparent, #34495e, transparent);
		border-radius: 1px;
		opacity: 0.7;
	}
	
	&::after {
		content: '';
		position: absolute;
		right: -0.5rem;
		top: 50%;
		transform: translateY(-50%);
		width: 2px;
		height: 1.5rem;
		background: linear-gradient(180deg, transparent, #34495e, transparent);
		border-radius: 1px;
		opacity: 0.7;
	}
}

.megaphone-container {
	position: relative;
	display: flex;
	align-items: center;
	justify-content: center;
	margin-left: -0.3rem;
}

.megaphone-icon {
	font-size: 1.5rem !important;
	color: #ff6b35 !important;
	animation: megaphone-bounce 1.5s ease-in-out infinite;
	opacity: 1;
}

@keyframes megaphone-bounce {
	0%, 100% {
		transform: translateY(0) rotate(0deg);
	}
	25% {
		transform: translateY(-2px) rotate(-2deg);
	}
	50% {
		transform: translateY(-4px) rotate(0deg);
	}
	75% {
		transform: translateY(-2px) rotate(2deg);
	}
}



.carousel-container {
	position: relative;
	border-radius: 1rem;
	overflow: hidden;
	background: transparent;
	backdrop-filter: none;
	border: none;
	box-shadow: none;
}

.carousel-header {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 1rem 1.5rem 0.5rem 1.5rem;
}

.carousel-wrapper {
	position: relative;
	overflow: hidden;
	height: 5rem;
	width: 100%;
	border-radius: 0.8rem;
	background: var(--c-bg-1);
	backdrop-filter: blur(10px);
	border: 2px solid transparent;
	background-clip: padding-box;
	box-shadow: 
		0 8px 32px rgba(0, 0, 0, 0.1),
		0 4px 16px rgba(0, 0, 0, 0.05),
		inset 0 1px 0 rgba(255, 255, 255, 0.1),
		inset 0 -1px 0 rgba(0, 0, 0, 0.1);
	
	/* 立体边框效果 */
	&::before {
		content: '';
		position: absolute;
		top: -2px;
		left: -2px;
		right: -2px;
		bottom: -2px;
		background: linear-gradient(135deg, 
			rgba(255, 255, 255, 0.2) 0%,
			rgba(255, 255, 255, 0.1) 25%,
			rgba(0, 0, 0, 0.1) 50%,
			rgba(0, 0, 0, 0.2) 75%,
			rgba(0, 0, 0, 0.3) 100%
		);
		border-radius: 0.8rem;
		z-index: -1;
		opacity: 0.8;
	}
	
	/* 内阴影增强立体感 */
	&::after {
		content: '';
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		background: linear-gradient(135deg, 
			rgba(255, 255, 255, 0.05) 0%,
			transparent 30%,
			transparent 70%,
			rgba(0, 0, 0, 0.05) 100%
		);
		border-radius: 0.8rem;
		pointer-events: none;
		z-index: 1;
		transition: all 0.3s ease;
	}
	
	/* 悬停时的立体效果增强 */
	&:hover {
		transform: translateY(-2px);
		box-shadow: 
			0 12px 40px rgba(0, 0, 0, 0.15),
			0 6px 20px rgba(0, 0, 0, 0.08),
			inset 0 1px 0 rgba(255, 255, 255, 0.15),
			inset 0 -1px 0 rgba(0, 0, 0, 0.15);
		
		&::before {
			opacity: 1;
			background: linear-gradient(135deg, 
				rgba(255, 255, 255, 0.3) 0%,
				rgba(255, 255, 255, 0.15) 25%,
				rgba(0, 0, 0, 0.15) 50%,
				rgba(0, 0, 0, 0.25) 75%,
				rgba(0, 0, 0, 0.4) 100%
			);
		}
		
		&::after {
			background: linear-gradient(135deg, 
				rgba(255, 255, 255, 0.08) 0%,
				transparent 30%,
				transparent 70%,
				rgba(0, 0, 0, 0.08) 100%
			);
		}
	}
	
	/* 过渡动画 */
	transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.carousel-track {
	display: flex;
	flex-direction: column;
	height: 100%;
	width: 100%;
	/* 支持无缝循环 */
	will-change: transform;
	/* 添加硬件加速和更平滑的渲染 */
	transform: translateZ(0);
	backface-visibility: hidden;
	perspective: 1000px;
}

.carousel-slide {
	flex: 0 0 100%;
	width: 100%;
	height: 100%;
}

.featured-card {
	position: relative;
	display: flex;
	align-items: center;
	justify-content: flex-start;
	padding: 1rem 1.5rem;
	text-decoration: none;
	color: inherit;
	height: 100%;
	min-height: 5rem;
	text-align: left;
	transition: all 0.6s ease;
	background: transparent;
	backdrop-filter: none;
	border: none;
	overflow: hidden;
	
	&:hover {
		transform: translateY(-1px);
		box-shadow: 0 6px 25px rgba(0, 0, 0, 0.08);
		background: rgba(255, 255, 255, 0.02);
	}
}



.card-image {
	flex: 0 0 4rem;
	height: 4rem;
	border-radius: 0.4rem;
	overflow: hidden;
	background: var(--c-bg-3);
	
	img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
}

.no-image {
	display: flex;
	align-items: center;
	justify-content: center;
	width: 100%;
	height: 100%;
	color: var(--c-text-2);
	font-size: 2rem;
	opacity: 0.5;
}

.card-content {
	position: relative;
	z-index: 1;
	display: flex;
	flex-direction: column;
	gap: 0.5rem;
	width: 100%;
	height: 100%;
	justify-content: center;
}

.card-title-row {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 1rem;
}

.card-header {
	display: flex;
	align-items: flex-start;
	justify-content: space-between;
	gap: 0.5rem;
}

.card-title {
	font-size: 1rem;
	font-weight: 600;
	line-height: 1.3;
	color: var(--c-text);
	margin: 0;
	flex: 1;
	
	/* 文本截断 */
	display: -webkit-box;
	-webkit-line-clamp: 1;
	-webkit-box-orient: vertical;
	overflow: hidden;
	line-clamp: 1;
}

.recommend-badge {
	display: flex;
	align-items: center;
	gap: 0.25rem;
	padding: 0.2rem 0.5rem;
	background: linear-gradient(135deg, #ffd700, #ffed4e);
	color: #8b5a00;
	border-radius: 0.4rem;
	font-size: 0.8rem;
	font-weight: 600;
	white-space: nowrap;
	box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
	
	.icon {
		font-size: 0.7rem;
	}
}

.card-badge {
	display: flex;
	align-items: center;
	gap: 0.25rem;
	padding: 0.25rem 0.5rem;
	background: linear-gradient(135deg, #ffd700, #ffed4e);
	color: #8b5a00;
	border-radius: 0.3rem;
	font-size: 0.7rem;
	font-weight: 600;
	flex-shrink: 0;
	
	.icon {
		font-size: 0.7rem;
	}
}

.card-description {
	font-size: 0.8rem;
	color: var(--c-text-2);
	line-height: 1.4;
	margin: 0;
	opacity: 0.8;
	
	/* 文本截断 */
	display: -webkit-box;
	-webkit-line-clamp: 1;
	-webkit-box-orient: vertical;
	overflow: hidden;
	line-clamp: 1;
}

.card-meta {
	display: flex;
	align-items: center;
	gap: 0.75rem;
	flex-wrap: wrap;
	font-size: 0.7rem;
	color: var(--c-text-2);
	margin-top: auto;
}

.card-date,
.card-category,
.card-words {
	display: flex;
	align-items: center;
	gap: 0.2rem;
	
	.icon {
		font-size: 0.7rem;
		opacity: 0.7;
	}
}

.card-category {
	color: var(--cg-color, var(--c-text-2));
	font-weight: 500;
}



.no-featured {
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	padding: 3rem 1rem;
	text-align: center;
	color: var(--c-text-2);
	background: var(--c-bg-1);
	border: 1px solid var(--c-border);
	border-radius: 1rem;
}

.no-featured-icon {
	font-size: 2rem;
	margin-bottom: 0.5rem;
	opacity: 0.5;
}

.no-featured-text {
	font-size: 0.9rem;
	font-weight: 500;
	margin: 0 0 0.25rem 0;
}

.no-featured-hint {
	font-size: 0.8rem;
	margin: 0;
	opacity: 0.7;
}

/* 响应式设计 */
@media (max-width: 768px) {
	.featured-carousel-main {
		margin: 0.3rem;
		margin-bottom: 0.5rem;
	}
	
	.featured-header {
		margin-bottom: 0.3rem;
	}
	
	.carousel-header {
		padding: 0.75rem 1rem 0.4rem 1rem;
	}
	
	.featured-title {
		font-size: 1.1rem;
		letter-spacing: 0.8px;
		gap: 0.6rem;
	}
	
	.featured-text {
		&::before,
		&::after {
			width: 1.5px;
			height: 1.2rem;
			left: -0.4rem;
			right: -0.4rem;
		}
	}
	
	.megaphone-container {
		margin-left: -0.2rem;
	}
	
	/* 移动端立体边框效果调整 */
	.carousel-wrapper {
		height: 4rem;
		border-radius: 0.6rem;
		box-shadow: 
			0 6px 24px rgba(0, 0, 0, 0.08),
			0 3px 12px rgba(0, 0, 0, 0.04),
			inset 0 1px 0 rgba(255, 255, 255, 0.08),
			inset 0 -1px 0 rgba(0, 0, 0, 0.08);
		
		&::before {
			border-radius: 0.6rem;
			opacity: 0.7;
		}
		
		&::after {
			border-radius: 0.6rem;
		}
		
		&:hover {
			transform: translateY(-1px);
			box-shadow: 
				0 8px 28px rgba(0, 0, 0, 0.12),
				0 4px 16px rgba(0, 0, 0, 0.06),
				inset 0 1px 0 rgba(255, 255, 255, 0.12),
				inset 0 -1px 0 rgba(0, 0, 0, 0.12);
		}
	}
	
	.featured-card {
		padding: 0.75rem 1rem;
		min-height: 4rem;
	}
	
	.card-content {
		gap: 0.3rem;
	}
	
	.card-title-row {
		gap: 0.75rem;
	}
	
	.card-title {
		font-size: 0.95rem;
		line-height: 1.3;
	}
	
	.recommend-badge {
		padding: 0.15rem 0.4rem;
		font-size: 0.7rem;
		
		.icon {
			font-size: 0.6rem;
		}
	}
	
	.card-description {
		font-size: 0.8rem;
		line-height: 1.4;
		-webkit-line-clamp: 1;
		line-clamp: 1;
	}
}
</style>
