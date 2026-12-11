<script setup lang="ts">
const props = defineProps<{ src: string, alt?: string }>()
const isIllustration = computed(() => props.src.startsWith('/img/covers/'))
</script>

<template>
<img v-if="isIllustration" class="cover-illustration" :src="src" :alt="alt || ''" width="480" height="300" decoding="async">
<NuxtImg v-else :src="src" :alt="alt || ''" />
</template>

<style lang="scss" scoped>
.cover-illustration {
	border: 1px solid var(--c-border);
	background: var(--c-bg-2);
}

.dark .cover-illustration {
	border-color: #DDD8CB;
	filter: invert(1) hue-rotate(180deg);
}
</style>
