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

// 如果没有精选文章，显示提示
const hasFeaturedArticles = computed(() => processedArticles.value.length > 0)
</script>

<template>
<div class="featured-articles-main">
	<div class="featured-header">
		<h2 class="featured-title">
			<Icon name="ph:star-bold" />
			精选文章
		</h2>
	</div>
	
	<div v-if="hasFeaturedArticles" class="featured-articles">
		<div 
			v-for="(article, index) in processedArticles" 
			:key="article.path"
			class="featured-item"
			:style="{ '--delay': `${index * 0.1}s` }"
		>
			<ZRawLink :to="article.path" class="featured-link">
				<div class="featured-content">
					<div class="featured-header">
						<h3 class="featured-title">{{ article.title }}</h3>
						<div class="featured-badge">
							<Icon name="ph:star-bold" />
							{{ article.recommend }}
						</div>
					</div>
					
					<p v-if="article.description" class="featured-description">
						{{ article.description }}
					</p>
					
					<div class="featured-meta">
						<time
							:datetime="getIsoDatetime(article.date)"
							:title="getLocaleDatetime(article.date)"
							class="featured-date"
						>
							<Icon name="ph:calendar-dots-bold" />
							{{ getPostDate(article.date) }}
						</time>
						
						<ClientOnly>
							<span
								v-if="article.categoryLabel"
								class="featured-category"
								:style="{ '--cg-color': article.categoryColor }"
							>
								<Icon :name="article.categoryIcon" />
								{{ article.categoryLabel }}
							</span>
						</ClientOnly>
						
						<span v-if="article.readingTime?.words" class="featured-words">
							<Icon name="ph:paragraph-bold" />
							{{ formatNumber(article.readingTime.words) }}字
						</span>
					</div>
				</div>
				
				<NuxtImg 
					v-if="article.image" 
					class="featured-image" 
					:src="article.image" 
					:alt="article.title"
					loading="lazy"
				/>
			</ZRawLink>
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
.featured-articles-main {
	margin: 1rem;
	margin-bottom: 2rem;
}

.featured-header {
	margin-bottom: 1.5rem;
}

.featured-title {
	display: flex;
	align-items: center;
	gap: 0.5rem;
	font-size: 1.2rem;
	font-weight: 600;
	color: var(--c-text);
	margin: 0;
	
	.icon {
		color: #ffd700;
		font-size: 1.1rem;
	}
}

.featured-articles {
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
	gap: 1rem;
	
	@media (max-width: 768px) {
		grid-template-columns: 1fr;
	}
}

.featured-item {
	animation: float-in 0.3s ease-out backwards;
	animation-delay: var(--delay, 0s);
}

.featured-link {
	display: flex;
	flex-direction: column;
	gap: 0.75rem;
	padding: 1rem;
	border-radius: 0.8rem;
	background: var(--c-bg-1);
	border: 1px solid var(--c-border);
	transition: all 0.2s ease;
	text-decoration: none;
	color: inherit;
	height: 100%;
	
	&:hover {
		background: var(--c-bg-2);
		border-color: var(--c-primary);
		transform: translateY(-2px);
		box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
	}
}

.featured-content {
	flex: 1;
	min-width: 0;
	display: flex;
	flex-direction: column;
	gap: 0.5rem;
}

.featured-header {
	display: flex;
	align-items: flex-start;
	justify-content: space-between;
	gap: 0.5rem;
	margin-bottom: 0.5rem;
}

.featured-title {
	font-size: 0.9rem;
	font-weight: 600;
	line-height: 1.4;
	color: var(--c-text);
	margin: 0;
	flex: 1;
	min-width: 0;
	
	// 文本截断
	display: -webkit-box;
	-webkit-line-clamp: 2;
	-webkit-box-orient: vertical;
	overflow: hidden;
}

.featured-badge {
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

.featured-description {
	font-size: 0.8rem;
	color: var(--c-text-2);
	line-height: 1.4;
	margin: 0 0 0.5rem 0;
	
	// 文本截断
	display: -webkit-box;
	-webkit-line-clamp: 2;
	-webkit-box-orient: vertical;
	overflow: hidden;
}

.featured-meta {
	display: flex;
	align-items: center;
	gap: 0.75rem;
	flex-wrap: wrap;
	font-size: 0.7rem;
	color: var(--c-text-2);
}

.featured-date,
.featured-category,
.featured-words {
	display: flex;
	align-items: center;
	gap: 0.25rem;
	
	.icon {
		font-size: 0.7rem;
		opacity: 0.7;
	}
}

.featured-category {
	color: var(--cg-color, var(--c-text-2));
	font-weight: 500;
}

.featured-image {
	width: 100%;
	height: 8rem;
	border-radius: 0.6rem;
	object-fit: cover;
	flex-shrink: 0;
	background: var(--c-bg-3);
}

.no-featured {
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	padding: 2rem 1rem;
	text-align: center;
	color: var(--c-text-2);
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

// 响应式设计
@media (max-width: 768px) {
	.featured-articles-main {
		margin: 0.5rem;
		margin-bottom: 1.5rem;
	}
	
	.featured-title {
		font-size: 1.1rem;
	}
	
	.featured-link {
		padding: 0.75rem;
	}
	
	.featured-image {
		height: 6rem;
	}
	
	.featured-header {
		flex-direction: column;
		align-items: flex-start;
		gap: 0.25rem;
	}
	
	.featured-badge {
		align-self: flex-start;
	}
	
	.featured-meta {
		gap: 0.5rem;
	}
}

// 动画
@keyframes float-in {
	from {
		opacity: 0;
		transform: translateY(10px);
	}
	to {
		opacity: 1;
		transform: translateY(0);
	}
}
</style>
