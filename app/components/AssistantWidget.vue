<script setup lang="ts">
import assistantConfig from '~~/assistant.config'

const props = withDefaults(defineProps<{
	embedded?: boolean
}>(), {
	embedded: false,
})

interface AssistantLink {
	label: string
	to: string
}

interface ChatMessage {
	id: string
	role: 'assistant' | 'user'
	content: string
	links?: AssistantLink[]
	source?: 'template' | 'openai' | 'fallback'
	suggestions?: string[]
}

interface StreamEvent {
	type?: 'status' | 'delta' | 'done' | 'error'
	message?: string
	text?: string
	source?: ChatMessage['source']
	links?: AssistantLink[]
	suggestions?: string[]
	error?: string
}

const STORAGE_KEY = 'zhilu-assistant-messages'
const isOpen = ref(false)
const draft = ref('')
const sending = ref(false)
const errorMessage = ref('')
const statusMessage = ref('')
const composer = ref<HTMLTextAreaElement>()
const messagesContainer = ref<HTMLElement>()
const messages = ref<ChatMessage[]>([])
const shortcutLabel = computed(() => import.meta.client && /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘' : 'Ctrl')
const panelVisible = computed(() => props.embedded || isOpen.value)
const shouldRender = computed(() => assistantConfig.enabled)

function createId() {
	return `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

function welcomeMessage(): ChatMessage {
	return {
		id: 'welcome',
		role: 'assistant',
		content: assistantConfig.welcome,
	}
}

function restoreMessages() {
	if (!import.meta.client)
		return
	try {
		const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')
		if (Array.isArray(saved) && saved.length && saved.every(item => item && (item.role === 'user' || item.role === 'assistant') && typeof item.content === 'string')) {
			messages.value = saved.slice(-20).map(item => ({
				id: typeof item.id === 'string' ? item.id : createId(),
				role: item.role,
				content: item.content,
				links: Array.isArray(item.links) ? item.links : undefined,
				suggestions: Array.isArray(item.suggestions) ? item.suggestions.filter((value: unknown) => typeof value === 'string').slice(0, 3) : undefined,
			}))
			return
		}
	}
	catch {
		// A malformed local history should not prevent the assistant from opening.
	}
	messages.value = [welcomeMessage()]
}

function persistMessages() {
	if (import.meta.client)
		localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.value.slice(-20)))
}

function updateMessage(id: string, patch: Partial<ChatMessage>) {
	const message = messages.value.find(item => item.id === id)
	if (message)
		Object.assign(message, patch)
	persistMessages()
}

async function scrollMessagesToBottom() {
	await nextTick()
	if (messagesContainer.value)
		messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
}

function parseStreamEvent(event: string) {
	const data = event.split('\n')
		.filter(line => line.startsWith('data:'))
		.map(line => line.slice(5).trim())
		.join('')
	if (!data)
		return undefined
	return JSON.parse(data) as StreamEvent
}

async function consumeStream(response: Response, assistantMessageId: string) {
	if (!response.body)
		throw new Error('empty stream')
	const reader = response.body.getReader()
	const decoder = new TextDecoder()
	let buffer = ''

	while (true) {
		const { value, done } = await reader.read()
		buffer += decoder.decode(value || new Uint8Array(), { stream: !done })
		let boundary = buffer.indexOf('\n\n')
		while (boundary >= 0) {
			const event = buffer.slice(0, boundary)
			buffer = buffer.slice(boundary + 2)
			const payload = parseStreamEvent(event)
			if (payload?.type === 'status')
				statusMessage.value = payload.message || '小落正在思考…'
			if (payload?.type === 'delta' && payload.text) {
				const message = messages.value.find(item => item.id === assistantMessageId)
				statusMessage.value = '小落正在回答…'
				const characters = Array.from(payload.text)
				for (let index = 0; index < characters.length; index += 2) {
					if (message)
						message.content += characters.slice(index, index + 2).join('')
					await scrollMessagesToBottom()
					// 让较短的字块按稳定节奏出现，OpenAI 流式 token 也保持可阅读速度。
					await new Promise(resolve => setTimeout(resolve, 85))
				}
			}
			if (payload?.type === 'done') {
				updateMessage(assistantMessageId, { source: payload.source, links: payload.links, suggestions: payload.suggestions })
				statusMessage.value = ''
			}
			if (payload?.type === 'error')
				throw new Error(payload.error || 'stream error')
			boundary = buffer.indexOf('\n\n')
		}
		if (done)
			break
	}
}

async function sendMessage(prefilled?: string) {
	const content = (prefilled ?? draft.value).trim()
	if (!content || sending.value)
		return

	draft.value = ''
	errorMessage.value = ''
	messages.value.push({ id: createId(), role: 'user', content })
	const assistantMessageId = createId()
	messages.value.push({ id: assistantMessageId, role: 'assistant', content: '' })
	persistMessages()
	await scrollMessagesToBottom()

	sending.value = true
	statusMessage.value = '小落正在思考…'
	try {
		const response = await fetch('/api/assistant', {
			method: 'POST',
			headers: {
				'content-type': 'application/json',
				'accept': 'text/event-stream',
			},
			body: JSON.stringify({
				message: content,
				history: messages.value.slice(0, -2).slice(-8).map(({ role, content: message }) => ({ role, content: message })),
				stream: true,
			}),
		})
		if (!response.ok)
			throw new Error(`assistant request failed: ${response.status}`)
		await consumeStream(response, assistantMessageId)
		const reply = messages.value.find(item => item.id === assistantMessageId)
		if (!reply?.content)
			throw new Error('empty reply')
	}
	catch {
		errorMessage.value = '暂时没有连上助手，请稍后再试。'
		updateMessage(assistantMessageId, { content: assistantConfig.fallback, source: 'fallback' })
	}
	finally {
		sending.value = false
		statusMessage.value = ''
		persistMessages()
		await nextTick()
		composer.value?.focus()
		await scrollMessagesToBottom()
	}
}

function clearHistory() {
	messages.value = [welcomeMessage()]
	persistMessages()
	errorMessage.value = ''
	statusMessage.value = ''
}

function onComposerKeydown(event: KeyboardEvent) {
	if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
		event.preventDefault()
		void sendMessage()
	}
}

function handleAssistantEvent(event: Event) {
	const detail = (event as CustomEvent<{ message?: string }>).detail
	isOpen.value = true
	if (detail?.message)
		void sendMessage(detail.message)
	else
		void nextTick(() => composer.value?.focus())
}

function handleDocumentKeydown(event: KeyboardEvent) {
	if (event.key === 'Escape' && isOpen.value)
		isOpen.value = false
}

watch(messages, () => persistMessages(), { deep: true })

onMounted(() => {
	restoreMessages()
	document.addEventListener('keydown', handleDocumentKeydown)
	document.addEventListener('assistant:open', handleAssistantEvent)
})

onBeforeUnmount(() => {
	document.removeEventListener('keydown', handleDocumentKeydown)
	document.removeEventListener('assistant:open', handleAssistantEvent)
})

const hasMessages = computed(() => messages.value.length > 1)
const followupSuggestions = computed(() => {
	if (sending.value)
		return []
	const latest = messages.value.at(-1)
	return (latest?.role === 'assistant' && latest.suggestions?.length ? latest.suggestions : [...assistantConfig.suggestions]).slice(0, 3)
})
</script>

<template>
<div v-if="shouldRender" class="assistant-widget" :class="{ embedded: props.embedded }">
	<Transition name="assistant-panel">
		<section v-if="panelVisible" id="assistant-panel" class="assistant-panel" aria-label="博客 AI 小助手" @keydown.esc="isOpen = false">
			<header class="assistant-panel-header">
				<div class="assistant-heading">
					<span class="assistant-avatar" aria-hidden="true"><Icon name="ph:sparkle" /></span>
					<div>
						<h2>{{ assistantConfig.name }}</h2>
						<p>{{ assistantConfig.subtitle }}</p>
					</div>
				</div>
				<div class="assistant-header-actions">
					<button v-if="hasMessages" type="button" aria-label="清空对话" title="清空对话" :disabled="sending" @click="clearHistory">
						<Icon name="ph:trash-simple" />
					</button>
					<button v-if="!props.embedded" type="button" aria-label="关闭助手" title="关闭助手" @click="isOpen = false">
						<Icon name="ph:x" />
					</button>
				</div>
			</header>

			<div ref="messagesContainer" class="assistant-messages" aria-live="polite" aria-relevant="additions text">
				<article v-for="message in messages" :key="message.id" class="assistant-message" :class="`is-${message.role}`">
					<div class="message-bubble">
						<p v-if="message.content">
							{{ message.content }}<span v-if="sending && message.id === messages[messages.length - 1]?.id" class="message-cursor" aria-hidden="true">▋</span>
						</p>
						<div v-else-if="sending" class="message-thinking" role="status">
							<span /><span /><span />
						</div>
						<nav v-if="message.links?.length" class="message-links" aria-label="相关链接">
							<NuxtLink v-for="link in message.links" :key="link.to" :to="link.to" @click="isOpen = false">
								{{ link.label }} <Icon name="ph:arrow-up-right" aria-hidden="true" />
							</NuxtLink>
						</nav>
					</div>
				</article>
				<Transition name="assistant-status">
					<p v-if="sending && statusMessage" class="assistant-typing" role="status">
						<Icon name="ph:sparkle" aria-hidden="true" /> {{ statusMessage }}
					</p>
				</Transition>
			</div>

			<div v-if="followupSuggestions.length" class="assistant-suggestions" aria-label="快捷提问">
				<span>{{ hasMessages ? '接着聊聊' : '可以这样问' }}</span>
				<button v-for="suggestion in followupSuggestions" :key="suggestion" type="button" @click="sendMessage(suggestion)">
					{{ suggestion }}
				</button>
			</div>

			<p v-if="errorMessage" class="assistant-error" role="status">
				{{ errorMessage }}
			</p>
			<form class="assistant-composer" @submit.prevent="sendMessage()">
				<label for="assistant-message" class="sr-only">输入问题</label>
				<textarea id="assistant-message" ref="composer" v-model="draft" rows="1" maxlength="1000" placeholder="问问博客、技术或生活记录…" :disabled="sending" @keydown="onComposerKeydown" />
				<button type="submit" aria-label="发送问题" :disabled="!draft.trim() || sending">
					<Icon name="ph:paper-plane-tilt-bold" />
				</button>
			</form>
			<p class="assistant-hint">
				{{ shortcutLabel }} + Enter 发送 · 回复会逐步出现
			</p>
		</section>
	</Transition>

	<button v-if="!props.embedded" type="button" class="assistant-launcher" :class="{ active: isOpen }" :aria-label="isOpen ? '收起小助手' : '打开小助手'" :title="isOpen ? '收起小助手' : '和小落聊聊'" :aria-expanded="isOpen" aria-controls="assistant-panel" @click="isOpen = !isOpen">
		<Icon :name="isOpen ? 'ph:x' : 'ph:chat-circle-dots'" aria-hidden="true" />
	</button>
</div>
</template>

<style lang="scss" scoped>
.assistant-widget {
	position: fixed;
	right: max(1rem, 4vw);
	bottom: max(1rem, 4vw);
	font-size: 0.8125rem;
	z-index: 110;

	&.embedded {
		position: relative;
		right: auto;
		bottom: auto;
		z-index: auto;
	}
}

.assistant-launcher {
	display: grid;
	place-items: center;
	width: 46px;
	height: 46px;
	min-height: 46px;
	padding: 0;
	border: 1px solid var(--c-text-1);
	border-radius: 50%;
	box-shadow: 0 5px 18px var(--c-bg-soft);
	background: var(--c-bg-1);
	color: var(--c-text-1);
	transition: color 0.18s, border-color 0.18s, background 0.18s, transform 0.18s;

	&:hover, &.active {
		border-color: var(--c-primary);
		background: var(--c-primary);
		color: var(--c-bg-1);
		transform: translateY(-2px);
	}

	.iconify { font-size: 1.2rem; }
}

.assistant-panel {
	display: flex;
	flex-direction: column;
	position: absolute;
	overflow: hidden;
	right: 0;
	bottom: calc(100% + 0.8rem);
	width: min(390px, calc(100vw - 2rem));
	max-height: min(650px, calc(100vh - 7rem));
	border: 1px solid var(--c-border-light);
	border-radius: 2px;
	box-shadow: 0 16px 45px var(--c-bg-soft);
	background: var(--c-bg-1);

	.embedded & {
		position: relative;
		right: auto;
		bottom: auto;
		width: 100%;
		max-height: none;
		border-radius: 0;
		box-shadow: none;
	}
}

.assistant-panel-header {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 1rem;
	padding: 0.9rem 1rem;
	border-bottom: 1px solid var(--c-border);
	background: var(--c-bg-2);
}

.assistant-heading {
	display: flex;
	align-items: center;
	gap: 0.7rem;
	min-width: 0;

	h2 {
		font-family: var(--font-serif);
		font-size: 1rem;
		font-weight: 600;
	}

	p {
		overflow: hidden;
		margin-top: 0.2rem;
		font-size: 0.6875rem;
		white-space: nowrap;
		text-overflow: ellipsis;
		color: var(--c-text-2);
	}
}

.assistant-avatar {
	display: grid;
	flex-shrink: 0;
	place-items: center;
	width: 2.2rem;
	height: 2.2rem;
	border: 1px solid var(--c-primary);
	border-radius: 50%;
	color: var(--c-primary);
}

.assistant-header-actions {
	display: flex;
	gap: 0.2rem;

	button {
		padding: 0.35rem;
		color: var(--c-text-2);
		transition: color 0.15s;

		&:hover { color: var(--c-primary); }
	}
}

.assistant-messages {
	flex: 1;
	overflow-y: auto;
	min-height: 150px;
	max-height: 355px;
	padding: 1rem;
	background: var(--c-bg-1);

	.embedded & { max-height: 420px; }
}

.assistant-message {
	display: flex;
	margin-bottom: 0.75rem;

	&.is-user { justify-content: flex-end; }
	&:last-child { margin-bottom: 0; }
}

.message-bubble {
	min-width: 2.5rem;
	max-width: 86%;
	padding: 0.65rem 0.8rem;
	border: 1px solid var(--c-border);
	border-radius: 2px;
	line-height: 1.75;
	white-space: pre-wrap;

	.is-user & {
		border-color: var(--c-primary);
		background: var(--c-primary);
		color: var(--c-bg-1);
	}
}

.message-cursor {
	margin-left: 0.15rem;
	color: var(--c-primary);
	animation: assistant-cursor 0.8s steps(1) infinite;
}

.message-thinking {
	display: flex;
	align-items: center;
	gap: 0.2rem;
	min-height: 1.75em;

	span {
		width: 4px;
		height: 4px;
		border-radius: 50%;
		background: var(--c-text-3);
		animation: assistant-blink 1s infinite alternate;
	}

	span:nth-child(2) { animation-delay: 0.2s; }
	span:nth-child(3) { animation-delay: 0.4s; }
}

.message-links {
	display: flex;
	flex-wrap: wrap;
	gap: 0.5rem 0.9rem;
	margin-top: 0.65rem;
	padding-top: 0.55rem;
	border-top: 1px solid currentcolor;
	font-size: 0.6875rem;

	a {
		display: inline-flex;
		align-items: center;
		gap: 0.2rem;
		text-decoration: underline;
		color: var(--c-primary);
		text-underline-offset: 0.2em;
	}

	.is-user & a { color: var(--c-bg-1); }
}

.assistant-suggestions {
	display: flex;
	flex-wrap: wrap;
	gap: 0.45rem;
	padding: 0.75rem 1rem 0.2rem;
	border-top: 1px solid var(--c-border);

	span {
		width: 100%;
		font-size: 0.6875rem;
		color: var(--c-text-2);
	}

	button {
		padding: 0.38rem 0.55rem;
		border: 1px solid var(--c-border-light);
		font-size: 0.6875rem;
		line-height: 1.4;
		text-align: left;
		color: var(--c-text-2);
		transition: border-color 0.15s, color 0.15s;

		&:hover {
			border-color: var(--c-primary);
			color: var(--c-primary);
		}
	}
}

.assistant-composer {
	display: flex;
	align-items: flex-end;
	gap: 0.5rem;
	padding: 0.75rem 1rem 0.35rem;
	border-top: 1px solid var(--c-border);

	textarea {
		flex: 1;
		min-height: 38px;
		max-height: 100px;
		padding: 0.55rem 0.65rem;
		border: 1px solid var(--c-border-light);
		border-radius: 2px;
		outline: none;
		font-size: 0.8125rem;
		line-height: 1.5;
		resize: vertical;

		&:focus { border-color: var(--c-primary); }
	}

	> button {
		display: grid;
		place-items: center;
		width: 38px;
		height: 38px;
		border: 1px solid var(--c-primary);
		background: var(--c-primary);
		color: var(--c-bg-1);

		&:disabled {
			opacity: 0.35;
			cursor: not-allowed;
		}
	}
}

.assistant-hint {
	padding: 0 1rem 0.7rem;
	font-size: 0.625rem;
	text-align: right;
	color: var(--c-text-3);
}

.assistant-error {
	padding: 0.55rem 1rem 0;
	font-size: 0.6875rem;
	color: var(--c-text-2);
}

.assistant-typing {
	display: flex;
	align-items: center;
	gap: 0.35rem;
	padding: 0.2rem 0 0;
	font-size: 0.6875rem;
	color: var(--c-text-2);

	.iconify { color: var(--c-primary); }
}

@keyframes assistant-blink { to { opacity: 0.2; } }

@keyframes assistant-cursor { 50% { opacity: 0; } }

.assistant-panel-enter-active, .assistant-panel-leave-active { transition: opacity 0.18s, transform 0.18s; }

.assistant-panel-enter-from, .assistant-panel-leave-to {
	opacity: 0;
	transform: translateY(8px);
}
.assistant-status-enter-active, .assistant-status-leave-active { transition: opacity 0.16s; }
.assistant-status-enter-from, .assistant-status-leave-to { opacity: 0; }

.sr-only {
	position: absolute;
	overflow: hidden;
	width: 1px;
	height: 1px;
	padding: 0;
	border: 0;
	white-space: nowrap;
	clip: rect(0, 0, 0, 0);
}

@media (max-width: 1080px) {
	.assistant-widget:not(.embedded) { bottom: max(5.75rem, 10vh); }
}

@media (max-width: 640px) {
	.assistant-widget:not(.embedded) {
		right: 1rem;
		bottom: calc(5rem + env(safe-area-inset-bottom));
	}

	.assistant-panel { max-height: calc(100dvh - 9rem - env(safe-area-inset-bottom)); }

	.assistant-launcher {
		width: 44px;
		height: 44px;
		min-height: 44px;
	}
}
</style>
