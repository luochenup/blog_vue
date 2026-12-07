<script setup lang="ts">
const { data: featuredArticles } = await useFeaturedArticles(5, 1)
const articles = computed(() => featuredArticles.value || [])
const currentIndex = ref(0)
const currentArticle = computed(() => articles.value[currentIndex.value])
const isAutoPlay = ref(false)
const isHovered = ref(false)
const carouselRoot = useTemplateRef<HTMLElement>('carousel-root')
let autoPlayInterval: ReturnType<typeof setInterval> | undefined

function changeSlide(direction: number) {
	if (!articles.value.length)
		return
	currentIndex.value = (currentIndex.value + direction + articles.value.length) % articles.value.length
}

watch(() => articles.value.length, (length) => {
	if (currentIndex.value >= length)
		currentIndex.value = 0
})

onMounted(() => {
	autoPlayInterval = setInterval(() => {
		if (isAutoPlay.value && !isHovered.value && document.visibilityState === 'visible'
			&& !carouselRoot.value?.contains(document.activeElement)) {
			changeSlide(1)
		}
	}, 6000)
})
onUnmounted(() => clearInterval(autoPlayInterval))
</script>

<template>
<section
	ref="carousel-root"
	class="featured-carousel"
	aria-label="精选文章"
	@mouseenter="isHovered = true"
	@mouseleave="isHovered = false"
>
	<header class="featured-header">
		<h2>精选文章</h2>
		<div v-if="articles.length > 1" class="carousel-controls">
			<button type="button" :aria-label="isAutoPlay ? '暂停自动切换' : '开启自动切换'" :aria-pressed="isAutoPlay" @click="isAutoPlay = !isAutoPlay">
				<Icon :name="isAutoPlay ? 'ph:pause' : 'ph:play'" aria-hidden="true" />
			</button>
			<button type="button" aria-label="上一篇精选文章" @click="changeSlide(-1)">
				<Icon name="ph:arrow-left" aria-hidden="true" />
			</button>
			<span class="carousel-count" aria-hidden="true">{{ String(currentIndex + 1).padStart(2, '0') }} / {{ String(articles.length).padStart(2, '0') }}</span>
			<button type="button" aria-label="下一篇精选文章" @click="changeSlide(1)">
				<Icon name="ph:arrow-right" aria-hidden="true" />
			</button>
		</div>
	</header>
	<div :aria-live="isAutoPlay ? 'off' : 'polite'" aria-atomic="true">
		<ZRawLink v-if="currentArticle" :key="currentArticle.path" :to="currentArticle.path" class="featured-link">
			<div class="featured-content">
				<div class="featured-meta">
					<span v-if="currentArticle.categories?.[0]">{{ currentArticle.categories[0] }}</span>
					<time v-if="currentArticle.date" :datetime="getIsoDatetime(currentArticle.date)">{{ getPostDate(currentArticle.date) }}</time>
				</div>
				<h3>{{ currentArticle.title }}</h3>
				<p v-if="currentArticle.description" class="featured-description">
					{{ currentArticle.description }}
				</p>
				<span class="featured-read">阅读全文 <Icon name="ph:arrow-up-right" aria-hidden="true" /></span>
			</div>
			<NuxtImg v-if="currentArticle.image" :src="currentArticle.image" :alt="currentArticle.title" class="featured-image" width="180" height="135" loading="lazy" />
		</ZRawLink>
		<p v-else class="featured-empty">
			暂时没有精选文章。
		</p>
	</div>
</section>
</template>

<style lang="scss" scoped>
.featured-carousel {
	margin: 1.5rem 0 2rem;
	border-top: 1px solid var(--c-text-1);
	border-bottom: 1px solid var(--c-border-light);
	color: var(--c-text-1);
}

.featured-header {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 1rem;
	padding: 0.65rem 0;

	h2 {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font-size: 0.75rem;
		font-weight: 500;
		letter-spacing: 0.08em;
	}

	h2::before {
		content: "";
		width: 1rem;
		height: 2px;
		background: var(--c-primary);
	}
}

.carousel-controls {
	display: flex;
	align-items: center;
	gap: 0.25rem;
	color: var(--c-text-2);

	button {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 2rem;
		height: 2rem;
		border-radius: 2px;

		&:hover { color: var(--c-primary); }
	}

	.iconify { font-size: 0.875rem; }
}

.carousel-count {
	font-family: var(--font-monospace);
	font-size: 0.625rem;
}

.featured-link {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 2rem;
	min-height: 11rem;
	padding: 0.75rem 0 1.5rem;

	&:hover h3 { color: var(--c-primary); }
}

.featured-content {
	flex: 1;
	min-width: 0;

	h3 {
		overflow-wrap: anywhere;
		margin: 0.6rem 0;
		font-family: var(--font-serif);
		font-size: 1.375rem;
		font-weight: 500;
		line-height: 1.7;
		color: var(--c-text);
	}
}

.featured-meta {
	display: flex;
	flex-wrap: wrap;
	gap: 0.5rem 1rem;
	font-size: 0.625rem;
	color: var(--c-text-2);

	time { font-family: var(--font-monospace); }
}

.featured-description {
	display: -webkit-box;
	overflow: hidden;
	font-size: 0.8125rem;
	-webkit-line-clamp: 2;
	line-height: 1.9;
	color: var(--c-text-2);
	-webkit-box-orient: vertical;
}

.featured-read {
	display: inline-flex;
	align-items: center;
	gap: 0.375rem;
	margin-top: 0.9rem;
	font-size: 0.6875rem;
	color: var(--c-text-2);
}

.featured-image {
	flex-shrink: 0;
	width: 30%;
	height: auto;
	max-width: 180px;
	aspect-ratio: 4 / 3;
	background: var(--c-bg-2);
	object-fit: cover;
}

.featured-empty {
	padding: 2rem 0;
	font-size: 0.8125rem;
	color: var(--c-text-2);
}

:where(a, button):focus-visible {
	outline: 2px solid var(--c-primary);
	outline-offset: 4px;
}

@media (max-width: 640px) {
	.featured-carousel { margin: 1.25rem 0 1.75rem; }
	.featured-link { gap: 1rem; }
	.featured-content h3 { font-size: 1.125rem; }
	.featured-image { width: 25%; }
	.featured-description { font-size: 0.75rem; }
}
</style>
