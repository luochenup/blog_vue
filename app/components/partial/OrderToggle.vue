<script setup lang="ts">
import type { ArticleOrderType } from '~/types/article'

const props = defineProps<{
	// 强制允许或禁止升序
	enableAscending?: boolean
	disableAscending?: boolean
	categories?: (string | undefined)[]
}>()

const appConfig = useAppConfig()
const orderMap = appConfig.article.order
// 配置文件中允许升序时，且未明确禁用升序时，允许升序
const allowAscending = computed(() => appConfig.pagination.allowAscending ? !props.disableAscending : props.enableAscending)

const category = defineModel<string>('category')
const sortOrder = defineModel<ArticleOrderType>('sortOrder', { default: 'date' })
const isAscending = defineModel<boolean>('isAscending')

function toggleOrder() {
	const orderKeys = Object.keys(orderMap) as (ArticleOrderType)[]
	sortOrder.value = orderKeys[(orderKeys.indexOf(sortOrder.value) + 1) % orderKeys.length] || 'date'
}

function toggleDirection() {
	if (!allowAscending.value)
		return
	isAscending.value = !isAscending.value
}
</script>

<template>
<div class="order-toggle">
	<ZDropdown>
		<template #default="{ toggle }">
			<button type="button" :disabled="!categories" :aria-label="`选择文章分类，当前${category ?? '全部分类'}`" @click="toggle">
				<Icon :name="getCategoryIcon(category)" aria-hidden="true" />
				<span class="order-text">{{ category ?? '全部分类' }}</span>
			</button>
		</template>
		<template #content="{ hide }">
			<button type="button" :aria-pressed="!category" :class="{ active: !category }" @click="hide(), category = undefined">
				<Icon :name="getCategoryIcon()" aria-hidden="true" />
				<span>全部分类</span>
			</button>
			<button v-for="item in categories" :key="item" type="button" :aria-pressed="item === category" :class="{ active: item === category }" @click="hide(), category = item">
				<Icon :name="getCategoryIcon(item)" aria-hidden="true" />
				<span>{{ item }}</span>
			</button>
		</template>
	</ZDropdown>

	<div class="order-controls">
		<button v-if="allowAscending" type="button" :aria-label="isAscending ? '当前升序，切换为降序' : '当前降序，切换为升序'" @click="toggleDirection">
			<Icon name="ph:sort-ascending-bold" class="toggle-direction" aria-hidden="true" :class="{ ascending: isAscending }" />
		</button>

		<button type="button" :aria-label="`当前${orderMap[sortOrder]}，切换排序方式`" @click="toggleOrder">
			<Icon v-if="!allowAscending" name="ph:sort-ascending-bold" aria-hidden="true" />
			<span class="order-text">{{ orderMap[sortOrder] }}</span>
		</button>
	</div>
</div>
</template>

<style lang="scss" scoped>
.order-toggle {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	justify-content: space-between;
	gap: 0.5rem 1rem;
	padding: 0.4rem 0;
	font-size: 0.6875rem;
	color: var(--c-text-2);

	button {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		min-height: 40px;
		transition: color 0.15s;

		&:hover:not(:disabled) { color: var(--c-primary); }
		&:disabled { cursor: default; }

		&:focus-visible {
			outline: 2px solid var(--c-primary);
			outline-offset: 3px;
		}
	}

	.iconify { font-size: 0.9375rem; }
}

.order-controls {
	display: flex;
	align-items: center;
	gap: 0.75rem;
}

.toggle-direction {
	transition: transform 0.15s;

	&.ascending { transform: scaleY(-1); }
}

:deep() ~ [data-tippy-root] > .tippy-box {
	min-width: 160px;
	padding: 0.35rem;
	border: 1px solid var(--c-border-light);
	border-radius: 0;
	box-shadow: none;
	background: var(--c-bg);
	font-size: 0.75rem;
}

:deep() ~ [data-tippy-root] .tippy-content button {
	min-height: 40px;
	padding: 0.4rem 0.65rem;
	border-radius: 0;

	&:focus-visible {
		outline: 2px solid var(--c-primary);
		outline-offset: -2px;
	}
}

@media (max-width: 640px) {
	.order-toggle button { min-height: 44px; }
	:deep() ~ [data-tippy-root] .tippy-content button { min-height: 44px; }
}
</style>
