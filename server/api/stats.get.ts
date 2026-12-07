import { readdir, readFile, stat } from 'node:fs/promises'
import { join } from 'node:path'

interface StatsEntry {
	posts: number
	words: number
}

interface CategoryEntry {
	name: string
	posts: number
	children?: CategoryEntry[]
}

export default defineEventHandler(async (event) => {
	try {
		// 设置响应头，确保返回JSON格式
		setHeader(event, 'Content-Type', 'application/json; charset=utf-8')
		setHeader(event, 'Cache-Control', 'no-cache, no-store, must-revalidate')
		
		const stats = {
			total: { posts: 0, words: 0 },
			annual: <Record<number, StatsEntry>>{},
			categories: <CategoryEntry[]>[],
			tags: <string[]>[],
		}

		// 直接读取内容目录
		const contentDir = join(process.cwd(), 'content', 'posts')
		
		// 检查目录是否存在
		try {
			const years = await readdir(contentDir)
			
			for (const year of years) {
				if (year === '.DS_Store') continue
				
				const yearDir = join(contentDir, year)
				const yearStat = await readdir(yearDir)
				
				for (const item of yearStat) {
					if (item === '.DS_Store') continue
					
					const itemPath = join(yearDir, item)
					const itemStat = await stat(itemPath)
					
					if (itemStat.isDirectory()) {
						// 按月份组织的目录
						const monthStat = await readdir(itemPath)
						
						for (const post of monthStat) {
							if (!post.endsWith('.md')) continue
							
							await processPost(join(itemPath, post), stats)
						}
					} else if (item.endsWith('.md')) {
						// 直接的文件
						await processPost(itemPath, stats)
					}
				}
			}
		} catch (dirError) {
			console.error('Stats API: 读取内容目录失败:', dirError)
			// 返回默认统计数据而不是错误
		}

		// 确保返回的数据是有效的
		if (typeof stats.total.words !== 'number' || isNaN(stats.total.words)) {
			stats.total.words = 0
		}
		if (typeof stats.total.posts !== 'number' || isNaN(stats.total.posts)) {
			stats.total.posts = 0
		}

		async function processPost(postPath: string, stats: any) {
			stats.total.posts++
			
			// 读取文件内容计算字数
			const content = await readFile(postPath, 'utf-8')
			
			// 移除frontmatter和markdown标记，计算纯文本字数
			const textContent = content
				.replace(/---[\s\S]*?---/, '') // 移除frontmatter
				.replace(/[#*`~\[\]()]/g, '') // 移除markdown标记
				.replace(/\s+/g, ' ') // 合并空白字符
				.trim()
			
			const wordCount = textContent.length
			stats.total.words += wordCount
			
			// 解析日期
			const dateMatch = content.match(/date:\s*(\d{4}-\d{2}-\d{2})/)
			if (dateMatch) {
				const year = parseInt(dateMatch[1].split('-')[0])
				if (!stats.annual[year]) {
					stats.annual[year] = { posts: 0, words: 0 }
				}
				stats.annual[year].posts++
				stats.annual[year].words += wordCount
			}
			
			// 解析分类和标签
			const categoryMatch = content.match(/category:\s*(.+)/)
			if (categoryMatch) {
				const category = categoryMatch[1].trim()
				const categoryEntry = findOrCreateCategory(category, stats.categories)
				categoryEntry.posts++
			}
			
			const tagsMatch = content.match(/tags:\s*\[(.*?)\]/)
			if (tagsMatch) {
				const tags = tagsMatch[1].split(',').map(tag => tag.trim().replace(/['"]/g, ''))
				for (const tag of tags) {
					if (tag && !stats.tags.includes(tag)) {
						stats.tags.push(tag)
					}
				}
			}
		}

		function findOrCreateCategory(
			name: string,
			tree: CategoryEntry[],
		): CategoryEntry {
			let category = tree.find(entry => entry.name === name)
			if (!category) {
				category = { name, posts: 0 }
				tree.push(category)
			}
			return category
		}

		return stats
	} catch (error) {
		console.error('Stats API: 处理失败:', error)
		// 返回默认统计数据
		return {
			total: { posts: 0, words: 0 },
			annual: {},
			categories: [],
			tags: [],
		}
	}
})
