<template>
<div class="card-list">
	<slot />
</div>
</template>

<style lang="scss" scoped>
:deep() {
	:where(ol, ul):not([class]) {
		margin: 0;
		padding-left: 0;
		list-style: none;

		>li {
			margin: 0;
		}
	}

	>ol, >ul {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(240px, 100%), 1fr));
		gap: 0.5em;

		>li {
			padding: 0.5em 0.8em;
			border-top: 1px solid var(--c-border-light);
			background-color: transparent;
		}
	}
}
</style>
