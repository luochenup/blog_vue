<script setup lang="ts">
const layoutStore = useLayoutStore()
const hasAside = computed(() => layoutStore.asideWidgets?.length)

useEventListener('keydown', (event) => {
	if (event.key === 'Escape') {
		layoutStore.closeAll()
	}
})
</script>

<template>
<div id="z-panel" :class="{ 'has-active': layoutStore.isAnyOpen }">
	<button
		id="toggle-sidebar"
		:class="{ active: layoutStore.isOpen('sidebar') }"
		aria-label="切换菜单"
		@click="layoutStore.toggle('sidebar')"
	>
		<Icon name="ph:sidebar-duotone" />
	</button>
	<button
		v-if="hasAside"
		id="toggle-aside"
		:class="{ active: layoutStore.isOpen('aside') }"
		aria-label="切换侧边栏"
		@click="layoutStore.toggle('aside')"
	>
		<Icon name="ph:align-right-duotone" />
	</button>
</div>
</template>

<style lang="scss" scoped>
#z-panel {
	position: fixed;
	overflow: hidden;
	right: min(2rem, 5%);
	bottom: min(2rem, 5%);
	border: 1px solid var(--c-border-light);
	border-radius: 2px;
	background-color: var(--c-bg-1);
	font-size: 1.4rem;
	z-index: 100;

	@media (max-height: $breakpoint-phone) {
		display: flex;
	}

	@media (min-width: $breakpoint-widescreen) {
		display: none;
	}

	&.has-active {
		border-color: var(--c-primary);
	}
}

#toggle-sidebar, #toggle-search {
	display: none;

	@media (max-width: $breakpoint-mobile) {
		display: block;
	}
}

button {
	display: block;
	padding: 0.5rem;
	transition: all 0.2s;

	&:hover {
		background-color: var(--c-bg-a80);
		color: var(--c-primary);
	}

	&.active {
		background-color: var(--ld-bg-active);
		color: var(--c-primary);
	}
}

@media (max-width: $breakpoint-mobile) {
	#z-panel {
		display: flex;
		align-items: center;
		gap: 0.15rem;
		right: 1rem;
		bottom: calc(1rem + env(safe-area-inset-bottom));
		padding: 0.2rem;
		border-radius: 999px;
		box-shadow: 0 5px 18px var(--c-bg-soft);
	}

	button {
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		padding: 0;
	}
}
</style>
