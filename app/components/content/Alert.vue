<script setup lang="ts">
const props = withDefaults(defineProps<{
	type?: keyof typeof typeMap
	icon?: string
	color?: string
	title?: string
	text?: string
}>(), {
	type: 'tip',
})

const typeMap = {
	tip: {
		icon: 'ph:notepad-bold',
		color: '#3A7',
		title: '提醒',
	},
	info: {
		icon: 'ph:info-bold',
		color: 'var(--c-primary)',
		title: '信息',
	},
	question: {
		icon: 'ph:question-bold',
		color: 'var(--c-primary)',
		title: '问题',
	},
	warning: {
		icon: 'ph:warning-bold',
		color: '#F80',
		title: '警告',
	},
	error: {
		icon: 'ph:x-circle-bold',
		color: '#F33',
		title: '错误',
	},
}

const icon = computed(() => props.icon || typeMap[props.type].icon)
const color = computed(() => props.color || typeMap[props.type].color)
const title = computed(() => props.title || typeMap[props.type].title)
</script>

<template>
<div class="alert card" :style="{ '--alert-color': color }">
	<div class="alert-title">
		<Icon :name="icon" />
		<slot name="title">
			{{ title }}
		</slot>
	</div>
	<slot><p>{{ text }}</p></slot>
</div>
</template>

<style lang="scss" scoped>
.alert {
	margin: 1em 0;
	padding: 0.5rem 1rem;
	border: 0;
	border-left: 2px solid var(--alert-color);
	border-radius: 0;
	background-color: var(--c-bg-2);
	font-size: 0.9em;

	.alert-title {
		display: flex;
		align-items: center;
		gap: 0.5em;
		margin: 0.5em 0;
		font-weight: bold;
		color: var(--alert-color);

		:deep(p) {
			margin: 0;
		}
	}
}
</style>
