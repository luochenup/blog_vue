<script setup lang="ts">
import type ArticleProps from '~/types/article'
import { format } from 'date-fns'

const props = defineProps<{
	to?: string
	useUpdated?: boolean
} & ArticleProps>()

const mainDate = computed(() => props.useUpdated ? props.updated : props.date)
const dateLabel = computed(() => mainDate.value
	? format(new Date(mainDate.value), 'MM-dd')
	: '')
const auxDateLabel = computed(() => props.date
	? format(new Date(props.date), isSameYear(props.updated, props.date) ? 'MM-dd' : 'yyyy-MM-dd')
	: '')
</script>

<template>
<li class="article-item">
	<time class="article-date" :datetime="getIsoDatetime(mainDate)" :title="getLocaleDatetime(mainDate)">{{ dateLabel }}</time>
	<ZRawLink class="article-link" :to :title="description">
		<div class="article-text">
			<span class="article-title">{{ title }}</span>
			<time v-if="useUpdated && isTimeDiffSignificant(date, updated)" class="aux-date" :datetime="getIsoDatetime(date)" :title="getLocaleDatetime(date)">初稿 {{ auxDateLabel }}</time>
		</div>
		<NuxtImg v-if="image" class="article-cover" :src="image" :alt="title" loading="lazy" />
	</ZRawLink>
</li>
</template>

<style lang="scss" scoped>
.article-item {
	display: grid;
	grid-template-columns: 3.25rem minmax(0, 1fr);
	align-items: baseline;
	gap: 1rem;
	border-bottom: 1px solid var(--c-border-light);
}

.article-date {
	font-family: var(--font-monospace);
	font-size: 0.6875rem;
	line-height: 1.8;
	color: var(--c-text-2);
}

.article-link {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 1rem;
	min-width: 0;
	padding: 1.125rem 0;

	&:hover .article-title { color: var(--c-primary); }

	&:focus-visible {
		outline: 2px solid var(--c-primary);
		outline-offset: 3px;
	}
}

.article-text { min-width: 0; }

.article-title {
	font-family: var(--font-serif);
	font-size: 0.9375rem;
	line-height: 1.8;
	color: var(--c-text);
	transition: color 0.15s;
}

.aux-date {
	display: block;
	margin-top: 0.3rem;
	font-family: var(--font-monospace);
	font-size: 0.625rem;
	color: var(--c-text-2);
}

.article-cover {
	flex-shrink: 0;
	width: 64px;
	height: 48px;
	object-fit: cover;
}

@media (max-width: 480px) {
	.article-item { gap: 0.65rem; }
	.article-link { gap: 0.65rem; }
	.article-title { font-size: 0.875rem; }

	.article-cover {
		width: 48px;
		height: 40px;
	}
}
</style>
