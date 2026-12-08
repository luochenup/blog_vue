<script setup lang="ts">
const isVisible = ref(false)
let dismissTimer: ReturnType<typeof setTimeout> | undefined

function dismiss() {
	isVisible.value = false
	clearTimeout(dismissTimer)
}

function handleKeydown(event: KeyboardEvent) {
	const key = event.key.toLowerCase()
	const hasDevtoolsModifiers = (event.ctrlKey && event.shiftKey) || (event.metaKey && event.altKey)
	const isDevtoolsShortcut = key === 'f12' || (hasDevtoolsModifiers && ['i', 'j', 'c'].includes(key))
	if (!isDevtoolsShortcut)
		return

	event.preventDefault()
	event.stopImmediatePropagation()
	if (event.repeat)
		return

	isVisible.value = true
	clearTimeout(dismissTimer)
	dismissTimer = setTimeout(dismiss, 4500)
}

onMounted(() => {
	window.addEventListener('keydown', handleKeydown, true)
})

onBeforeUnmount(() => {
	window.removeEventListener('keydown', handleKeydown, true)
	clearTimeout(dismissTimer)
})
</script>

<template>
<div class="devtools-notice-region" role="status" aria-live="polite" aria-atomic="true">
	<Transition name="notice">
		<div v-if="isVisible" class="devtools-notice">
			<Icon name="ph:coffee" aria-hidden="true" />
			<div>
				<strong>好奇心收到啦</strong>
				<p>F12 后厨暂不开放，先尝尝博客这道菜吧～</p>
			</div>
			<button type="button" aria-label="关闭提示" @click="dismiss">
				<Icon name="ph:x" aria-hidden="true" />
			</button>
		</div>
	</Transition>
</div>
</template>

<style lang="scss" scoped>
.devtools-notice-region {
	position: fixed;
	right: 1rem;
	bottom: max(1.5rem, env(safe-area-inset-bottom));
	left: 1rem;
	pointer-events: none;
	z-index: 1000;
}

.devtools-notice {
	display: flex;
	align-items: center;
	gap: 0.75rem;
	width: fit-content;
	max-width: 100%;
	margin: 0 auto;
	padding: 1rem;
	border: 1px solid var(--c-border-light);
	border-radius: 6px;
	box-shadow: 0 4px 24px var(--c-bg-soft);
	background: var(--c-bg);
	font-size: 0.8125rem;
	line-height: 1.7;
	color: var(--c-text-1);
	pointer-events: auto;

	> .iconify { color: var(--c-primary); }

	strong { font-weight: 500; }

	p { color: var(--c-text-2); }

	button {
		display: grid;
		flex-shrink: 0;
		place-items: center;
		width: 2rem;
		height: 2rem;
		border-radius: 2px;

		&:hover {
			background: var(--c-primary-soft);
			color: var(--c-primary);
		}

		&:focus-visible {
			outline: 2px solid var(--c-primary);
			outline-offset: 2px;
		}
	}
}

.notice-enter-active,
.notice-leave-active {
	transition: opacity 180ms ease, transform 180ms ease;
}

.notice-enter-from,
.notice-leave-to {
	opacity: 0;
	transform: translateY(6px);
}

@media (prefers-reduced-motion: reduce) {
	.notice-enter-active,
	.notice-leave-active { transition: none; }
}
</style>
