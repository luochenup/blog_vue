<script setup lang="ts">
const props = defineProps<{
	/** tab 下标从 1 开始 */
	tabs: string[]
	center?: boolean
	active?: number
}>()

const activeTab = ref(Number(props.active) || 1)
const tabId = useId()

function handleKeydown(event: KeyboardEvent) {
	let nextTab = activeTab.value
	if (event.key === 'ArrowRight')
		nextTab = activeTab.value % props.tabs.length + 1
	else if (event.key === 'ArrowLeft')
		nextTab = (activeTab.value + props.tabs.length - 2) % props.tabs.length + 1
	else if (event.key === 'Home')
		nextTab = 1
	else if (event.key === 'End')
		nextTab = props.tabs.length
	else
		return
	event.preventDefault()
	activeTab.value = nextTab
	const buttons = (event.currentTarget as HTMLElement).querySelectorAll<HTMLButtonElement>('[role="tab"]')
	buttons[nextTab - 1]?.focus()
}
</script>

<template>
<div class="tab-group" :class="{ center }">
	<div class="tabs" role="tablist" @keydown="handleKeydown">
		<button
			v-for="(tab, tabIndex) in tabs"
			:id="`${tabId}-tab-${tabIndex + 1}`"
			:key="tabIndex"
			type="button"
			role="tab"
			:class="{ active: activeTab === tabIndex + 1 }"
			:aria-selected="activeTab === tabIndex + 1"
			:aria-controls="`${tabId}-panel-${tabIndex + 1}`"
			:tabindex="activeTab === tabIndex + 1 ? 0 : -1"
			@click="activeTab = tabIndex + 1"
		>
			{{ tab }}
		</button>
	</div>
	<div :id="`${tabId}-panel-${activeTab}`" class="tab-content" role="tabpanel" :aria-labelledby="`${tabId}-tab-${activeTab}`">
		<slot :name="`tab${activeTab}`" />
	</div>
</div>
</template>

<style lang="scss" scoped>
.tab-group { width: 100%; }

.center { margin-inline: auto; }

.tabs {
	display: flex;
	flex-wrap: wrap;
	gap: 1.5rem;
	border-bottom: 1px solid var(--c-border-light);
	font-size: 0.75rem;
	line-height: 1.5;
}

button {
	position: relative;
	min-height: 44px;
	padding: 0.75rem 0;
	color: var(--c-text-2);
	transition: color 0.2s;

	&:hover { color: var(--c-primary); }

	&:focus-visible {
		outline: 2px solid var(--c-primary);
		outline-offset: 4px;
	}

	&.active {
		color: var(--c-text-1);

		&::after {
			content: "";
			position: absolute;
			right: 0;
			bottom: -1px;
			left: 0;
			height: 2px;
			background-color: var(--c-primary);
		}
	}
}

.tab-content { padding: 1.5rem 0; }
</style>
