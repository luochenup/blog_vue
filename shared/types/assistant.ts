export type AssistantRole = 'user' | 'assistant'

export interface AssistantMessage {
	role: AssistantRole
	content: string
}

export interface AssistantLink {
	label: string
	to: string
}

export interface AssistantTemplate {
	id: string
	question: string
	keywords: string[]
	answer: string
	links?: AssistantLink[]
	matchMode?: 'keyword' | 'utterance'
	suggestions?: string[]
}

export interface AssistantRequest {
	message: string
	history?: AssistantMessage[]
}

export interface AssistantReply {
	success: true
	reply: string
	source: 'template' | 'openai' | 'fallback'
	matchedTemplateId?: string
	suggestions?: string[]
	links?: AssistantLink[]
}

export interface AssistantErrorReply {
	success: false
	error: string
}
