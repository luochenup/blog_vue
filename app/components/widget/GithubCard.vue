<script setup lang="ts">
interface Repo {
	name: string
	description: string
	url: string
}
const route = useRoute()
const { data: post } = await useAsyncData(() => `githubcard-${route.path}`, () => queryCollection('content').path(route.path).first())
const repo = computed(() => post.value?.meta?.github as Repo | undefined)
</script>

<template>
<ZWidget title="GitHub 仓库">
	<ZRawLink v-if="repo" class="repository-link" :to="repo.url">
		<h3 class="name">
			{{ repo.name }} <Icon name="ph:arrow-up-right" aria-hidden="true" />
		</h3>
		<div class="desc">
			{{ repo.description }}
		</div>
	</ZRawLink>
</ZWidget>
</template>

<style lang="scss" scoped>
.repository-link {
	display: block;

	&:hover .name { color: var(--c-primary); }
}

.name {
	display: flex;
	align-items: baseline;
	justify-content: space-between;
	gap: 0.5rem;
	overflow-wrap: anywhere;
	margin: 0 0 0.5rem;
	font-family: var(--font-serif);
	font-size: 1rem;
	font-weight: 500;
	line-height: 1.7;

	.iconify { font-size: 0.875rem; }
}

.desc {
	overflow-wrap: anywhere;
	font-size: 0.75rem;
	line-height: 1.85;
	color: var(--c-text-2);
}
</style>
