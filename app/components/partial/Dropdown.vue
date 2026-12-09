<template>
<Tooltip
	class="dropdown"
	interactive
	placement="bottom"
	:arrow="false"
	:hide-on-click="true"
	:offset="[0, 0]"
	trigger="manual"
>
	<template #default="{ show, hide, state }">
		<slot :toggle="() => state.isVisible ? hide() : show()" />
	</template>
	<template #content="{ hide }">
		<slot name="content" :hide="hide" />
	</template>
</Tooltip>
</template>

<style lang="scss" scoped>
// https://vue-tippy.netlify.app/props#appendto
// Tooltip 位于组件根部时，interactive tippy 会插入到父组件
:deep() ~ [data-tippy-root] > .tippy-box {
	padding: 0.3em;
	font-size: inherit;

	&[data-placement="top"] {
		--c-fill: var(--c-bg-1);
	}
}

:deep() ~ [data-tippy-root] .tippy-content {
	display: grid;

	button {
		padding: 0.3em 0.5em;
		border-radius: 2px;
		text-align: start;
		color: var(--c-text-1);
		transition: color 0.1s, background-color 0.2s;
		cursor: pointer;

		&:hover {
			background-color: var(--c-bg-soft);
			color: var(--c-text-1);
		}

		&.active {
			background-color: var(--c-primary-soft);
			color: var(--c-primary);
		}
	}
}

// 移动端优化
@media (max-width: 768px) {
	:deep() ~ [data-tippy-root] > .tippy-box {
		// 移动端确保下拉菜单有足够的宽度
		min-width: 200px;

		// 移动端增加内边距，便于触摸
		padding: 0.5em;

		// 移动端增加阴影效果
		border: 1px solid var(--c-border-light);
	}

	:deep() ~ [data-tippy-root] .tippy-content {
		button {
			min-height: 44px; // 移动端触摸友好的最小高度
			// 移动端增加按钮高度，便于触摸
			padding: 0.6em 0.8em;

			// 移动端增加字体大小
			font-size: 1.1em;
		}
	}
}
</style>
