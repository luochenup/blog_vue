<script setup lang="ts">
import { group } from 'radash'

const appConfig = useAppConfig()
useSeoMeta({
	title: '归档',
	description: `${appConfig.title}的所有文章归档。`,
})
const birthYear = appConfig.stats.birthYear

const layoutStore = useLayoutStore()
layoutStore.setAside(['blog-stats', 'archive-log'])

const { data: listRaw } = await useArticleIndex()
const { listSorted, isAscending, sortOrder } = useArticleSort(listRaw)
const { category, categories, listCategorized } = useCategory(listSorted)

const listGrouped = computed(() => {
	const groupList = Object.entries(group(
		listCategorized.value,
		article => new Date(article[sortOrder.value] || 0).getFullYear(),
	))
	return isAscending.value ? groupList : groupList.reverse()
})

// 不能使用 /api/stats，因为可能切换分组方式
const yearlyWordCount = computed(() => {
	return listGrouped.value.reduce<Record<string, string>>((acc, [year, yearGroup]) => {
		const totalWords = yearGroup?.reduce((sum, cur) => sum + cur.readingTime!.words, 0) || 0
		acc[year] = formatNumber(totalWords)
		return acc
	}, {})
})
</script>

<template>
<div class="editorial-page archive-page">
	<EditorialHeader label="归档" title="时间的索引" description="把写过的文字，按年份慢慢翻阅。">
		<template #meta>
			{{ listCategorized.length }} 篇文章
		</template>
	</EditorialHeader>
	<div class="archive-toolbar">
		<ZOrderToggle
			v-model:is-ascending="isAscending"
			v-model:sort-order="sortOrder"
			v-model:category="category"
			:categories
		/>
	</div>

	<section
		v-for="[year, yearGroup] in listGrouped"
		:key="year"
		class="archive-group"
		:aria-labelledby="`archive-year-${year}`"
	>
		<header class="archive-heading">
			<div class="archive-year-group">
				<h2 :id="`archive-year-${year}`" class="archive-year">
					{{ year }}
				</h2>
				<span class="archive-age">{{ Number(year) - birthYear }} 岁</span>
			</div>
			<p class="archive-info">
				<span>{{ yearGroup?.length }} 篇</span><span>{{ yearlyWordCount[year] }} 字</span>
			</p>
		</header>
		<ul class="archive-list">
			<ZArchive
				v-for="article in yearGroup"
				:key="article.path"
				v-bind="article"
				:to="article.path"
				:use-updated="sortOrder === 'updated'"
			/>
		</ul>
	</section>
	<p v-if="!listGrouped.length" class="archive-empty">
		这一分类还没有留下记录。
	</p>
</div>
</template>

<style lang="scss" scoped>
.archive-toolbar {
	margin: 0.5rem 0 1.75rem;
	border-bottom: 1px solid var(--c-border-light);
}

.archive-group {
	margin-bottom: 2.75rem;
}

.archive-heading {
	display: flex;
	align-items: baseline;
	justify-content: space-between;
	gap: 1rem;
	padding-bottom: 0.875rem;
	border-bottom: 1px solid var(--c-text-1);
}

.archive-year-group {
	display: flex;
	align-items: baseline;
	gap: 1rem;
}

.archive-year {
	font-family: var(--font-serif);
	font-size: 1.75rem;
	font-weight: 500;
	line-height: 1.2;
	color: var(--c-text);
}

.archive-age, .archive-info {
	font-size: 0.6875rem;
	color: var(--c-text-2);
}

.archive-info {
	display: flex;
	flex-wrap: wrap;
	justify-content: flex-end;
	gap: 0.35rem 1rem;
}

.archive-empty {
	padding: 3rem 0;
	font-size: 0.875rem;
	text-align: center;
	color: var(--c-text-2);
}

@media (max-width: 480px) {
	.archive-heading { gap: 0.75rem; }
	.archive-year-group { gap: 0.75rem; }
	.archive-info { column-gap: 0.5rem; }
}
</style>
