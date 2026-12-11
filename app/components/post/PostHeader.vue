<script setup lang="ts">
import type ArticleProps from '~/types/article'

defineOptions({ inheritAttrs: false })
const props = defineProps<ArticleProps>()

const appConfig = useAppConfig()

const categoryLabel = computed(() => props.categories?.[0])
const categoryIcon = computed(() => getCategoryIcon(categoryLabel.value))

const shareText = `【${appConfig.title}】${props.title}\n\n${
	props.description ? `${props.description}\n\n` : ''}${
	new URL(props.path!, appConfig.url).href}`

const { copy, copied } = useCopy(shareText)
</script>

<template>
<header class="post-header">
	<div class="post-kicker">
		<p>{{ appConfig.author.name }} <span aria-hidden="true">/</span> {{ categoryLabel || '文章' }}</p>
		<button type="button" class="share-button" @click="copy()">
			<Icon :name="copied ? 'ph:check' : 'ph:share-network'" aria-hidden="true" />
			{{ copied ? '已复制' : '文字分享' }}
		</button>
	</div>
	<h1 class="post-title" :class="getPostTypeClassName(type)">
		{{ title }}<span class="title-period" aria-hidden="true">。</span>
	</h1>
	<div v-if="!hideInfo" class="post-info">
		<time v-if="date" v-tip="`创建于 ${getLocaleDatetime(props.date)}`" :datetime="getIsoDatetime(date)">
			<Icon name="ph:calendar-blank" aria-hidden="true" />{{ getPostDate(props.date) }}
		</time>
		<time v-if="isTimeDiffSignificant(date, updated, .999)" v-tip="`修改于 ${getLocaleDatetime(props.updated)}`" :datetime="getIsoDatetime(updated)">
			<Icon name="ph:clock-counter-clockwise" aria-hidden="true" />更新于 {{ getPostDate(props.updated) }}
		</time>
		<span v-if="categoryLabel" class="article-category"><Icon :name="categoryIcon" aria-hidden="true" />{{ categoryLabel }}</span>
		<span v-if="readingTime?.words" class="wordcount">{{ formatNumber(readingTime.words) }} 字</span>
	</div>
	<ZCover v-if="image" class="post-cover" :src="image" :alt="title" />
</header>
</template>

<style lang="scss" scoped>
.post-header {
	border-top: 2px solid var(--c-text-1);
	border-bottom: 1px solid var(--c-text-1);
	color: var(--c-text-1);
}

.post-kicker {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 1rem;
	min-height: 48px;
	font-size: 0.6875rem;
	letter-spacing: 0.06em;
	color: var(--c-text-2);

	p span {
		margin: 0 0.6rem;
		color: var(--c-text-3);
	}
}

.share-button {
	display: inline-flex;
	flex-shrink: 0;
	align-items: center;
	gap: 0.4rem;
	min-height: 40px;
	letter-spacing: 0;
	transition: color 0.15s;

	&:hover { color: var(--c-primary); }

	&:focus-visible {
		outline: 2px solid var(--c-primary);
		outline-offset: 3px;
	}
}

.post-title {
	overflow-wrap: anywhere;
	padding: 1.25rem 0 1.75rem;
	font-family: var(--font-serif);
	font-size: clamp(1.75rem, 3.5vw, 2.5rem);
	font-weight: 600;
	line-height: 1.6;
	color: var(--c-text);
}

.title-period { color: var(--c-primary); }

.post-info {
	display: flex;
	flex-wrap: wrap;
	gap: 0.65rem 1.25rem;
	padding-bottom: 1.5rem;
	font-size: 0.6875rem;
	line-height: 1.7;
	color: var(--c-text-2);

	time, span {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
	}

	.iconify { font-size: 0.875rem; }
}

.article-category { color: var(--c-primary); }

.post-cover {
	display: block;
	width: 100%;
	height: auto;
	max-height: 360px;
	margin: 0 0 1.5rem;
	object-fit: contain;
}

@media (max-width: 640px) {
	.post-title {
		padding: 1rem 0 1.5rem;
		font-size: 1.75rem;
	}
	.post-info { gap: 0.5rem 1rem; }
	.post-cover { max-height: 260px; }
	.share-button { min-height: 44px; }
}
</style>
