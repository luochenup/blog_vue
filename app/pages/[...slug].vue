<script setup lang="ts">
const route = useRoute()
const router = useRouter()
const pagePath = route.path

const layoutStore = useLayoutStore()
let isActive = true
onScopeDispose(() => {
	isActive = false
})

const { data: post } = await useAsyncData(
	pagePath,
	() => queryCollection('content').path(pagePath).first(),
)

const excerpt = computed(() => post.value?.description || '')

// 查询完成后只设置当前页面的侧栏，离开的异步页面不能覆盖新页面。
if (isActive && router.currentRoute.value.path === pagePath) {
	layoutStore.setAside(post.value
		? (post.value.meta?.aside as WidgetName[] | undefined) ?? ['toc']
		: ['blog-log'])
}

if (post.value) {
	useSeoMeta({
		title: post.value.title,
		ogType: 'article',
		ogImage: post.value.image,
		description: post.value.description,
	})
}
else {
	// // BUG: 部分文章在 Vercel 上以 404 状态码呈现，在 Linux SSG 模式下展示异常
	// const event = useRequestEvent()
	// event && setResponseStatus(event, 404)
	route.meta.title = '404'
}
</script>

<template>
<div class="page-view">
	<div v-if="post" class="editorial-page article-page">
		<PostHeader v-bind="post" />
		<PostExcerpt v-if="excerpt" :excerpt />
		<ContentRenderer
			class="article"
			:class="getPostTypeClassName(post?.type, { prefix: 'md' })"
			:value="post"
			tag="article"
		/>

		<PostFooter v-bind="post" />
		<PostSurround />
		<PostComment />
	</div>

	<ZError
		v-else
		icon="solar:confounded-square-bold-duotone"
		title="内容为空或页面不存在"
	/>
</div>
</template>

<style lang="scss" scoped>
.article-page { min-width: 0; }

.article {
	margin: 2rem 0;
	font-size: 0.9375rem;
	line-height: 1.95;

	:deep(> :where(h1, h2, h3, h4, h5, h6)) {
		font-family: var(--font-serif);
		font-weight: 600;
		line-height: 1.7;
	}

	:deep(> h2) {
		padding-bottom: 0.5rem;
		border-bottom: 1px solid var(--c-border-light);
		font-size: 1.375rem;
	}

	:deep(> h3) { font-size: 1.125rem; }

	:deep(hr) {
		margin: 2.5rem 0;
		border-top: 1px solid var(--c-border-light);
	}

	:deep(blockquote) {
		padding: 0.25rem 1rem;
		border-left: 2px solid var(--c-primary);
		border-radius: 0;
		background: none;
		font-size: 0.875rem;
		color: var(--c-text-2);
	}

	:deep(strong) { background: none; }

	:deep(> :where(h2, h3, h4, h5, h6) > a::before),
	:deep(> h2::before),
	:deep(> h3::after) { display: none; }
}

@media (max-width: 640px) {
	.article {
		margin: 1.75rem 0;
		font-size: 0.875rem;
	}
}
</style>
