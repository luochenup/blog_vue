import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
// eslint-disable-next-line test/no-import-node-test -- Verify the real highlighter without browser resources.
import test from 'node:test'
import { createPinia, defineStore } from 'pinia'

// Nuxt auto-imports this binding in the application.
globalThis.defineStore = defineStore
const { useShikiStore } = await import('../app/stores/shiki.ts')
const store = useShikiStore(createPinia())

test('VS Code React language labels use the real TSX and JSX grammars', async () => {
	for (const [label, grammar] of [['typescriptreact', 'tsx'], [' JAVASCRIPTREACT ', 'jsx']]) {
		const html = await store.highlight('const App = () => <div>Hello</div>', label)
		assert.equal(store.getOptions(label).lang, grammar)
		assert.match(html, /style="color:/)
		assert.match(html, /Hello/)
		assert.doesNotMatch(html, /<div>/)
	}
})

test('unsupported labels and object prototype names safely render as plain text', async () => {
	for (const language of ['unknown-language', 'constructor', 'toString', 'plaintext', '']) {
		const html = await store.highlight('<script>alert("x")</script>', language)
		assert.equal(store.getOptions(language).lang, 'text')
		assert.match(html, /script/)
		assert.doesNotMatch(html, /<script>/)
	}
})

test('every fenced language in the Cursor article can highlight without throwing', async () => {
	const article = readFileSync(new URL('../content/posts/2025/cursor.md', import.meta.url), 'utf8')
	const blocks = [...article.matchAll(/^```([^\n]*)\n([\s\S]*?)^```\s*$/gm)]
	assert.ok(blocks.some(([, label]) => label === 'typescriptreact'))
	const shiki = await store.load()
	for (const [, label, code] of blocks) {
		await store.loadLang(label)
		const html = shiki.codeToHtml(code, store.getOptions(label))
		assert.match(html, /data-line="1"/)
	}
})

test('a grammar chunk failure leaves escaped readable code and a subsequent attempt can recover', async () => {
	const shiki = await store.load()
	const original = shiki.loadLanguage
	const code = '<script>"&"</script>'
	shiki.loadLanguage = () => {
		throw new Error('language chunk unavailable')
	}
	try {
		assert.equal(await store.highlight(code, 'python'), '&lt;script&gt;&quot;&amp;&quot;&lt;/script&gt;')
	}
	finally {
		shiki.loadLanguage = original
	}
	assert.match(await store.highlight('print("hello")', 'python'), /style="color:/)
})

test('a tokenizer or transformer failure preserves escaped text instead of rejecting the mount', async () => {
	const shiki = await store.load()
	const original = shiki.codeToHtml
	shiki.codeToHtml = () => {
		throw new Error('tokenizer unavailable')
	}
	try {
		assert.equal(await store.highlight('<img onerror="x">', 'typescriptreact'), '&lt;img onerror=&quot;x&quot;&gt;')
	}
	finally {
		shiki.codeToHtml = original
	}
})
