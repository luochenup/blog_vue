<script setup lang="ts">
defineProps<{
	label: string
	title: string
	description?: string
}>()

const appConfig = useAppConfig()
</script>

<template>
<header class="editorial-header">
	<div class="editorial-kicker">
		<p>{{ appConfig.author.name }} <span aria-hidden="true">/</span> {{ label }}</p>
		<div v-if="$slots.kicker">
			<slot name="kicker" />
		</div>
	</div>
	<div class="editorial-masthead">
		<div class="editorial-heading">
			<h1>{{ title }}<span class="title-period">。</span></h1>
			<p v-if="description">
				{{ description }}
			</p>
		</div>
		<div v-if="$slots.meta" class="editorial-meta">
			<slot name="meta" />
		</div>
	</div>
</header>
</template>

<style lang="scss" scoped>
.editorial-header {
	border-top: 2px solid var(--c-text-1);
	border-bottom: 1px solid var(--c-text-1);
}

.editorial-kicker {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 1rem;
	padding-top: 0.85rem;
	font-size: 0.6875rem;
	letter-spacing: 0.08em;
	color: var(--c-text-2);

	p { margin: 0; }

	p span {
		margin: 0 0.6rem;
		color: var(--c-text-3);
	}
}

.editorial-masthead {
	display: flex;
	align-items: flex-end;
	justify-content: space-between;
	gap: 1.5rem;
	padding: 2rem 0 1.8rem;
}

.editorial-heading {
	min-width: 0;

	h1 {
		margin: 0;
		font-family: var(--font-serif);
		font-size: clamp(2.25rem, 4vw, 3rem);
		font-weight: 600;
		letter-spacing: 0.05em;
		line-height: 1.3;
		color: var(--c-text);
	}

	p {
		margin: 1rem 0 0;
		font-size: 0.8125rem;
		letter-spacing: 0.04em;
		line-height: 1.8;
		color: var(--c-text-2);
	}
}

.title-period { color: var(--c-primary); }

.editorial-meta {
	flex-shrink: 0;
	padding-bottom: 0.15rem;
	font-size: 0.6875rem;
	line-height: 1.8;
	text-align: right;
	color: var(--c-text-2);
}

@media (max-width: 640px) {
	.editorial-masthead {
		flex-wrap: wrap;
		gap: 1rem;
		padding: 1.65rem 0 1.5rem;
	}

	.editorial-meta { text-align: left; }
}
</style>
