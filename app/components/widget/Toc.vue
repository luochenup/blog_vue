<script setup lang="ts">
import type { TocLink } from '@nuxt/content'

const route = useRoute()
const [DefineTemplate, ReuseTemplate] = createReusableTemplate()

// 如果此处出问题，还会影响到文章获取
// 若 watch route.path，SSG 下文章间路由时新文章数据会写入老文章键中
const { data: post } = await useAsyncData(
	() => `toc-${route.path}`,
	() => queryCollection('content').path(route.path).first(),
)

const toc = computed(() => post.value?.body?.toc)
const { activeTocItem } = useTocAutoHighlight(() => toc.value?.links ?? [])

function hasActiveChild(entry: TocLink, activeId: string | null): boolean {
	if (entry.id === activeId)
		return true
	return entry.children?.some(child => hasActiveChild(child, activeId)) ?? false
}
</script>

<template>
<ZWidget content-class="widget-body">
	<template #title>
		<span class="title">文章目录</span>
		<!-- use <a> for anchor -->
		<a href="#main-content" aria-label="返回开头">
			<Icon name="ph:arrow-up" />
		</a>
		<a href="#post-comments" aria-label="评论区">
			<Icon name="ph:chat-circle-text" />
		</a>
	</template>

	<!-- 放在顶层会导致 Transition 失效 -->
	<DefineTemplate v-slot="{ tocItem }">
		<ol>
			<li
				v-for="(entry, index) in tocItem as TocLink[]"
				:key="index"
				:class="{
					'has-active': hasActiveChild(entry, activeTocItem),
					'active': entry.id === activeTocItem,
				}"
			>
				<!-- 使用 <a> 确保键盘焦点切换 -->
				<a :href="`#${entry?.id}`" :title="entry.text" :aria-current="entry.id === activeTocItem ? 'location' : undefined">{{ entry.text }}</a>
				<ReuseTemplate v-if="entry.children" :toc-item="entry.children" />
			</li>
		</ol>
	</DefineTemplate>

	<ReuseTemplate v-if="toc?.links.length" :toc-item="toc.links" />
	<p v-else class="no-toc">
		暂无目录信息
	</p>
</ZWidget>
</template>

<style lang="scss" scoped>
:deep(.widget-body) {
	overflow-y: auto;
	max-height: min(65vh, 40rem);
	padding-left: 0.75rem;
	border-left: 1px solid var(--c-border);
	overscroll-behavior: contain;
	scrollbar-width: thin;

	ol { margin: 0; }

	ol ol { margin-left: 0.75rem; }

	li {
		font-size: 0.75rem;
		color: var(--c-text-2);

		&.active > a {
			border-left-color: var(--c-primary);
			color: var(--c-primary);
		}

		a {
			display: block;
			overflow-wrap: anywhere;
			padding: 0.35rem 0.5rem;
			border-left: 2px solid transparent;
			line-height: 1.8;

			&:hover { color: var(--c-text-1); }
		}
	}
}

.title { flex-grow: 1; }

.no-toc {
	padding: 0.5rem 0;
	font-size: 0.75rem;
	color: var(--c-text-2);
}
</style>
