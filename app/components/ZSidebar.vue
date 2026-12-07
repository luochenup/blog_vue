<script setup lang="ts">
const appConfig = useAppConfig()
const layoutStore = useLayoutStore()
const searchStore = useSearchStore()

const { word } = storeToRefs(searchStore)
const keycut = ref('Ctrl+K')
onMounted(() => {
	keycut.value = navigator.userAgent.includes('Mac OS') ? '⌘K' : 'Ctrl+K'
})
</script>

<template>
<Transition>
	<!-- FIXME: 评估是否能公用 bgmask 减少冗余 -->
	<div v-if="layoutStore.isOpen('sidebar')" id="z-sidebar-bgmask" @click="layoutStore.toggle('sidebar')" />
</Transition>
<!-- 此处不能使用 Transition，因为半宽屏状态始终显示 -->
<aside id="z-sidebar" :class="{ show: layoutStore.isOpen('sidebar') }">
	<ZhiluHeader class="sidebar-header" to="/" />

	<nav class="sidebar-nav scrollcheck-y">
		<button type="button" class="search-btn sidebar-nav-item" @click="layoutStore.toggle('search')">
			<Icon name="ph:magnifying-glass-bold" />
			<span class="nav-text">{{ word || '搜索' }}</span>
			<span class="keycut widescreen-only">{{ keycut }}</span>
		</button>

		<template v-for="(group, groupIndex) in appConfig.nav" :key="groupIndex">
			<h3 v-if="group.title">
				{{ group.title }}
			</h3>

			<menu>
				<li v-for="(item, itemIndex) in group.items" :key="itemIndex">
					<ZRawLink :to="item.url" class="sidebar-nav-item" @click="layoutStore.toggle('sidebar')">
						<Icon :name="item.icon" />
						<span class="nav-text">{{ item.text }}</span>
						<Icon v-if="isExtLink(item.url)" class="external-tip" name="ph:arrow-up-right" />
					</ZRawLink>
				</li>
			</menu>
		</template>
	</nav>

	<footer class="sidebar-footer">
		<ThemeToggle />
		<ZIconNavList :list="appConfig.footer.iconNav" />
	</footer>
</aside>
</template>

<style lang="scss" scoped>
#z-sidebar {
	display: flex;
	flex-direction: column;
	border-right: 1px solid var(--c-border);
	color: var(--c-text-2);

	@media (max-width: $breakpoint-mobile) {
		position: fixed;
		left: 0;
		width: 300px;
		max-width: 100%;
		background-color: var(--c-bg-1);
		transform: translateX(-100%);
		transition: transform 0.2s;
		z-index: 100;

		&.show { transform: none; }
	}
}

#z-sidebar-bgmask {
	position: fixed;
	inset: 0;
	background-color: #0005;
	transition: opacity 0.2s;
	z-index: 100;

	&.v-enter-from, &.v-leave-to { opacity: 0; }

	@media (min-width: $breakpoint-mobile) { display: none; }
}

.sidebar-nav {
	flex-grow: 1;
	padding: 0 1.5rem;
	font-size: 0.8125rem;

	h3 {
		margin: 1.75rem 0 0.75rem;
		font: inherit;
		font-size: 0.625rem;
		letter-spacing: 0.1em;
		color: var(--c-text-3);
	}

	li { border-bottom: 1px solid var(--c-border); }
}

.sidebar-nav-item {
	display: flex;
	align-items: center;
	gap: 0.75rem;
	min-height: 46px;
	padding: 0.65rem 0;
	transition: color 0.2s;

	&:hover, &.router-link-active { color: var(--c-primary); }

	&.router-link-active::after {
		content: "";
		width: 4px;
		height: 4px;
		border-radius: 50%;
		background-color: var(--c-primary);
	}

	.iconify { font-size: 1.125rem; }
	.nav-text { flex-grow: 1; }

	.external-tip {
		opacity: 0.5;
		font-size: 0.75rem;
	}
}

.search-btn {
	width: 100%;
	margin-bottom: 1.25rem;
	border-top: 1px solid var(--c-text-1);
	border-bottom: 1px solid var(--c-text-1);
	text-align: left;
	cursor: pointer;

	.nav-text {
		overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis;
	}

	.keycut {
		font-size: 0.625rem;
		color: var(--c-text-3);
	}
}

.sidebar-footer {
	display: grid;
	gap: 1rem;
	margin: 1.5rem;
	padding-top: 1rem;
	font-size: 0.75rem;
	text-align: center;
	color: var(--c-text-2);
}
</style>
