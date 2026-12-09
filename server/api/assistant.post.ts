import type { H3Event } from 'h3'
import type { AssistantMessage, AssistantReply, AssistantTemplate } from '~~/shared/types/assistant'
import { sendStream } from 'h3'
import assistantConfig from '~~/assistant.config'
import { ASSISTANT_LIMITS, matchAssistantTemplate, validateAssistantRequest } from '~~/shared/utils/assistant'
import { askOpenAi, AssistantOpenAiError, streamOpenAi } from '../utils/assistant-openai'

const requestLog = new Map<string, { count: number, resetAt: number }>()
const RATE_LIMIT = 20
const RATE_WINDOW = 60_000

function replySuggestions(template?: AssistantTemplate) {
	return (template?.suggestions?.length ? template.suggestions : [...assistantConfig.suggestions]).slice(0, 3)
}

function clientKey(event: Parameters<typeof getRequestIP>[0]) {
	return getRequestIP(event, { xForwardedFor: true }) || 'anonymous'
}

function allowRequest(key: string) {
	const now = Date.now()
	const saved = requestLog.get(key)
	if (!saved || saved.resetAt <= now) {
		requestLog.set(key, { count: 1, resetAt: now + RATE_WINDOW })
		return true
	}
	if (saved.count >= RATE_LIMIT)
		return false
	saved.count++
	return true
}

function fallbackReply(): AssistantReply {
	return {
		success: true,
		reply: assistantConfig.fallback,
		source: 'fallback',
		suggestions: replySuggestions(),
	}
}

const encoder = new TextEncoder()

function streamEvent(controller: ReadableStreamDefaultController<Uint8Array>, payload: Record<string, unknown>) {
	controller.enqueue(encoder.encode(`data: ${JSON.stringify(payload)}\n\n`))
}

function wait(ms: number) {
	return new Promise(resolve => setTimeout(resolve, ms))
}

async function streamText(controller: ReadableStreamDefaultController<Uint8Array>, text: string) {
	const characters = Array.from(text)
	for (let index = 0; index < characters.length; index += 4) {
		streamEvent(controller, { type: 'delta', text: characters.slice(index, index + 4).join('') })
		await wait(90)
	}
}

function streamReply(event: H3Event, messages: AssistantMessage[], template: ReturnType<typeof matchAssistantTemplate>, config: { apiKey?: string, baseUrl?: string, model?: string }) {
	setHeader(event, 'content-type', 'text/event-stream; charset=utf-8')
	setHeader(event, 'cache-control', 'no-cache, no-store, must-revalidate')
	setHeader(event, 'connection', 'keep-alive')
	setHeader(event, 'x-accel-buffering', 'no')
	const stream = new ReadableStream<Uint8Array>({
		async start(controller) {
			try {
				streamEvent(controller, { type: 'status', message: '小落正在思考…' })
				if (config?.apiKey) {
					streamEvent(controller, { type: 'status', message: '正在组织一个更完整的回答…' })
					try {
						for await (const chunk of streamOpenAi(messages, config)) {
							if (chunk.type === 'delta')
								streamEvent(controller, { type: 'delta', text: chunk.text })
						}
						streamEvent(controller, { type: 'done', source: 'openai', suggestions: replySuggestions(template) })
						controller.close()
						return
					}
					catch (error) {
						if (!(error instanceof AssistantOpenAiError))
							console.error('Assistant streaming upstream failure', error)
					}
				}
				if (template) {
					streamEvent(controller, { type: 'status', message: '我找到了一些相关内容，正在整理…' })
					await streamText(controller, template.answer)
					streamEvent(controller, { type: 'done', source: 'template', matchedTemplateId: template.id, links: template.links, suggestions: replySuggestions(template) })
					controller.close()
					return
				}
				streamEvent(controller, { type: 'status', message: '先给你一个可用的方向…' })
				await streamText(controller, assistantConfig.fallback)
				streamEvent(controller, { type: 'done', source: 'fallback', suggestions: replySuggestions() })
				controller.close()
			}
			catch (error) {
				if (!(error instanceof AssistantOpenAiError))
					console.error('Assistant stream failure', error)
				streamEvent(controller, { type: 'error', message: '助手暂时没有完成回答，请稍后再试。' })
				controller.close()
			}
		},
	})
	return sendStream(event, stream)
}

export default defineEventHandler(async (event) => {
	setHeader(event, 'cache-control', 'no-store')
	if (!assistantConfig.enabled) {
		setResponseStatus(event, 404)
		return { success: false, error: '助手暂未开放' }
	}
	if (!allowRequest(clientKey(event))) {
		setResponseStatus(event, 429)
		return { success: false, error: '提问太频繁，请稍后再试' }
	}
	let body: unknown
	try {
		body = await readBody(event)
	}
	catch {
		setResponseStatus(event, 400)
		return { success: false, error: '请求格式无效' }
	}
	if (JSON.stringify(body ?? '').length > ASSISTANT_LIMITS.requestBytes) {
		setResponseStatus(event, 413)
		return { success: false, error: '请求内容过大' }
	}
	const request = validateAssistantRequest(body)
	if (!request) {
		setResponseStatus(event, 400)
		return { success: false, error: `请输入 ${ASSISTANT_LIMITS.message} 字以内的问题` }
	}
	const template = matchAssistantTemplate(request.message, assistantConfig.templates)
	const wantsStream = !!body && typeof body === 'object' && (body as { stream?: unknown }).stream === true
	const config = useRuntimeConfig(event).assistant as { apiKey?: string, baseUrl?: string, model?: string }
	if (wantsStream)
		return streamReply(event, [...(request.history || []), { role: 'user', content: request.message }], template, config)
	if (template) {
		return {
			success: true,
			reply: template.answer,
			source: 'template',
			matchedTemplateId: template.id,
			suggestions: replySuggestions(template),
			links: template.links,
		} satisfies AssistantReply
	}
	if (config?.apiKey) {
		try {
			const reply = await askOpenAi([...(request.history || []), { role: 'user', content: request.message }], config)
			return { success: true, reply, source: 'openai', suggestions: replySuggestions() } satisfies AssistantReply
		}
		catch (error) {
			if (!(error instanceof AssistantOpenAiError))
				console.error('Assistant upstream failure', error)
		}
	}
	return fallbackReply()
})
