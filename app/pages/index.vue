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
		<!-- 若不包裹，display: none 在 JS 加载后才有足够优先级 -->
		<ZhiluHeader to="/" />
	</div>

	<!-- 精选文章轮播模块 -->
	<div class="featured-section">
		<LazyWidgetFeaturedArticlesCarousel />
	</div>

	<div class="post-list">
		<div class="toolbar">
			<ZOrderToggle
				v-model:is-ascending="isAscending"
				v-model:sort-order="sortOrder"
				v-model:category="category"
				:categories
			/>
		</div>

		<TransitionGroup name="float-in">
			<ZArticle
				v-for="article, index in listPaged"
				:key="article.path"
				v-bind="article"
				:to="article.path"
				:use-updated="sortOrder === 'updated'"
				:style="{ '--delay': `${index * 0.05}s` }"
			/>
		</TransitionGroup>

		<ZPagination v-model="page" :total-pages />
	</div>
</div>
</template>

<style lang="scss" scoped>
.toolbar {
	display: flex;
	align-items: center;
	justify-content: space-between;
}

.featured-section {
	margin-bottom: 0.5rem;
}

.post-list {
	margin: 0.5rem 1rem 1rem 1rem;
}
</style>
