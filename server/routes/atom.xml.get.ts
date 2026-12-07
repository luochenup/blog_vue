import type { ContentCollectionItem } from '@nuxt/content'
import { queryCollection } from '@nuxt/content/nitro'
import { XMLBuilder } from 'fast-xml-parser'
import blogConfig from '~~/blog.config'
import { version } from '~~/package.json'
import { getIsoDatetime } from '~/utils/time'

const builder = new XMLBuilder({
	attributeNamePrefix: '$',
	cdataPropName: '$',
	format: true,
	ignoreAttributes: false,
	textNodeName: '_',
})

function getUrl(path: string | undefined) {
	return new URL(path ?? '', blogConfig.url).toString()
}

function renderContent(post: ContentCollectionItem) {
	return [
		post.image && `<img src="${post.image}" />`,
		post.description && `<p>${post.description}</p>`,
		`<a class="view-full" href="${getUrl(post.path)}" target="_blank">点击查看全文</a>`,
	].join(' ')
}

export default defineEventHandler(async (event) => {
	try {
		const runtimeConfig = useRuntimeConfig(event)
		const posts = await queryCollection(event, 'content')
			.where('draft', '=', false)
			.order('updated', 'DESC')
			.order('date', 'DESC')
			.select('title', 'path', 'updated', 'date', 'image', 'description', 'categories')
			.limit(blogConfig.feed.limit)
			.all()

		const entries = posts.map(post => ({
			id: getUrl(post.path),
			title: post.title ?? '',
			updated: getIsoDatetime(post.updated || post.date || runtimeConfig.public.buildTime),
			author: { name: blogConfig.author.name },
			content: {
				$type: 'html',
				$: renderContent(post),
			},
			link: { $href: getUrl(post.path) },
			summary: post.description,
			category: { $term: post.categories?.[0] },
			published: getIsoDatetime(post.date),
		}))

		const feed = {
			$xmlns: 'http://www.w3.org/2005/Atom',
			id: blogConfig.url,
			title: blogConfig.title,
			updated: runtimeConfig.public.buildTime,
			description: blogConfig.description, // RSS 2.0
			author: {
				name: blogConfig.author.name,
				email: blogConfig.author.email,
				uri: blogConfig.author.homepage,
			},
			link: [
				{ $href: getUrl('atom.xml'), $rel: 'self' },
				{ $href: blogConfig.url, $rel: 'alternate' },
			],
			language: blogConfig.language, // RSS 2.0
			generator: {
				$uri: 'https://github.com/',
				$version: version,
				_: 'Luo Chen Blog',
			},
			icon: blogConfig.favicon,
			logo: blogConfig.author.avatar, // Ratio should be 2:1
			rights: `© ${new Date().getFullYear()} ${blogConfig.author.name}`,
			subtitle: blogConfig.subtitle || blogConfig.description,
			entry: entries,
		}

		setResponseHeader(event, 'Content-Type', 'application/atom+xml; charset=utf-8')
		return builder.build({
			'?xml': { $version: '1.0', $encoding: 'UTF-8' },
			'?xml-stylesheet': { $type: 'text/xsl', $href: '/assets/atom.xsl' },
			feed,
		})
	}
	catch (error) {
		throw createError({
			statusCode: 500,
			statusMessage: 'Internal Server Error',
			message: error instanceof Error ? error.message : 'Unknown error occurred',
		})
	}
})
