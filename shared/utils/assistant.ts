import type { AssistantMessage, AssistantRequest, AssistantTemplate } from '../types/assistant'

export const ASSISTANT_LIMITS = {
	message: 1200,
	historyItems: 8,
	historyMessage: 800,
	requestBytes: 32 * 1024,
} as const

function clean(value: string) {
	return value.replace(/\p{C}/gu, '').replace(/\s+/g, ' ').trim()
}

export function normalizeAssistantMessage(value: unknown, maxLength: number = ASSISTANT_LIMITS.message) {
	if (typeof value !== 'string')
		return ''
	return clean(value).slice(0, maxLength)
}

export function sanitizeAssistantHistory(value: unknown): AssistantMessage[] {
	if (!Array.isArray(value))
		return []
	return value
		.slice(-ASSISTANT_LIMITS.historyItems)
		.map((item): AssistantMessage | null => {
			if (!item || typeof item !== 'object')
				return null
			const candidate = item as { role?: unknown, content?: unknown }
			if (candidate.role !== 'user' && candidate.role !== 'assistant')
				return null
			const content = normalizeAssistantMessage(candidate.content, ASSISTANT_LIMITS.historyMessage)
			return content ? { role: candidate.role, content } : null
		})
		.filter((item): item is AssistantMessage => !!item)
}

export function validateAssistantRequest(value: unknown): AssistantRequest | null {
	if (!value || typeof value !== 'object')
		return null
	const body = value as { message?: unknown, history?: unknown }
	const message = normalizeAssistantMessage(body.message)
	if (!message)
		return null
	return { message, history: sanitizeAssistantHistory(body.history) }
}

function normalizedForMatch(value: string) {
	return value.normalize('NFKC').toLocaleLowerCase('zh-CN').replace(/[\p{P}\p{S}\s]+/gu, '')
}

function conversationalUtterance(value: string) {
	return value
		.replace(/^(?:小落助手|小落|小助手)/, '')
		.replace(/[呀啊哦噢呢啦哇哈哟]+$/, '')
		.replace(/(?:小落助手|小落|小助手)$/, '')
		.replace(/[呀啊哦噢呢啦哇哈哟]+$/, '')
}

function containsKeyword(message: string, keyword: string) {
	let index = message.indexOf(keyword)
	while (index >= 0) {
		// Do not interpret JavaScript as Java or a fragment of an English word.
		const before = message[index - 1] || ''
		const after = message[index + keyword.length] || ''
		if ((!/^[a-z0-9]/.test(keyword) || !/[a-z0-9]/.test(before))
			&& (!/[a-z0-9]$/.test(keyword) || !/[a-z0-9]/.test(after))) {
			return true
		}
		index = message.indexOf(keyword, index + 1)
	}
	return false
}

/** Exact intents beat keywords; short social replies never swallow a longer question. */
export function matchAssistantTemplate(message: string, templates: readonly AssistantTemplate[]) {
	const normalized = normalizedForMatch(message)
	if (!normalized)
		return undefined
	let best: { template: AssistantTemplate, score: number } | undefined
	for (const template of templates) {
		if (!template || typeof template.answer !== 'string' || !template.answer.trim())
			continue
		const keywords = [template.question, ...(Array.isArray(template.keywords) ? template.keywords : [])]
		let score = 0
		for (const keyword of keywords) {
			if (typeof keyword !== 'string' || !keyword.trim())
				continue
			const candidate = normalizedForMatch(keyword)
			if (!candidate)
				continue
			if (normalized === candidate) {
				score = Math.max(score, 1000 + candidate.length)
			}
			else if (template.matchMode === 'utterance') {
				if (conversationalUtterance(normalized) === conversationalUtterance(candidate))
					score = Math.max(score, 900 + candidate.length)
			}
			else if (containsKeyword(normalized, candidate)) {
				score = Math.max(score, 100 + candidate.length)
			}
		}
		if (score && (!best || score > best.score))
			best = { template, score }
	}
	return best?.template
}
