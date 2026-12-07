<script setup lang="ts">
const appConfig = useAppConfig()
useSeoMeta({
	title: '预览',
	description: `${appConfig.title}的文章预览。`,
})
const layoutStore = useLayoutStore()
layoutStore.setAside(['blog-log'])

const { data: listRaw } = useArticleIndex('previews/%')
const { listSorted, isAscending, sortOrder } = useArticleSort(listRaw)
const { category, categories, listCategorized } = useCategory(listSorted)
</script>

<template>
<div class="page-view">
	<div class="mobile-only">
		<ZhiluHeader to="/" />
	</div>
	<section class="editorial-page">
		<EditorialHeader label="预览" title="未完成的文字" description="一些正在写、还未发表的文章。" />
		<div class="preview-toolbar">
			<span>草稿目录</span>
			<ZOrderToggle v-model:is-ascending="isAscending" v-model:sort-order="sortOrder" v-model:category="category" :categories />
		</div>
		<menu v-if="listCategorized.length">
			<ZArticle v-for="article in listCategorized" :key="article.path" v-bind="article" :to="article.path" :use-updated="sortOrder === 'updated'" />
		</menu>
		<p v-else class="preview-empty">
			{{ category ? '这个分类下还没有草稿。' : '暂时没有可预览的草稿。' }}
		</p>
	</section>
</div>
</template>

<style lang="scss" scoped>
.preview-toolbar {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 1rem;
	padding: 0.8rem 0;
	border-bottom: 1px solid var(--c-border);
	font-size: 0.75rem;
}

.preview-empty {
	padding: 3rem 0;
	font-size: 0.8125rem;
	line-height: 1.9;
	color: var(--c-text-2);
}
</style>
