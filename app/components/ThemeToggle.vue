<script setup lang="ts">
const appConfig = useAppConfig()
const colorMode = useColorMode()
</script>

<template>
<div class="theme-toggle">
	<button
		v-for="(themeData, themeName) in appConfig.themes"
		:key="themeName"
		v-tip="themeData.tip"
		:aria-label="themeData.tip"
		:aria-pressed="colorMode.preference === themeName"
		:class="{ active: colorMode.preference === themeName }"
		@click="colorMode.preference = themeName"
	>
		<Icon :name="themeData.icon" />
	</button>
</div>
</template>

<style lang="scss" scoped>
.theme-toggle {
	display: flex;
	justify-content: center;
	width: fit-content;
	margin: 0 auto;
	border-top: 1px solid var(--c-border);
	border-bottom: 1px solid var(--c-border);

	> button {
		min-width: 44px;
		min-height: 36px;
		padding: 0.4rem 0.75rem;
		color: var(--c-text-3);
		transition: color 0.2s;

		&:hover { color: var(--c-text-1); }

		&.active {
			color: var(--c-primary);
			cursor: auto;
		}
	}
}
</style>
