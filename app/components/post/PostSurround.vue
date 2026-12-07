<script setup lang="ts">
import type ArticleProps from '~/types/article'

const route = useRoute()

const { data: surrounds } = await useAsyncData(
	`surround-${route.path}`,
	() => queryCollectionItemSurroundings('content', route.path, { fields: ['date', 'title', 'type'] })
		.order('date', 'ASC')
		.where('stem', 'LIKE', `posts/%`),
)

const [prev = null, next = null] = surrounds.value ?? []

const [DefineTemplate, ReuseTemplate] = createReusableTemplate<{
	post: ArticleProps | null
	icon: string
	fallbackIcon: string
	fallbackText: string
	alignRight?: boolean
}>({
	inheritAttrs: false,
})
</script>

<template>
<DefineTemplate v-slot="{ post, icon, fallbackIcon, fallbackText, alignRight }">
	<ZRawLink :to="post?.path" class="surround-link" :align-right>
		<Icon :name="post ? icon : fallbackIcon" aria-hidden="true" />
		<div class="surround-text">
			<span class="surround-label">{{ alignRight ? '上一篇' : '下一篇' }}</span>
			<strong class="title" :class="getPostTypeClassName(post?.type)">
				{{ post?.title || fallbackText }}
			</strong>
			<time v-if="post" :datetime="getIsoDatetime(post.date)">{{ getPostDate(post.date) }}</time>
		</div>
	</ZRawLink>
</DefineTemplate>

<nav v-if="prev || next" class="surround-post" aria-label="上下篇文章">
	<ReuseTemplate
		:post="next" icon="ph:arrow-left"
		fallback-icon="ph:minus" fallback-text="新故事即将发生"
	/>
	<ReuseTemplate
		:post="prev" icon="ph:arrow-right"
		fallback-icon="ph:minus" fallback-text="已抵达博客尽头"
		align-right
	/>
</nav>
</template>

<style lang="scss" scoped>
.surround-post {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: 2rem;
	margin: 0;
	padding: 1.75rem 0;
	border-bottom: 1px solid var(--c-border-light);
}

.surround-link {
	display: flex;
	align-items: center;
	gap: 0.75rem;
	min-width: 0;
	color: var(--c-text-1);

	&:not([href]) {
		color: var(--c-text-3);
		user-select: none;
	}

	&[align-right] {
		flex-direction: row-reverse;
		text-align: right;
	}

	&[href]:hover .title { color: var(--c-primary); }

	&:focus-visible {
		outline: 2px solid var(--c-primary);
		outline-offset: 5px;
	}

	> .iconify {
		font-size: 1rem;
		color: var(--c-text-2);
	}
}

.surround-text {
	min-width: 0;

	.title {
		display: block;
		overflow-wrap: anywhere;
		font-family: var(--font-serif);
		font-size: 0.875rem;
		font-weight: 500;
		line-height: 1.8;
		transition: color 0.15s;
	}

	time {
		display: block;
		margin-top: 0.4rem;
		font-size: 0.625rem;
		color: var(--c-text-2);
	}
}

.surround-label {
	display: block;
	margin-bottom: 0.5rem;
	font-size: 0.625rem;
	letter-spacing: 0.08em;
	color: var(--c-text-2);
}

@media (max-width: 480px) {
	.surround-post { gap: 1rem; }
	.surround-link { gap: 0.5rem; }
	.surround-text .title { font-size: 0.8125rem; }
}
</style>
