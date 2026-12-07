<script setup lang="ts">
import type { MountPlainShikiOptions } from 'plain-shiki'
import { createPlainShiki } from 'plain-shiki'

const props = withDefaults(defineProps<{
	prompt?: string | boolean
	code?: string
	lang?: string
}>(), {
	prompt: '$',
})

// prompt 传入空字符串会变成 true
const showPrompt = computed(() => props.prompt !== true)
const language = computed(() => props.lang ?? getPromptLanguage(props.prompt))

const showUndo = ref(false)
const codeInput = useTemplateRef('code-input')
const shikiStore = useShikiStore()

const { copy, copied } = useCopy(codeInput)

function undo() {
	if (!codeInput.value)
		return
	codeInput.value.textContent = props.code ?? ''
	// 触发 shiki 高亮
	codeInput.value.dispatchEvent(new Event('input'))
	showUndo.value = false
}

function beforeInput(event: InputEvent) {
	const { data, inputType } = event
	if (data?.includes('\n') || inputType === 'insertLineBreak') {
		event.preventDefault()
	}
}

function onInput(event: InputEvent) {
	showUndo.value = props.code !== (event.target as Element).textContent
}

onMounted(async () => {
	try {
		const shiki = await shikiStore.load()
		await shikiStore.loadLang(language.value)
		createPlainShiki(shiki).mount(
			codeInput.value!,
			shikiStore.getOptions(language.value) as MountPlainShikiOptions,
		)
	}
	catch {
		// Keep the original editable text and copy button usable if highlighting fails.
	}
})
</script>

<template>
<div class="copy">
	<span v-if="showPrompt" class="prompt">{{ prompt }}</span>

	<div
		ref="code-input"
		contenteditable="plaintext-only"
		class="code scrollcheck-x"
		role="textbox"
		:aria-label="typeof prompt === 'string' && prompt !== '$' ? prompt : '可编辑的复制内容'"
		spellcheck="false"
		@beforeinput="beforeInput($event as InputEvent)"
		@input="onInput($event as InputEvent)"
		v-text="code"
	/>

	<button v-if="showUndo" type="button" class="operation" aria-label="恢复原始内容" @click="undo">
		<Icon name="ph:arrow-u-up-left-bold" />
	</button>

	<button type="button" class="operation" :aria-label="copied ? '已复制' : '复制'" @click="copy()">
		<Icon :name="copied ? 'ph:check-bold' : 'ph:copy-bold'" />
	</button>
</div>
</template>

<style lang="scss" scoped>
.copy {
	display: flex;
	align-items: center;
	min-height: 3.25rem;
	border-bottom: 1px solid var(--c-border);
	font-family: var(--font-monospace);
	font-size: 0.75rem;
	line-height: 1.8;
	transition: border-color 0.15s;

	&:focus-within { border-color: var(--c-primary); }
}

.prompt {
	flex-shrink: 0;
	min-width: 4em;
	padding-right: 1rem;
	font-family: var(--font-family);
	font-size: 0.6875rem;
	color: var(--c-text-2);
}

.code {
	--fadeout-width: 3ch;
	--scrollbar-height: 4px;

	flex: 1;
	position: relative;
	overflow-x: auto;
	min-width: 0;
	padding: 0.75rem 0;
	outline: none;
	white-space: nowrap;
	scrollbar-color: auto;
	scrollbar-width: auto;

	&::-webkit-scrollbar {
		height: 4px;
		background-color: transparent;
	}
}

.operation {
	display: inline-flex;
	flex-shrink: 0;
	align-items: center;
	justify-content: center;
	width: 2.75rem;
	min-height: 44px;
	font-size: 1rem;
	color: var(--c-text-2);
	transition: color 0.15s;

	&:hover { color: var(--c-primary); }

	&:focus-visible {
		outline: 2px solid var(--c-primary);
		outline-offset: -4px;
	}
}
</style>
