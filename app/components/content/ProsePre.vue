<script setup lang="ts">
const props = withDefaults(defineProps<{
	code?: string
	language?: string
	filename?: string
	highlights?: number[]
	meta?: string
	class?: string
}>(), {
	code: '',
	language: 'text', // Nuxt Content 已经做了此处理
	highlights: () => [],
})

interface CodeblockMeta {
	icon?: string
	wrap?: boolean
	[meta: string]: string | boolean | undefined
}

const meta = computed(() => {
	if (!props.meta)
		return {}

	return props.meta.split(' ').reduce((acc: CodeblockMeta, item) => {
		const [key, value] = item.split('=')
		acc[key!] = value ?? true
		return acc
	}, {})
})

const appConfig = useAppConfig()

const code = computed(() => props.code.trimEnd())
const rows = computed(() => code.value ? code.value.split('\n').length : 0)
const collapsible = computed(() => !meta.value.expand && rows.value > appConfig.content.codeblockCollapsibleRows)
const [isCollapsed, toggleCollapsed] = useToggle(collapsible.value)
const codeId = useId()

const icon = computed(() => meta.value.icon || getFileIcon(props.filename) || getLangIcon(props.language))
const isWrap = ref(meta.value.wrap)

const codeblock = useTemplateRef('codeblock')
const { copy, copied } = useCopy(codeblock)

const shikiStore = useShikiStore()
const rawHtml = ref(escapeHtml(code.value))

onMounted(async () => {
	rawHtml.value = await shikiStore.highlight(code.value, props.language)
})
</script>

<template>
<figure
	class="z-codeblock"
	:class="{ collapsed: collapsible && isCollapsed, collapsible }"
	:style="{ '--visible-rows': appConfig.content.codeblockCollapsibleRows }"
>
	<figcaption>
		<div class="code-label">
			<ClientOnly v-if="filename">
				<!-- 颜色偏好存储于客户端，可能水合不匹配 -->
				<Icon :class="{ 'icon-revert': icon.startsWith('catppuccin:') && $colorMode.value === 'light' }" :name="icon" />
			</ClientOnly>
			<Icon v-else name="ph:code" aria-hidden="true" />
			<span v-if="filename" class="filename" :title="filename">{{ filename }}</span>
			<span v-if="language" class="language" :class="{ 'with-filename': filename }">{{ language }}</span>
		</div>
		<div class="operations">
			<button type="button" :aria-pressed="!!isWrap" :aria-controls="codeId" @click="isWrap = !isWrap">
				<Icon name="ph:text-align-left" aria-hidden="true" />
				{{ isWrap ? '横向滚动' : '自动换行' }}
			</button>
			<button type="button" :class="{ copied }" @click="copy()">
				<Icon :name="copied ? 'ph:check' : 'ph:copy'" aria-hidden="true" />
				<span aria-live="polite">{{ copied ? '已复制' : '复制' }}</span>
			</button>
		</div>
	</figcaption>

	<pre
		:id="codeId"
		ref="codeblock"
		class="shiki scrollcheck-x"
		:class="[props.class, { wrap: isWrap }]"
		tabindex="0"
		:aria-label="`${language || '纯文本'}代码`"
		v-html="rawHtml"
	/>

	<button
		v-if="collapsible"
		class="toggle-btn"
		type="button"
		:aria-expanded="!isCollapsed"
		:aria-controls="codeId"
		:aria-label="isCollapsed ? '展开代码块' : '折叠代码块'"
		@click="toggleCollapsed()"
	>
		<Icon
			class="toggle-icon"
			:class="{ 'is-collapsed': isCollapsed }"
			name="ph:caret-up"
			aria-hidden="true"
		/>
		<span>{{ isCollapsed ? '展开代码' : '收起代码' }}</span>
		<span class="line-count">{{ rows }} 行</span>
	</button>
</figure>
</template>

