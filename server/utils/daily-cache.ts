import type { DailyDataResponse } from '../../shared/types/daily-data'

interface CacheEntry<T> {
	value: T
	fetchedAt: number
}

interface CacheStore {
	getItem: (key: string) => Promise<unknown>
	setItem: (key: string, value: unknown) => Promise<unknown>
}

interface CacheOptions<T> {
	key: string
	load: () => Promise<T>
	validate: (value: unknown) => value is T
	store: () => CacheStore
	seed?: () => Promise<unknown>
	maxAge: number
	maxStale: number
	retryDelay: number
	now?: () => number
}

interface CacheRequestContext {
	/** Only pass a waitUntil implementation backed by the hosting platform. */
	waitUntil?: (promise: Promise<unknown>) => void
}

export function shanghaiDate(now = Date.now()) {
	return new Date(now + 8 * 60 * 60 * 1000).toISOString().slice(0, 10)
}

// Fresh values return immediately; stale refreshes stay inside the request lifetime.
export function createDailyCache<T extends { date: string }>(options: CacheOptions<T>) {
	const now = options.now || Date.now
	let entry: CacheEntry<T> | null = null
	let hydrated: Promise<void> | null = null
	let pending: Promise<CacheEntry<T>> | null = null
	let retryAt = 0

	function hydrate() {
		if (!hydrated) {
			hydrated = (async () => {
				try {
					const readers = [() => options.store().getItem(options.key)]
					if (options.seed)
						readers.push(options.seed)
					const results = await Promise.allSettled(readers.map(async read => read()))
					for (const result of results) {
						const saved = result.status === 'fulfilled' ? result.value as CacheEntry<unknown> | null : null
						if (saved && Number.isFinite(saved.fetchedAt) && saved.fetchedAt <= now()
							&& options.validate(saved.value) && (!entry || saved.fetchedAt > entry.fetchedAt)) {
							entry = { value: saved.value, fetchedAt: saved.fetchedAt }
						}
					}
				}
				catch {
					// A storage failure must not stop live data retrieval.
				}
			})()
		}
		return hydrated
	}

	function refresh() {
		if (pending)
			return pending
		pending = Promise.resolve().then(async () => {
			try {
				const value = await options.load()
				if (!options.validate(value))
					throw new Error('Invalid daily data')
				const next = { value, fetchedAt: now() }
				entry = next
				// A valid previous edition still needs polling, at a bounded rate.
				retryAt = value.date === shanghaiDate(now()) ? 0 : now() + options.retryDelay
				try {
					await options.store().setItem(options.key, next)
				}
				catch {
					// Keep the in-memory result when persistence is unavailable.
				}
				return next
			}
			catch (error) {
				retryAt = now() + options.retryDelay
				throw error
			}
			finally {
				pending = null
			}
		})
		return pending
	}

	function response(saved: CacheEntry<T>, cached: boolean): DailyDataResponse<T> {
		return {
			success: true,
			data: saved.value,
			fetchedAt: new Date(saved.fetchedAt).toISOString(),
			stale: saved.value.date !== shanghaiDate(now()) || now() - saved.fetchedAt >= options.maxAge,
			cached,
		}
	}

	async function get(context: CacheRequestContext = {}): Promise<DailyDataResponse<T>> {
		await hydrate()
		if (entry && now() - entry.fetchedAt <= options.maxStale) {
			const saved = entry
			const result = response(entry, true)
			if (result.stale && now() >= retryAt) {
				const task = refresh()
				if (context.waitUntil) {
					try {
						context.waitUntil(task.catch(() => {}))
						return result
					}
					catch {
						// If registration fails, keep the refresh inside this request instead.
					}
				}
				try {
					return response(await task, false)
				}
				catch (error) {
					if (now() - saved.fetchedAt > options.maxStale)
						throw error
					return response(saved, true)
				}
			}
			return result
		}
		if (now() < retryAt)
			throw new Error('Daily data temporarily unavailable')
		return response(await refresh(), false)
	}

	return { get }
}
