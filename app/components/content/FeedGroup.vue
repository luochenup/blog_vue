<script setup lang="ts">
import type { FeedGroup } from '~/types/feed'

defineProps<{
	label: string
	feeds: FeedGroup[]
}>()
</script>

<template>
<section class="feed-directory" :aria-label="label">
	<h2 class="feed-label">
		{{ label }}
	</h2>
	<section v-for="group in feeds" :key="group.name" class="feed-group">
		<header class="feed-group-heading">
			<h3>{{ group.name }}</h3>
			<p v-if="group.desc">
				{{ group.desc }}
			</p>
		</header>
		<ul class="feed-list" role="list">
			<li v-for="entry in group.entries" :key="entry.link">
				<FeedCard v-bind="entry" />
			</li>
		</ul>
	</section>
</section>
</template>

<style lang="scss" scoped>
.feed-directory { margin-bottom: 2rem; }

.feed-label {
	padding: 0.85rem 0;
	border-bottom: 1px solid var(--c-border-light);
	font-size: 0.75rem;
	font-weight: 500;
	letter-spacing: 0.06em;
}

.feed-group { padding: 1.5rem 0 0; }

.feed-group-heading {
	margin-bottom: 0.5rem;

	h3 {
		font-family: var(--font-serif);
		font-size: 1.125rem;
		font-weight: 500;
		letter-spacing: 0.03em;
	}

	p {
		margin-top: 0.5rem;
		font-size: 0.75rem;
		line-height: 1.8;
		color: var(--c-text-2);
	}
}

.feed-list {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	column-gap: 2rem;
	margin: 0;
	padding: 0;
	list-style: none;

	li { min-width: 0; }
}

@media (max-width: 640px) {
	.feed-list { grid-template-columns: minmax(0, 1fr); }
}
</style>
