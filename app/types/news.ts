export interface NewsItem {
	id: string
	title: string
	description: string
	url: string
	image?: string
	publishedAt: string
	source: string
	category?: string
}

export interface NewsResponse {
	success: boolean
	data: NewsItem[]
	message?: string
	total: number
}
