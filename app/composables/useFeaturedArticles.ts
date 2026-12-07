import type ArticleProps from '~/types/article'

/**
 * 获取精选文章
 * @param limit 限制返回的文章数量，默认5篇
 * @param minRecommend 最小推荐值，默认1
 */
export function useFeaturedArticles(limit = 5, minRecommend = 1) {
	return useAsyncData(
		`featured-articles-${limit}-${minRecommend}`,
		() => queryCollection('content')
			.where('stem', 'LIKE', 'posts/%')
			.where('recommend', '>=', minRecommend)
			.select('categories', 'date', 'description', 'image', 'path', 'readingTime', 'recommend', 'title', 'type', 'updated')
			.all()
			.then(articles => {
				// 客户端排序：按推荐值降序，然后按日期降序
				const sorted = articles.sort((a, b) => {
					const recommendDiff = (b.recommend || 0) - (a.recommend || 0)
					if (recommendDiff !== 0) return recommendDiff
					return new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime()
				})
				return sorted.slice(0, limit)
			}),
		{ default: () => [] as ArticleProps[] }
	)
}

/**
 * 获取热门文章（基于推荐值）
 * @param limit 限制返回的文章数量，默认3篇
 */
export function usePopularArticles(limit = 3) {
	return useFeaturedArticles(limit, 1)
}

/**
 * 获取最新精选文章
 * @param limit 限制返回的文章数量，默认3篇
 */
export function useLatestFeaturedArticles(limit = 3) {
	return useAsyncData(
		`latest-featured-${limit}`,
		() => queryCollection('content')
			.where('stem', 'LIKE', 'posts/%')
			.where('recommend', '>', 0)
			.select('categories', 'date', 'description', 'image', 'path', 'readingTime', 'recommend', 'title', 'type', 'updated')
			.all()
			.then(articles => {
				// 客户端排序：按日期降序
				const sorted = articles.sort((a, b) => 
					new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime()
				)
				return sorted.slice(0, limit)
			}),
		{ default: () => [] as ArticleProps[] }
	)
}

/**
 * 获取分类精选文章
 * @param category 分类名称
 * @param limit 限制返回的文章数量，默认3篇
 */
export function useCategoryFeaturedArticles(category: string, limit = 3) {
	return useAsyncData(
		`category-featured-${category}-${limit}`,
		() => queryCollection('content')
			.where('stem', 'LIKE', 'posts/%')
			.where('recommend', '>', 0)
			.select('categories', 'date', 'description', 'image', 'path', 'readingTime', 'recommend', 'title', 'type', 'updated')
			.all()
			.then(articles => {
				// 客户端过滤和排序
				const filtered = articles.filter(article => 
					article.categories?.includes(category)
				)
				const sorted = filtered.sort((a, b) => {
					const recommendDiff = (b.recommend || 0) - (a.recommend || 0)
					if (recommendDiff !== 0) return recommendDiff
					return new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime()
				})
				return sorted.slice(0, limit)
			}),
		{ default: () => [] as ArticleProps[] }
	)
}
