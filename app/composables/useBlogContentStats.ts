interface BlogContentStats {
	totalWords: number
	annual: Record<number, { posts: number, words: number }>
}

function getWordCount(readingTime: unknown): number {
	if (!readingTime || typeof readingTime !== 'object' || !('words' in readingTime))
		return 0

	const words = readingTime.words
	return typeof words === 'number' && Number.isFinite(words) && words > 0 ? words : 0
}

export function useBlogContentStats() {
	return useAsyncData('blog-content-stats', async (): Promise<BlogContentStats> => {
		const [posts, essays, moments] = await Promise.all([
			queryCollection('content').select('date', 'readingTime').all(),
			queryCollection('essay').select('date', 'readingTime').all(),
			queryCollection('novel').select('date', 'meta').all(),
		])
		const items = [
			...posts,
			...essays,
			...moments.map(item => ({ date: item.date, readingTime: item.meta?.readingTime })),
		]
		const stats: BlogContentStats = { totalWords: 0, annual: {} }

		for (const item of items) {
			const words = getWordCount(item.readingTime)
			stats.totalWords += words
			const year = item.date ? new Date(item.date).getFullYear() : Number.NaN
			if (!Number.isFinite(year))
				continue

			stats.annual[year] ??= { posts: 0, words: 0 }
			stats.annual[year].posts++
			stats.annual[year].words += words
		}

		return stats
	}, {
		server: false,
		lazy: true,
		deep: false,
		dedupe: 'defer',
		getCachedData: (key, nuxtApp, context) => {
			if (context.cause === 'refresh:manual' || context.cause === 'refresh:hook')
				return undefined

			// 侧栏会随页面卸载，继续复用当前应用已完成的统计。
			return nuxtApp.payload.data[key] ?? nuxtApp.static.data[key]
		},
	})
}
