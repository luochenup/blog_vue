<script setup lang="ts">
defineProps<{
	title?: string
	card?: boolean
	contentClass?: string
}>()
</script>

<template>
<section class="widget">
	<header v-if="title || $slots.title" class="widget-title">
		<slot name="title">
			<h2>{{ title }}</h2>
		</slot>
	</header>

	<div :class="[contentClass, { 'widget-card': card }]">
		<slot />
	</div>
</section>
</template>

<style lang="scss" scoped>
.widget {
	min-width: 0;
	padding-top: 1rem;
	border-top: 1px solid var(--c-border-light);
	font-size: 0.8125rem;
	line-height: 1.8;
	color: var(--c-text-1);

	& + .widget {
		margin-top: 2rem;
	}

	> .widget-title {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		margin: 0 0 1rem;
		font-size: 0.75rem;
		font-weight: 500;
		letter-spacing: 0.08em;
		color: var(--c-text-2);

		h2 {
			margin: 0;
			font: inherit;
		}

		:deep(a:hover) {
			color: var(--c-primary);
		}
	}

	> .widget-card {
		padding: 0;

		:deep(p + p) {
			margin-top: 0.75em;
		}
	}

	:deep(:where(a, button):focus-visible) {
		outline: 2px solid var(--c-primary);
		outline-offset: 4px;
	}
}
</style>
