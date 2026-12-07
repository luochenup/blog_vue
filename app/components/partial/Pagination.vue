<script setup lang="ts">
const props = defineProps<{
	totalPages: number
}>()

const page = defineModel<number>({ required: true })
const pageArr = computed(() => genPageArr(page.value, props.totalPages))
</script>

<template>
<nav class="pagination" :aria-label="`文章分页，第${page}页，共${totalPages}页`">
	<button type="button" class="pagination-arrow" :disabled="page <= 1" aria-label="上一页" @click="page--">
		<Icon name="ph:arrow-left" aria-hidden="true" />
	</button>
	<div class="pagination-pages">
		<template v-for="i in pageArr" :key="i">
			<button
				v-if="Number.isFinite(i)"
				type="button"
				class="pagination-button"
				:class="{ active: i === page }"
				:aria-label="`第${i}页`"
				:aria-current="i === page ? 'page' : undefined"
				@click="page = i"
				v-text="i"
			/>
			<span v-else class="pagination-ellipsis" aria-hidden="true">…</span>
		</template>
	</div>
	<button type="button" class="pagination-arrow" :disabled="page >= totalPages" aria-label="下一页" @click="page++">
		<Icon name="ph:arrow-right" aria-hidden="true" />
	</button>
</nav>
</template>

<style lang="scss" scoped>
.pagination {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 0.5rem;
	padding-top: 1.25rem;
	font-family: var(--font-monospace);
	font-size: 0.75rem;

	button {
		min-width: 36px;
		min-height: 40px;
		transition: color 0.15s;

		&:hover:not(:disabled) { color: var(--c-primary); }

		&:focus-visible {
			outline: 2px solid var(--c-primary);
			outline-offset: 3px;
		}

		&:disabled {
			opacity: 0.35;
			cursor: not-allowed;
		}
	}
}

.pagination-pages {
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 0.25rem;
	min-width: 0;
}

.pagination-button {
	border-bottom: 1px solid transparent;
	color: var(--c-text-2);

	&.active {
		border-color: var(--c-primary);
		color: var(--c-primary);
	}
}

.pagination-arrow {
	display: inline-flex;
	flex-shrink: 0;
	align-items: center;
	justify-content: center;
}

.pagination-ellipsis { color: var(--c-text-3); }

@media (max-width: 480px) {
	.pagination {
		gap: 0.25rem;

		button {
			min-width: 28px;
			min-height: 44px;
		}
	}

	.pagination-pages { gap: 0; }
}
</style>
