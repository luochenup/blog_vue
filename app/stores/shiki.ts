import type { BundledLanguage, CodeToHastOptions, HighlighterCore } from 'shiki'
import { transformerColorizedBrackets } from '@shikijs/colorized-brackets'
import { transformerMetaHighlight, transformerMetaWordHighlight, transformerNotationDiff, transformerNotationErrorLevel, transformerNotationFocus, transformerNotationHighlight, transformerNotationWordHighlight, transformerRenderWhitespace } from '@shikijs/transformers'
import { escapeHtml } from '../utils/str.ts'

let promise: Promise<HighlighterCore> | undefined
let shiki: HighlighterCore

type CustomTransformerOptions = Array<
	| 'ignoreRenderWhitespace'
	| 'ignoreColorizedBrackets'
>

export const useShikiStore = defineStore('shiki', () => {
	function normalizeLanguage(lang: string) {
		const language = lang.trim().toLowerCase()
		if (language === 'typescriptreact')
			return 'tsx'
		if (language === 'javascriptreact')
			return 'jsx'
		return language
	}

	const getOptions = (lang: string, transformerOptions?: CustomTransformerOptions): CodeToHastOptions<BundledLanguage, string> => ({
		// Unsupported Markdown labels must remain readable instead of throwing during mount.
		lang: normalizeLanguage(lang) === 'ansi' || shiki?.getLoadedLanguages().includes(normalizeLanguage(lang))
			? normalizeLanguage(lang)
			: 'text',
		themes: {
			light: 'catppuccin-latte',
			dark: 'one-dark-pro',
		},
		transformers: [
			transformerNotationDiff(),
			transformerNotationHighlight(),
			transformerNotationWordHighlight(),
			transformerNotationFocus(),
			transformerNotationErrorLevel(),
			transformerOptions?.includes('ignoreRenderWhitespace') || ['ansi', 'log', 'text'].includes(lang)
				? {}
				: transformerRenderWhitespace(),
			transformerMetaHighlight(),
			transformerMetaWordHighlight(),
			transformerOptions?.includes('ignoreColorizedBrackets')
				? {}
				: transformerColorizedBrackets(),
			{
				root: hast => ({
					type: 'root',
					children: (hast.children[0] as any).children[0].children,
				}),
				line(node, line) {
					node.properties['data-line'] = line
				},
			},
		],
	})

	async function load() {
		promise ??= loadShiki().catch((error) => {
			promise = undefined
			throw error
		})
		shiki ??= await promise
		return shiki
	}

	async function loadShiki() {
		const [
			{ createHighlighterCore },
			{ createJavaScriptRegexEngine },
			catppuccinLatte,
			oneDarkPro,
		] = await Promise.all([
			import('shiki/core'),
			import('shiki/engine-javascript.mjs'),
			import('shiki/themes/catppuccin-latte.mjs'),
			import('shiki/themes/one-dark-pro.mjs'),
		])

		return createHighlighterCore({
			themes: [
				catppuccinLatte,
				oneDarkPro,
			],
			engine: createJavaScriptRegexEngine(),
		})
	}

	async function loadLang(...langs: string[]) {
		await load()
		const { bundledLanguages } = await import('shiki/langs')
		const loadedLangs = shiki.getLoadedLanguages()

		await Promise.all([...new Set(langs.map(normalizeLanguage))]
			.filter(unjudged => !loadedLangs.includes(unjudged) && Object.hasOwn(bundledLanguages, unjudged))
			.map(unloaded => bundledLanguages[unloaded as BundledLanguage])
			.map(dynamicLang => dynamicLang().then(grammar => shiki.loadLanguage(grammar))),
		)
	}

	async function highlight(code: string, lang: string, transformerOptions?: CustomTransformerOptions) {
		try {
			const highlighter = await load()
			await loadLang(lang)
			return highlighter.codeToHtml(code, getOptions(lang, transformerOptions))
		}
		catch {
			// Highlighting is optional; a failed chunk or grammar must not break the article.
			return escapeHtml(code)
		}
	}

	return {
		getOptions,
		highlight,
		load,
		loadLang,
	}
})
