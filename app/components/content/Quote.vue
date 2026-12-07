<script setup lang="ts">
const props = defineProps<{
	icon?: string
}>()

const icon = computed(() => props.icon || 'ph:chat-centered-text-duotone')
</script>

<template>
<div class="quote title-like">
	<div class="icon-line">
		<slot name="icon">
			<Icon :name="icon" />
		</slot>
	</div>
	<slot />
</div>
</template>

<style lang="scss" scoped>
.quote {
	margin: 2rem 0;
	padding: 1rem 0 1rem 1.25rem;
	border-left: 2px solid var(--c-primary);
	font-family: var(--font-serif);
	font-size: 1.125rem;
	line-height: 1.9;
	color: var(--c-text-1);
	:deep(p) { margin: 0; }
}

.icon-line {
	margin-bottom: 0.75rem;
	font-size: 1rem;
	color: var(--c-text-3);
}
</style>
