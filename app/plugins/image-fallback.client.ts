/** Share one local fallback across native images, NuxtImg and rendered Markdown. */
export default defineNuxtPlugin((nuxtApp) => {
	const baseURL = useRuntimeConfig().app.baseURL
	const fallbackURL = new URL(`${baseURL.replace(/\/?$/, '/')}img/image-not-found.svg`, window.location.origin).href
	const originals = new WeakMap<HTMLImageElement, { alt: string | null, title: string | null }>()
	let hydrated = false

	const isFallback = (img: HTMLImageElement) => img.src === fallbackURL

	function showFallback(img: HTMLImageElement) {
		// An unavailable fallback must never trigger another request to itself.
		if (isFallback(img))
			return

		if (!originals.has(img)) {
			originals.set(img, {
				alt: img.getAttribute('alt'),
				title: img.getAttribute('title'),
			})
		}

		const alt = originals.get(img)?.alt
		img.alt = alt ? `${alt}（图片暂不可用）` : '图片暂不可用'
		img.title = '原图暂不可用'
		img.dataset.imageFallback = 'true'
		// Responsive candidates otherwise take priority over the replacement src.
		img.removeAttribute('srcset')
		img.removeAttribute('sizes')
		img.src = fallbackURL
	}

	function onError(event: Event) {
		if (event.target instanceof HTMLImageElement)
			showFallback(event.target)
	}

	function onLoad(event: Event) {
		const img = event.target
		if (!(img instanceof HTMLImageElement) || isFallback(img))
			return

		// A reactive src change can recover normally without recreating the image.
		const original = originals.get(img)
		if (!original)
			return
		for (const key of ['alt', 'title'] as const) {
			if (original[key] === null)
				img.removeAttribute(key)
			else
				img.setAttribute(key, original[key])
		}
		delete img.dataset.imageFallback
		originals.delete(img)
	}

	function recoverEarlyErrors() {
		if (!hydrated)
			return

		for (const img of document.images) {
			// complete is also true for an empty src; lazy/pending images must stay intact.
			if ((img.currentSrc || img.getAttribute('src')) && img.complete && img.naturalWidth === 0)
				showFallback(img)
		}
	}

	// app:mounted can run while async page components are still hydrating.
	// Wait for Nuxt's root suspense before changing their server-rendered images.
	onNuxtReady(() => {
		hydrated = true
		document.addEventListener('error', onError, true)
		document.addEventListener('load', onLoad, true)
		recoverEarlyErrors()
	})
	nuxtApp.hook('page:finish', recoverEarlyErrors)

	if (import.meta.hot) {
		import.meta.hot.dispose(() => {
			document.removeEventListener('error', onError, true)
			document.removeEventListener('load', onLoad, true)
		})
	}
})
