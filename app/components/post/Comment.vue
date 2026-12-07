<script setup lang="ts">
const { load, envId } = useTwikoo()
const route = useRoute()
const instanceId = `twikoo-${useId().replace(/[^\w-]/g, '-')}`
const generation = ref(0)
const containerId = computed(() => `${instanceId}-${generation.value}`)
const container = ref<HTMLElement>()
const failed = ref(false)
const initializing = ref(false)
let observer: IntersectionObserver | undefined
let mounted = false

async function initComments() {
	const element = container.value
	if (!mounted || !element || initializing.value)
		return
	const request = generation.value
	const commentPath = route.path
	failed.value = false
	initializing.value = true
	try {
		const twikoo = await load()
		if (!mounted || request !== generation.value || !element.isConnected)
			return
		// Hydration may retain the server id across async content boundaries.
		await twikoo.init({ envId, el: `#${element.id}`, path: commentPath })
	}
	catch {
		if (mounted && request === generation.value && element.isConnected)
			failed.value = true
	}
	finally {
		if (request === generation.value)
			initializing.value = false
	}
}

function observeComments() {
	observer?.disconnect()
	const request = generation.value
	if (!('IntersectionObserver' in window)) {
		void initComments()
		return
	}
	observer = new IntersectionObserver(([entry]) => {
		if (!mounted || request !== generation.value || !entry?.isIntersecting)
			return
		observer?.disconnect()
		void initComments()
	}, { rootMargin: '200px' })
	if (container.value)
		observer.observe(container.value)
}

onMounted(() => {
	mounted = true
	observeComments()
})

watch(() => route.path, async () => {
	if (!mounted)
		return
	observer?.disconnect()
	generation.value++
	failed.value = false
	initializing.value = false
	await nextTick()
	if (mounted)
		observeComments()
})

onBeforeUnmount(() => {
	mounted = false
	generation.value++
	observer?.disconnect()
})
</script>

<template>
<section id="post-comments" class="z-comment">
	<!-- Twikoo 加载后自带 #twikoo；命名锚点兼容加载前的旧链接。 -->
	<a name="twikoo" aria-hidden="true" />
	<h3 class="text-creative">
		评论区
	</h3>
	<div :id="containerId" :key="containerId" ref="container" class="twikoo-container" aria-live="polite">
		<p>评论加载中...</p>
	</div>
	<button v-if="failed" type="button" @click="initComments">
		评论暂时没赶上，点我再试试
	</button>
</section>
</template>

<style lang="scss" scoped>
.z-comment {
	margin: 2.75rem 0 1rem;
	padding-top: 1rem;
	border-top: 1px solid var(--c-text-1);

	> h3 {
		font-family: var(--font-serif);
		font-size: 1.375rem;
		font-weight: 500;
		line-height: 1.5;
	}

	> button {
		min-height: 44px;
		padding: 0.5rem 0;
		border-bottom: 1px solid var(--c-primary);
		font-size: 0.75rem;
		color: var(--c-primary);
	}

	> button:focus-visible {
		outline: 2px solid var(--c-primary);
		outline-offset: 4px;
	}
}

:deep(.twikoo-container) {
	margin: 1.5rem 0;
	font-size: 0.8125rem;
	line-height: 1.8;

	.tk-admin-container {
		position: fixed;
		z-index: 1;
	}

	.tk-input {
		border-radius: 0;
		box-shadow: none;
		font-family: var(--font-family);
	}

	.tk-meta-input, .tk-submit, .tk-preview-container {
		border-radius: 0;
		box-shadow: none;
	}

	.tk-time { color: var(--c-text-3); }

	.tk-main {
		min-width: 0;
		margin-top: -0.1rem;
	}

	.tk-content {
		overflow-wrap: anywhere;
		margin-top: 0.1rem;

		img {
			max-width: 100%;
			border-radius: 0;
		}
	}

	.tk-comments-title, .tk-nick > strong {
		font-family: var(--font-family);
		font-weight: 500;
	}

	pre {
		border-radius: 0;
		font-size: 0.8125rem;
	}

	p { margin: 0.2em 0; }

	menu, ol, ul {
		margin: 0.5em 0;
		padding: 0 0 0 1.5em;
		list-style: revert;

		> li {
			margin: 0.2em 0;

			&::marker {
				font-size: 0.8em;
				color: var(--c-primary);
			}
		}
	}

	blockquote {
		margin: 0.75em 0;
		padding: 0.2em 0.75em;
		border-left: 2px solid var(--c-border-light);
		font-size: 0.8125rem;

		> .z-codeblock { margin: 0 -0.75rem; }
	}

	.tk-owo-emotion {
		width: auto;
		height: 1.4em;
		vertical-align: text-bottom;
	}

	.tk-extras, .tk-footer {
		font-size: 0.6875rem;
		color: var(--c-text-3);
	}

	.tk-expand {
		border-top: 1px solid var(--c-border-light);
		border-radius: 0;
		transition: color 0.15s;

		&:hover { color: var(--c-primary); }
	}
}
</style>
