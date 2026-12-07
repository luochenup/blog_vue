<script setup lang="ts">
const { data: featuredArticles } = await useFeaturedArticles(5, 1)
</script>

<template>
<ZWidget title="精选文章">
	<ol v-if="featuredArticles?.length" class="featured-list" role="list">
		<li v-for="(article, index) in featuredArticles" :key="article.path">
			<ZRawLink :to="article.path" class="featured-link">
				<span class="featured-number" aria-hidden="true">{{ String(index + 1).padStart(2, '0') }}</span>
				<div class="featured-content">
					<h3>{{ article.title }}</h3>
					<p v-if="article.description" class="featured-description">
						{{ article.description }}
					</p>
					<div class="featured-meta">
						<time v-if="article.date" :datetime="getIsoDatetime(article.date)">{{ getPostDate(article.date) }}</time>
						<span v-if="article.categories?.[0]">{{ article.categories[0] }}</span>
						<span v-if="article.readingTime?.words">{{ formatNumber(article.readingTime.words) }} 字</span>
					</div>
				</div>
				<NuxtImg v-if="article.image" :src="article.image" :alt="article.title" class="featured-image" width="72" height="72" loading="lazy" />
			</ZRawLink>
		</li>
	</ol>
	<p v-else class="featured-empty">
		暂时没有精选文章。
	</p>
</ZWidget>
</template>

<style lang="scss" scoped>
.featured-list {
	margin: 0;
	padding: 0;

	li + li { border-top: 1px solid var(--c-border); }
}

.featured-link {
	display: flex;
	align-items: flex-start;
	gap: 0.75rem;
	padding: 0.9rem 0;

	&:hover h3 { color: var(--c-primary); }
}

.featured-number {
	padding-top: 0.2rem;
	font-family: var(--font-monospace);
	font-size: 0.625rem;
	color: var(--c-text-2);
}

.featured-content {
	flex: 1;
	min-width: 0;

	h3 {
		overflow-wrap: anywhere;
		margin: 0;
		font-family: var(--font-serif);
		font-size: 0.875rem;
		font-weight: 500;
		line-height: 1.8;
		color: var(--c-text-1);
	}
}

.featured-description {
	display: -webkit-box;
	overflow: hidden;
	margin: 0.375rem 0;
	font-size: 0.75rem;
	-webkit-line-clamp: 2;
	line-height: 1.8;
	color: var(--c-text-2);
	-webkit-box-orient: vertical;
}

.featured-meta {
	display: flex;
	flex-wrap: wrap;
	gap: 0.25rem 0.75rem;
	margin-top: 0.5rem;
	font-size: 0.625rem;
	color: var(--c-text-2);

	time { font-family: var(--font-monospace); }
}

.featured-image {
	flex-shrink: 0;
	width: 3.5rem;
	height: 3.5rem;
	background: var(--c-bg-2);
	object-fit: cover;
}

.featured-empty {
	padding: 1rem 0;
	color: var(--c-text-2);
}
</style>
