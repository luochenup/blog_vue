<script setup lang="ts">
defineProps<{
	excerpt: string
}>()
</script>

<template>
<div class="md-excerpt">
	<span class="excerpt-label">摘要</span>
	<p>{{ excerpt }}</p>
</div>
</template>

<style lang="scss" scoped>
.md-excerpt {
	display: grid;
	grid-template-columns: 2rem minmax(0, 1fr);
	gap: 1rem;
	margin: 1.75rem 0 2rem;
	padding-bottom: 1.5rem;
	border-bottom: 1px solid var(--c-border-light);
	font-size: 0.875rem;
	line-height: 1.9;
	color: var(--c-text-2);
}

.excerpt-label {
	padding-top: 0.25rem;
	font-size: 0.6875rem;
	letter-spacing: 0.08em;
	color: var(--c-primary);
}

@media (max-width: 480px) {
	.md-excerpt { gap: 0.75rem; }
}
</style>