<style lang="scss" scoped>
.z-codeblock {
	--code-line-height: 1.7;
	--code-surface: var(--c-bg-1);
	--code-toolbar: var(--c-bg-2);

	position: relative;
	overflow: clip;
	min-width: 0;
	border: 1px solid var(--c-border-light);
	border-radius: 2px;
	background-color: var(--code-surface);
	font-size: 0.8125rem;
	line-height: var(--code-line-height);

	&.collapsed pre {
		overflow: hidden;
		max-height: calc(var(--visible-rows) * var(--code-line-height) * 1em + 2.25rem);
		mask-image: linear-gradient(to top, transparent, #000 3.5rem);
		animation: none;
	}
}

figcaption {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	justify-content: space-between;
	gap: 0.25rem 0.75rem;
	padding: 0.25rem 0.875rem;
	border-bottom: 1px solid var(--c-border);
	background-color: var(--code-toolbar);
	font-size: 0.6875rem;
	line-height: 1.5;
	color: var(--c-text-2);
}

.code-label {
	display: flex;
	flex: 1 1 8rem;
	align-items: center;
	gap: 0.6rem;
	min-width: 0;
	min-height: 2.25rem;

	> .icon {
		font-size: 1rem;
		color: var(--c-primary);
	}
}

.filename {
	overflow: hidden;
	min-width: 0;
	font-family: var(--font-monospace);
	white-space: nowrap;
	text-overflow: ellipsis;
}

.language {
	flex-shrink: 0;
	font-family: var(--font-monospace);
	font-size: 0.625rem;
	letter-spacing: 0.06em;
	text-transform: uppercase;

	&.with-filename {
		padding-left: 0.6rem;
		border-left: 1px solid var(--c-border-light);
	}
}

.operations {
	display: flex;
	flex-shrink: 0;
	gap: 0.25rem;
	margin-left: auto;

	> button {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.35rem;
		min-height: 2.25rem;
		padding: 0.25rem 0.5rem;
		border-radius: 2px;
		white-space: nowrap;
		transition: color 0.2s, background-color 0.2s;

		&:hover,
		&[aria-pressed="true"],
		&.copied {
			background-color: var(--c-primary-soft);
			color: var(--c-primary);
		}
	}
}

pre {
	--left-offset: 4em;

	overflow: auto;
	max-width: 100%;
	padding: 1.125rem;
	padding-left: var(--left-offset);
	line-height: var(--code-line-height);
	scrollbar-width: thin;
	tab-size: 4;

	&:focus-visible {
		outline-offset: -3px;
	}

	&.wrap {
		overflow-wrap: anywhere;
		white-space: pre-wrap;
	}
}

:deep(.line) {
	display: inline-block;
	position: relative;
	min-width: 100%;
	vertical-align: top;

	&::before {
		content: attr(data-line);
		position: absolute;
		left: calc(-1 * var(--left-offset));
		width: calc(var(--left-offset) - 0.85rem);
		padding-right: 0.75rem;
		border-right: 1px solid var(--c-border);
		font-size: 0.75rem;
		text-align: right;
		color: var(--c-text-3);
		user-select: none;
	}

	&.highlight,
	&.highlighted {
		box-shadow: 0 0 0 0.2em var(--c-primary-soft);
		background-color: var(--c-primary-soft);

		&::before {
			color: var(--c-primary);
		}
	}
}

.toggle-btn {
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 0.5rem;
	width: 100%;
	min-height: 2.75rem;
	padding: 0.5rem 1rem;
	border-top: 1px solid var(--c-border);
	background-color: var(--code-toolbar);
	font-size: 0.6875rem;
	color: var(--c-text-2);
	transition: color 0.2s, background-color 0.2s;

	&:hover {
		background-color: var(--c-primary-soft);
		color: var(--c-primary);
	}

	&:focus-visible {
		outline-offset: -3px;
	}
}

.toggle-icon {
	transition: transform 0.2s;

	&.is-collapsed {
		transform: rotate(180deg);
	}
}

.line-count {
	padding-left: 0.5rem;
	border-left: 1px solid var(--c-border-light);
	font-family: var(--font-monospace);
}

.icon-revert {
	filter: invert(0.7) hue-rotate(180deg) saturate(4);
}

@media (max-width: $breakpoint-phone) {
	figcaption { padding-inline: 0.625rem; }

	.operations > button { min-height: 2.75rem; }

	pre {
		--left-offset: 3.5em;

		font-size: 0.75rem;
	}
}
</style>
