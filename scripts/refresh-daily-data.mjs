import { mkdir, rename, writeFile } from 'node:fs/promises'
import { performance } from 'node:perf_hooks'
import { shanghaiDate } from '../server/utils/daily-cache.ts'
import { fetchBriefing, fetchWeather } from '../server/utils/daily-sources.ts'

const directory = new URL('../public/data/', import.meta.url)
await mkdir(directory, { recursive: true })

// Both datasets refresh independently. Failed fetches never overwrite snapshots.
await Promise.allSettled([
	['zaobao', fetchBriefing],
	['weather', fetchWeather],
].map(async ([name, fetchData]) => {
	const startedAt = performance.now()
	try {
		const data = await fetchData()
		const body = { success: true, data, fetchedAt: new Date().toISOString(), stale: data.date !== shanghaiDate(), cached: true }
		const temporary = new URL(`${name}.json.tmp`, directory)
		await writeFile(temporary, `${JSON.stringify(body)}\n`, 'utf8')
		await rename(temporary, new URL(`${name}.json`, directory))
		console.info(`[daily-data] ${name}: ${data.date}, ${Math.round(performance.now() - startedAt)}ms`)
	}
	catch {
		console.warn(`[daily-data] ${name}: refresh unavailable, keeping the previous snapshot`)
	}
}))
