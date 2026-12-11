import { readdir, readFile, writeFile } from 'node:fs/promises'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

const root = new URL('../', import.meta.url)
const configFile = new URL('image-host.config.json', root)
const config = JSON.parse(await readFile(configFile, 'utf8'))
const args = process.argv.slice(2)
const dryRun = args.includes('--dry-run')
const target = args.find(arg => !arg.startsWith('--'))

if (!target || args.some(arg => arg.startsWith('--') && arg !== '--dry-run')) {
	console.error('用法：pnpm images:cdn https://img.example.com [--dry-run]')
	process.exit(1)
}

const targetURL = new URL(target)
if (targetURL.protocol !== 'https:' || targetURL.username || targetURL.password
	|| targetURL.pathname !== '/' || targetURL.search || targetURL.hash || targetURL.port) {
	throw new Error('请填写完整 HTTPS 域名，例如 https://img.example.com，不带路径、端口或账号信息。')
}

const baseURL = targetURL.origin
const sourceHosts = new Set([
	'luochenup.xyz',
	'www.luochenup.xyz',
	new URL(config.origin).host,
	new URL(config.baseURL).host,
])

async function markdownFiles(directory) {
	const entries = await readdir(directory, { withFileTypes: true })
	const nested = await Promise.all(entries.map((entry) => {
		const file = new URL(encodeURIComponent(entry.name) + (entry.isDirectory() ? '/' : ''), directory)
		if (entry.isDirectory())
			return markdownFiles(file)
		return entry.name.endsWith('.md') ? [file] : []
	}))
	return nested.flat()
}

const files = [new URL('blog.config.ts', root), ...await markdownFiles(new URL('content/', root))]
const paths = new Set()
const changes = []
let references = 0

for (const file of files) {
	const before = await readFile(file, 'utf8')
	// Leave unrelated links, filenames, queries and Markdown formatting intact.
	const after = before.replace(/https?:\/\/[^\s"'<>()[\]{}\\`]+/g, (value) => {
		let url
		try {
			url = new URL(value)
		}
		catch {
			return value
		}
		if (!sourceHosts.has(url.host))
			return value
		paths.add(url.pathname + url.search)
		const replacement = baseURL + url.pathname + url.search + url.hash
		if (replacement !== value)
			references++
		return replacement
	})
	if (after !== before)
		changes.push({ file, after })
}

if (!paths.size)
	throw new Error('未找到本站图床图片，已停止，未修改文件。')

console.log(`校验 ${paths.size} 个图片地址：${baseURL}`)
const queue = [...paths]
const failures = []
await Promise.all(Array.from({ length: Math.min(4, queue.length) }, async () => {
	while (queue.length) {
		const path = queue.shift()
		try {
			const response = await fetch(baseURL + path, {
				method: 'HEAD',
				signal: AbortSignal.timeout(15000),
			})
			const type = response.headers.get('content-type') || ''
			if (!response.ok || !type.startsWith('image/'))
				failures.push(`${path}: HTTP ${response.status}, ${type || '无 Content-Type'}`)
		}
		catch (error) {
			failures.push(`${path}: ${error.message}`)
		}
	}
}))

if (failures.length)
	throw new Error(`图床尚不可用，未修改文件：\n${failures.join('\n')}`)

for (const { file, after } of changes) {
	if (!dryRun)
		await writeFile(file, after)
	console.log(`${dryRun ? '将更新' : '已更新'} ${fileURLToPath(file).slice(fileURLToPath(root).length)}`)
}

if (!dryRun)
	await writeFile(configFile, `${JSON.stringify({ ...config, baseURL }, null, 2)}\n`)
console.log(`${dryRun ? '检查通过' : '切换完成'}：${paths.size} 个图片可用，${references} 处链接${dryRun ? '待更新' : '已更新'}。`)
