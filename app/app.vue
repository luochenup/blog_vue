<template>
<NuxtLoadingIndicator />
<SkipToContent />
<ZSidebar />
<div id="content">
	<main id="main-content">
		<NuxtPage :transition="{ name: 'page', mode: 'out-in' }" />
		<ZFooter />
	</main>
	<ZAside />
</div>
<ZPanel />
<ZPopover />
<AssistantWidget />
<DevtoolsNotice />
</template>

<!-- eslint-disable-next-line vue/enforce-style-attribute -->
<style lang="scss">
// Nuxt 根元素 id
#z-root {
	display: flex;
	justify-content: center;
	gap: 1rem;
	min-width: 0;

	// 确保根元素有足够的高度
	min-height: 100vh;
}

// 合并处理 #z-sidebar, #z-aside
#z-sidebar, #z-aside {
	flex-shrink: 0;
	position: sticky;
	top: 0;
	width: 280px;
	height: 100vh;
	height: 100dvh;
	scrollbar-width: thin;

	@media (max-width: $breakpoint-widescreen) {
		flex-shrink: 0.2;
	}
}

#content {
	display: flex;
	gap: 1rem;

	// 若设置的是 max-width，则内部 main 宽度为 fit-content，可能无法撑满
	// 此时即使设置 flex-grow，也会影响 #sidebar 无法正确 shrink
	width: $breakpoint-widescreen;
	min-width: 0; // 解决父级 flexbox 设置 justify-content: center 时溢出左侧消失的问题
	// 确保内容区域有足够的高度
	min-height: 100vh;

	// 此处不建议给内容设置 padding
	> main {
		// 使用flexbox布局确保footer在底部
		display: flex;
		flex-direction: column;
		flex-grow: 1; // 使较小宽度的内容占满
		// 确保main元素有正确的宽度，与footer完美适配
		width: 100%;

		// overflow: hidden; // 会使一部分元素吸顶失效

		// 使内容正确计算宽度而不横向溢出
		// 也可设置 width: 0 或者 contain: inline-size（兼容性不佳）
		min-width: 0;

		// 确保main元素有足够的高度
		min-height: 100vh;
		max-width: 100%;

		// 添加内边距，与footer保持一致
		padding: 0 1rem;
	}
}
</style>
