<script setup lang="ts">
const route = useRoute()
const layoutStore = useLayoutStore()

const { widgets } = useWidgets(() => layoutStore.asideWidgets)
</script>

<template>
<Transition>
	<div v-if="layoutStore.isOpen('aside')" id="z-aside-bgmask" @click="layoutStore.toggle('aside')" />
</Transition>
<!-- 此处不能使用 Transition，因为宽屏状态始终显示 -->
<!-- 如果为空数组则隐藏 -->
<Transition>
	<aside v-if="layoutStore.asideWidgets?.length" id="z-aside" :class="{ show: layoutStore.isOpen('aside') }">
		<!-- 异步小部件按页面隔离，避免路由切换时离场目录继续挂载。 -->
		<component :is="widget.comp" v-for="widget in widgets" :key="`${route.path}:${widget.name}`" />
	</aside>
</Transition>
</template>

<style lang="scss" scoped>
#z-aside {
	overflow: auto;
	padding: 2.5rem 1rem 1rem 1.5rem;
	border-left: 1px solid var(--c-border);

	@media (max-width: $breakpoint-widescreen) {
		position: fixed;
		top: 0;
		right: 0;
		width: 320px;
		height: 100dvh;
		max-width: 100%;
		padding: 1.5rem;
		background-color: var(--c-bg-1);
		transform: translateX(100%);
		transition: transform 0.2s;
		z-index: 100;

		&.show { transform: none; }
	}
}

#z-aside-bgmask {
	position: fixed;
	inset: 0;
	background-color: #0005;
	transition: opacity 0.2s;
	z-index: 100;

	@media (min-width: $breakpoint-widescreen) { display: none; }
}

.v-enter-from, .v-leave-to { opacity: 0; }
.v-enter-active, .v-leave-active { transition: opacity 0.2s; }
</style>
