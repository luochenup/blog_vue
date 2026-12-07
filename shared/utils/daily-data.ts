import type { DailyDataResponse } from '../types/daily-data.ts'

interface DatedContent {
	date: string
	updatedAt?: string
}

/** A fallback snapshot must never replace a more recent edition or forecast. */
export function shouldReplaceDailyData<T extends DatedContent>(current: DailyDataResponse<T> | null, incoming: DailyDataResponse<T>) {
	if (!current)
		return true
	if (incoming.data.date !== current.data.date)
		return incoming.data.date > current.data.date

	const publishedAt = (data: T) => Date.parse(data.updatedAt ?? '') || 0
	if (publishedAt(incoming.data) !== publishedAt(current.data))
		return publishedAt(incoming.data) > publishedAt(current.data)
	return Date.parse(incoming.fetchedAt) >= Date.parse(current.fetchedAt)
}
