import assert from 'node:assert/strict'
// eslint-disable-next-line test/no-import-node-test -- Use the native runner without adding a test dependency.
import test from 'node:test'
import assistantConfig from '../assistant.config.ts'
import { askOpenAi, streamOpenAi } from '../server/utils/assistant-openai.ts'
import { matchAssistantTemplate, sanitizeAssistantHistory, validateAssistantRequest } from '../shared/utils/assistant.ts'

test('matches configured templates deterministically', () => {
	assert.equal(matchAssistantTemplate('请介绍一下博主', assistantConfig.templates)?.id, 'about-author')
	assert.equal(matchAssistantTemplate('博客写了哪些内容？', assistantConfig.templates)?.id, 'article-topics')
	assert.equal(matchAssistantTemplate('完全未知的问题', assistantConfig.templates), undefined)
})

test('handles casual phrasing without allowing greetings or short fragments to hide the question', () => {
	const templates = [
		{ id: 'hello', question: '你好', keywords: ['你好', 'hi', 'hello'], answer: '你好！', matchMode: 'utterance' },
		{ id: 'contact', question: '如何联系博主？', keywords: ['联系博主'], answer: '请使用公开邮箱。' },
		{ id: 'java', question: 'Java 是什么？', keywords: ['Java'], answer: '一种编程语言。' },
	]
	assert.equal(matchAssistantTemplate('小落，你好呀！👋', templates)?.id, 'hello')
	assert.equal(matchAssistantTemplate('你好呀，小助手！', templates)?.id, 'hello')
	assert.equal(matchAssistantTemplate('你好，小落呀！', templates)?.id, 'hello')
	assert.equal(matchAssistantTemplate('Ｈｅｌｌｏ！', templates)?.id, 'hello')
	assert.equal(matchAssistantTemplate('你好，怎么联系博主？', templates)?.id, 'contact')
	assert.equal(matchAssistantTemplate('this', templates), undefined)
	assert.equal(matchAssistantTemplate('你', templates), undefined)
	assert.equal(matchAssistantTemplate('联系', templates), undefined)
	assert.equal(matchAssistantTemplate('JavaScript 是什么？', templates), undefined)
	assert.equal(matchAssistantTemplate('请介绍 Java', templates)?.id, 'java')
})

test('every public FAQ and suggested follow-up resolves to a supported local answer', () => {
	const ids = new Set()
	for (const template of assistantConfig.templates) {
		assert.ok(!ids.has(template.id), `duplicate template id: ${template.id}`)
		ids.add(template.id)
		assert.equal(matchAssistantTemplate(template.question, assistantConfig.templates)?.id, template.id, template.question)
		assert.ok(template.answer.trim())
		for (const suggestion of template.suggestions || [])
			assert.ok(matchAssistantTemplate(suggestion, assistantConfig.templates), `unsupported follow-up: ${suggestion}`)
	}
	for (const suggestion of assistantConfig.suggestions)
		assert.ok(matchAssistantTemplate(suggestion, assistantConfig.templates), `unsupported shortcut: ${suggestion}`)
})

test('answers common visitor wording and prioritizes the concrete request in mixed messages', () => {
	const cases = [
		['你好', 'greeting'],
		['您好呀小落', 'greeting'],
		['早上好呀小落', 'greeting'],
		['你好呀小助手', 'greeting'],
		['你好你好', 'greeting'],
		['早', 'greeting'],
		['小落在吗', 'presence'],
		['你能做什么', 'capabilities'],
		['能做什么', 'capabilities'],
		['你是干嘛的', 'capabilities'],
		['能帮我干啥', 'capabilities'],
		['你是谁', 'identity'],
		['你是博主吗', 'identity'],
		['博主是谁', 'about-author'],
		['介绍一下博客', 'article-topics'],
		['如何订阅', 'subscribe'],
		['怎么联系你', 'contact'],
		['你好，怎么联系博主？', 'contact'],
		['谢谢，怎么订阅博客？', 'subscribe'],
		['小落，怎么申请友链呀？', 'friend-links'],
		['谢谢你呀小落', 'thanks'],
		['再见小落', 'farewell'],
		['ＨＥＬＬＯ 👋', 'greeting'],
		['this', undefined],
		['你', undefined],
		['联系', undefined],
		['JavaScript 是什么？', undefined],
	]
	for (const [message, expected] of cases)
		assert.equal(matchAssistantTemplate(message, assistantConfig.templates)?.id, expected, message)
})

test('validates and bounds assistant request history', () => {
	assert.equal(validateAssistantRequest({ message: '   你好  ' })?.message, '你好')
	assert.equal(validateAssistantRequest({ message: '' }), null)
	const history = sanitizeAssistantHistory(Array.from({ length: 20 }, (_, index) => ({ role: index % 2 ? 'assistant' : 'user', content: `q${index}` })))
	assert.equal(history.length, 8)
	assert.equal(validateAssistantRequest({ message: 12 }), null)
})

test('uses Responses API with non-persistent storage and extracts output text', async () => {
	let called
	const reply = await askOpenAi([{ role: 'user', content: '你好' }], {
		apiKey: 'test-key',
		baseUrl: 'https://example.test/v1',
		model: 'test-model',
		fetch: async (url, init) => {
			called = { url, init }
			return new Response(JSON.stringify({ output_text: '你好，我是助手。' }), { status: 200, headers: { 'content-type': 'application/json' } })
		},
	})
	assert.equal(reply, '你好，我是助手。')
	assert.equal(called.url, 'https://example.test/v1/responses')
	const body = JSON.parse(called.init.body)
	assert.equal(body.store, false)
	assert.equal(body.model, 'test-model')
	assert.equal(body.input.at(-1).content, '你好')
	assert.ok(body.input[0].content.includes(assistantConfig.name))
	assert.ok(body.input[0].content.includes('969488647@qq.com'))
	assert.ok(body.input[0].content.includes('/atom.xml'))
})

test('turns upstream failures into safe errors', async () => {
	await assert.rejects(() => askOpenAi([{ role: 'user', content: 'x' }], {
		apiKey: 'test-key',
		fetch: async () => new Response('{}', { status: 429 }),
	}), /AI 服务暂时繁忙/)
})

test('streams Responses API deltas as text chunks', async () => {
	const body = [
		'event: response.output_text.delta\n',
		'data: {"type":"response.output_text.delta","delta":"小落正在"}\n\n',
		'event: response.output_text.delta\n',
		'data: {"type":"response.output_text.delta","delta":"思考…"}\n\n',
		'event: response.completed\n',
		'data: {"type":"response.completed"}\n\n',
		'data: [DONE]\n\n',
	].join('')
	const chunks = []
	for await (const chunk of streamOpenAi([{ role: 'user', content: '你好' }], {
		apiKey: 'test-key',
		fetch: async (_url, init) => {
			const request = JSON.parse(init.body)
			assert.ok(request.input[0].content.includes(assistantConfig.name))
			assert.ok(request.input[0].content.includes('/atom.xml'))
			return new Response(body, { status: 200, headers: { 'content-type': 'text/event-stream' } })
		},
	})) {
		chunks.push(chunk)
	}
	assert.equal(chunks.filter(chunk => chunk.type === 'delta').map(chunk => chunk.text).join(''), '小落正在思考…')
	assert.equal(chunks.at(-1).type, 'done')
})
