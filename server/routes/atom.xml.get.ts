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
	const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (char) => {
		switch (char) {
			case '&': return '&amp;'
			case '<': return '&lt;'
			case '>': return '&gt;'
			case '"': return '&quot;'
			case '\'': return '&#39;'
			default: return char
		}
	})
	const image = post.image && escapeHtml(getUrl(post.image))
	const description = post.description && escapeHtml(post.description)
	const link = escapeHtml(getUrl(post.path))

	return [
		image && `<img src="${image}" />`,
		description && `<p>${description}</p>`,
		`<a class="view-full" href="${link}" target="_blank">点击查看全文</a>`,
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
			category: post.categories?.filter(Boolean).map(term => ({ $term: term })),
			published: getIsoDatetime(post.date),
		}))

		const feed = {
			'$xmlns': 'http://www.w3.org/2005/Atom',
			'$xml:lang': blogConfig.language,
			'id': blogConfig.url,
			'title': blogConfig.title,
			'updated': runtimeConfig.public.buildTime,
			'author': {
				name: blogConfig.author.name,
				email: blogConfig.author.email,
				uri: blogConfig.author.homepage,
			},
			'link': [
				{ $href: getUrl('atom.xml'), $rel: 'self' },
				{ $href: blogConfig.url, $rel: 'alternate' },
			],
			'generator': {
				$uri: 'https://github.com/',
				$version: version,
				_: 'Luo Chen Blog',
			},
			'icon': getUrl(blogConfig.favicon),
			'rights': `© ${new Date().getFullYear()} ${blogConfig.author.name}`,
			'subtitle': blogConfig.subtitle || blogConfig.description,
			'entry': entries,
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
