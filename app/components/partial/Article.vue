<script setup lang="ts">
import type ArticleProps from '~/types/article'

const props = defineProps<{ useUpdated?: boolean } & ArticleProps>()

const showAllDate = isTimeDiffSignificant(props.date, props.updated)

const categoryLabel = computed(() => props.categories?.[0])
const categoryIcon = computed(() => getCategoryIcon(categoryLabel.value))
</script>

<template>
<ZRawLink class="article-row" :class="{ 'has-cover': image }" :aria-label="title">
	<article class="article-summary">
		<h2 class="article-title">
			{{ title }}
		</h2>
		<p v-if="description" class="article-description">
			{{ description }}
		</p>
		<div class="article-info" data-allow-mismatch>
			<time v-if="showAllDate || !useUpdated" :datetime="getIsoDatetime(date)" :title="getLocaleDatetime(date)">
				<Icon name="ph:calendar-blank" aria-hidden="true" />{{ getPostDate(date) }}
			</time>
			<time v-if="showAllDate || useUpdated" :class="{ 'use-updated': useUpdated }" :datetime="getIsoDatetime(updated)" :title="getLocaleDatetime(updated)">
				<Icon name="ph:clock-counter-clockwise" aria-hidden="true" />{{ getPostDate(props.updated) }}
			</time>
			<ClientOnly>
				<span v-if="categoryLabel" class="article-category">
					<Icon :name="categoryIcon" aria-hidden="true" />{{ categoryLabel }}
				</span>
			</ClientOnly>
			<span v-if="readingTime?.words" class="article-words">{{ formatNumber(readingTime.words) }} 字</span>
		</div>
	</article>
	<ZCover v-if="image" class="article-cover" :src="image" alt="" loading="lazy" />
</ZRawLink>
</template>

<style lang="scss" scoped>
.article-row {
	display: grid;
	gap: 1.5rem;
	padding: 1.75rem 0;
	border-bottom: 1px solid var(--c-border-light);
	color: var(--c-text-1);

	&.has-cover { grid-template-columns: minmax(0, 1fr) 148px; }

	&:hover .article-title { color: var(--c-primary); }

	&:focus-visible {
		outline: 2px solid var(--c-primary);
		outline-offset: 5px;
	}
}

.article-summary { min-width: 0; }

.article-title {
	font-family: var(--font-serif);
	font-size: 1.25rem;
	font-weight: 600;
	line-height: 1.65;
	color: var(--c-text);
	transition: color 0.15s;
}

.article-description {
	display: -webkit-box;
	overflow: hidden;
	margin-top: 0.65rem;
	font-size: 0.8125rem;
	-webkit-line-clamp: 2;
	line-height: 1.85;
	color: var(--c-text-2);
	-webkit-box-orient: vertical;
}

.article-info {
	display: flex;
	flex-wrap: wrap;
	gap: 0.5rem 1rem;
	margin-top: 0.85rem;
	font-size: 0.6875rem;
	line-height: 1.5;
	color: var(--c-text-2);

	time, span {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
	}

	&:empty { display: none; }
	.use-updated { order: -1; }
	.iconify { font-size: 0.875rem; }
}

.article-category { color: var(--c-primary); }

.article-cover {
	align-self: center;
	width: 148px;
	height: auto;
	aspect-ratio: 8 / 5;
	object-fit: contain;
}

@media (max-width: 540px) {
	.article-row {
		gap: 1rem;
		padding: 1.5rem 0;

		&.has-cover { grid-template-columns: minmax(0, 1fr) 88px; }
	}

	.article-title { font-size: 1.0625rem; }
	.article-info { gap: 0.4rem 0.75rem; }

	.article-cover {
		align-self: start;
		width: 88px;
		height: auto;
		margin-top: 0.3rem;
	}
}
</style>
