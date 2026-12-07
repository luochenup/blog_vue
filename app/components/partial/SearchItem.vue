<script setup lang="ts">
import type { SearchResult } from 'minisearch'

interface SearchItem extends SearchResult {
	title: string
	content: string
	titles: string[]
	level: number
	originalPath?: string
}

const props = defineProps<Partial<SearchItem>>()

const title = computed(() => [...props.titles ?? [], props.title].join(' > '))
const word = computed(() => props.queryTerms?.[0] ?? '')

const highlightTitle = computed(() => highlightHtml(title.value, word.value))
const highlightContent = computed(() => highlightHtml(props.content ?? '', word.value))

// 使用originalPath进行路由跳转，如果没有则使用id
const routePath = computed(() => props.originalPath || props.id)
</script>

<template>
<ZRawLink :to="routePath" class="search-item">
	<div class="title text-creative">
		<Badge round :class="{ primary: level === 1 }">
			{{ level === 1 ? '文章' : `H${level}` }}
		</Badge>
		<span v-html="highlightTitle" />
	</div>
	<p class="content" v-html="highlightContent" />
</ZRawLink>
</template>

<style lang="scss" scoped>
.search-item {
	display: block;
	margin: 0 1.25rem;
	padding: 1rem 0;
	border-bottom: 1px solid var(--c-border);
	transition: background-color 0.2s;

	&.active {
		color: var(--c-primary);
	}

	> .title {
		font-family: var(--font-serif);
		font-size: 1em;

		> .badge {
			margin-right: 0.5em;
			font-size: 0.8em;

			&.primary {
				color: var(--c-primary);
			}
		}

		& + .content {
			margin-top: 0.2em;
		}
	}

	> .content {
		font-size: 0.8em;
		white-space: pre-wrap;
		color: var(--c-text-2);
	}
}

:deep(.highlight) {
	color: var(--c-primary);
}
</style>
