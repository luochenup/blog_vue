import { defineCollection, z } from '@nuxt/content'
import blogConfig from './blog.config'

export const collections = {
	content: defineCollection({
		source: 'posts/**',
		type: 'page',
		schema: z.object({
			title: z.string(),
			description: z.string().optional(),
			date: z.string().optional(),
			updated: z.string().optional(),
			categories: z.array(z.string()).default(blogConfig.defaultCategory),
			tags: z.array(z.string()),
			type: z.enum(['tech', 'story']).optional(),

			image: z.string().optional(),
			recommend: z.number().optional(),
			references: z.array(z.object({
				title: z.string().optional(),
				link: z.string().optional(),
			})).optional(),
			draft: z.boolean().default(false),

			readingTime: z.object({
				text: z.string(),
				minutes: z.number(),
				time: z.number(),
				words: z.number(),
			}).optional(),
		}),
	}),
	essay: defineCollection({
		source: 'essays/**',
		type: 'page',
		schema: z.object({
			title: z.string(),
			description: z.string().optional(),
			date: z.string(),
			updated: z.string().optional(),
			chapter: z.number().optional(), // 章节号
			series: z.string().optional(), // 系列名称
			status: z.enum(['draft', 'published', 'completed']).default('published'),
			tags: z.array(z.string()).default([]),
			image: z.string().optional(),
			cover_revert: z.boolean().default(false),
			hideInfo: z.boolean().default(false),
			recommend: z.number().optional(),
			readingTime: z.object({
				text: z.string(),
				minutes: z.number(),
				time: z.number(),
				words: z.number(),
			}).optional(),
		}),
	}),
	novel: defineCollection({
		source: 'novel/**',
		type: 'page',
		schema: z.object({
			title: z.string(),
			description: z.string().optional(),
			date: z.string(),
			updated: z.string().optional(),
			mood: z.string().optional(), // 心情
			weather: z.string().optional(), // 天气
			location: z.string().optional(), // 位置
			tags: z.array(z.string()).default([]),
			image: z.string().optional(),
			video: z.array(z.string()).optional(), // 视频链接数组
			content: z.string().optional(), // 内容
			cover_revert: z.boolean().default(false),
			hideInfo: z.boolean().default(false),
			recommend: z.number().optional(),
			_path: z.string().optional(),
		}),
	}),
}
