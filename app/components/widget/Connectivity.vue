<script setup lang="ts">
import type { CSSProperties } from 'vue'

const appConfig = useAppConfig()
const siteDomain = new URL(appConfig.url).hostname

const contentStyle = computed<CSSProperties>(() => ({
	'--seasonal-bg': appConfig.seasonal.widgetBackground
		? `url(${appConfig.seasonal.widgetBackground})`
		: undefined,
}))
</script>

<template>
<ZWidget
	card
	title="关于本站"
	content-class="seasonal"
	:style="contentStyle"
>
	<p>本站域名：<a :href="appConfig.url">{{ siteDomain }}</a></p>
	<p>使用 Nuxt Content 构建，托管于 Vercel。</p>
</ZWidget>
</template>

<style lang="scss" scoped>
:deep(.seasonal) {
	font-size: 0.75rem;
	line-height: 1.9;
	color: var(--c-text-2);
}
</style>
