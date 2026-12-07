<script setup lang="ts">
const appConfig = useAppConfig()
useSeoMeta({
	description: appConfig.description,
	ogImage: appConfig.author.avatar,
})

const layoutStore = useLayoutStore()
layoutStore.setAside(['blog-stats', 'timeline'])

// BUG 若其他页面和 index.vue 共用同一数据源，其 payload 会被置空
// 此处数据源不采用默认参数，以防归档页面刷新空白
const { data: listRaw } = await useArticleIndex('posts%')
const { listSorted, isAscending, sortOrder } = useArticleSort(listRaw)
const { category, categories, listCategorized } = useCategory(listSorted, { bindQuery: 'category' })
const { page, totalPages, listPaged } = usePagination(listCategorized, { bindQuery: 'page' })

watch(category, () => {
	page.value = 1
})

useSeoMeta({ title: () => (page.value > 1 ? `第${page.value}页` : '') })
</script>

<template>
<div class="page-view">
	<div class="mobile-only">
		<ZhiluHeader to="/" />
	</div>
	<div class="editorial-page home-page">
		<EditorialHeader label="文章" title="文字与思考" description="记录技术实践，也写生活中的观察。">
			<template #meta>
				{{ listSorted.length }} 篇记录
			</template>
		</EditorialHeader>

		<section class="featured-section" aria-label="精选文章">
			<LazyWidgetFeaturedArticlesCarousel />
		</section>

		<section class="post-list" aria-label="文章列表">
			<div class="list-heading">
				<h2>{{ category || '全部文章' }} <span>{{ listCategorized.length }} 篇</span></h2>
			</div>
			<ZOrderToggle
				v-model:is-ascending="isAscending"
				v-model:sort-order="sortOrder"
				v-model:category="category"
				:categories
			/>

			<ZArticle
				v-for="article in listPaged"
				:key="article.path"
				v-bind="article"
				:to="article.path"
				:use-updated="sortOrder === 'updated'"
			/>
			<p v-if="!listPaged.length" class="empty-list">
				这一分类还没有文章。
			</p>
			<ZPagination v-model="page" :total-pages />
		</section>
	</div>
</div>
</template>

<style lang="scss" scoped>
.featured-section {
	margin: 1.75rem 0 2.5rem;
}

.list-heading {
	padding-bottom: 0.75rem;
	border-bottom: 1px solid var(--c-text-1);

	h2 {
		display: flex;
		align-items: baseline;
		gap: 0.75rem;
		font-size: 0.8125rem;
		font-weight: 500;
		letter-spacing: 0.06em;
	}

	span {
		font-size: 0.6875rem;
		font-weight: 400;
		letter-spacing: 0;
		color: var(--c-text-2);
	}
}

.empty-list {
	padding: 3rem 0;
	font-size: 0.875rem;
	text-align: center;
	color: var(--c-text-2);
}
</style>
