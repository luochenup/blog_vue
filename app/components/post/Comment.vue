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
	margin: 3rem 1rem;

	> h3 {
		margin-top: 3rem;
		font-size: 1.25rem;
	}
}

:deep(.twikoo-container) {
	margin: 2em 0;

	.tk-admin-container {
		position: fixed;
		z-index: 1;
	}

	.tk-input {
		font-family: var(--font-monospace);
	}

	.tk-time {
		color: var(--c-text-3);
	}

	.tk-main {
		margin-top: -0.1rem;
	}

	.tk-content {
		margin-top: 0.1rem;

		img {
			border-radius: 0.5em;
		}
	}

	.tk-comments-title, .tk-nick > strong {
		font-family: var(--font-creative);
	}

	pre {
		border-radius: 0.5rem;
		font-size: 0.8125rem;
	}

	p {
		margin: 0.2em 0;
	}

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
		margin: 0.5em 0;
		padding: 0.2em 0.5em;
		border-left: 4px solid var(--c-border);
		border-radius: 4px;
		background-color: var(--c-bg-2);
		font-size: 0.9rem;

		> .z-codeblock {
			margin: 0 -0.8rem;
		}
	}

	.tk-owo-emotion {
		width: auto;
		height: 1.4em;
		vertical-align: text-bottom;
	}

	.tk-extras, .tk-footer {
		font-size: 0.7rem;
		color: var(--c-text-3);
	}

	.tk-replies:not(.tk-replies-expand) {
		mask-image: linear-gradient(#FFF 50%, transparent);
	}

	.tk-expand {
		border-radius: 0.5rem;
		transition: background-color 0.1s;
	}
}
</style>
