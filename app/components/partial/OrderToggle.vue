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
			<button :disabled="!categories" @click="toggle">
				<Icon :name="getCategoryIcon(category)" />
				<span class="order-text">{{ category ?? '全部分类' }}</span>
			</button>
		</template>
		<template #content="{ hide }">
			<button :class="{ active: !category }" @click="hide(), category = undefined">
				<Icon :name="getCategoryIcon()" />
				<span>全部分类</span>
			</button>
			<button v-for="item in categories" :key="item" :class="{ active: item === category }" @click="hide(), category = item">
				<Icon :name="getCategoryIcon(item)" />
				<span>{{ item }}</span>
			</button>
		</template>
	</ZDropdown>

	<div>
		<button v-if="allowAscending" aria-label="切换排序方向" @click="toggleDirection">
			<Icon name="ph:sort-ascending-bold" class="toggle-direction" :class="{ ascending: isAscending }" />
		</button>

		<button @click="toggleOrder">
			<Icon v-if="!allowAscending" name="ph:sort-ascending-bold" />
			<span class="order-text">{{ orderMap[sortOrder] }}</span>
		</button>
	</div>
</div>
</template>

<style lang="scss" scoped>
.order-toggle {
	display: flex;
	justify-content: flex-end;
	gap: 1rem;

	button {
		color: var(--c-text-2);
		transition: color 0.2s;

		&:hover {
			color: var(--c-primary);
		}
	}

	.toggle-direction {
		display: inline-block;
		margin-right: 0.1em;
		transition: transform 0.2s;

		&.ascending {
			transform: scaleY(-1);
		}
	}
}

.iconify + span {
	margin-left: 0.1em;
}

// 移动端优化
@media (max-width: 768px) {
	.order-toggle {
		// 移动端调整间距
		gap: 0.8rem;
		
		button {
			// 移动端增加触摸区域
			min-height: 44px;
			padding: 0.5em 0.8em;
			
			// 移动端增加字体大小
			font-size: 1.1em;
		}
	}
	
	// 移动端下拉菜单优化
	:deep() ~ [data-tippy-root] > .tippy-box {
		// 移动端增加内边距，便于触摸
		padding: 0.5em;
		
		// 移动端确保下拉菜单有足够的宽度
		min-width: 200px;
		
		// 移动端增加阴影效果
		box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
	}
	
	:deep() ~ [data-tippy-root] .tippy-content {
		button {
			// 移动端增加按钮高度，便于触摸
			padding: 0.6em 0.8em;
			min-height: 44px; // 移动端触摸友好的最小高度
			
			// 移动端增加字体大小
			font-size: 1.1em;
		}
	}
}
</style>
