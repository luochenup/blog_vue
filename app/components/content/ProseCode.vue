<script setup lang="ts">
const props = defineProps<{
	language?: string
	code: string
}>()

const shikiStore = useShikiStore()
const rawHtml = ref(escapeHtml(props.code))

onMounted(async () => {
	if (!props.language)
		return
	rawHtml.value = await shikiStore.highlight(
		props.code,
		props.language,
		['ignoreColorizedBrackets'],
	)
})
</script>

<template>
<code v-if="language" class="shiki" v-html="rawHtml" />
<code v-else><slot /></code>
</template>

<style lang="scss" scoped>
code {
	padding: 0.12em 0.35em;
	border: 1px solid var(--c-border-light);
	border-radius: 2px;
	box-decoration-break: clone;
	background-color: var(--c-bg-1);
	font-size: 0.85em;
	white-space: break-spaces;
}
</style>
