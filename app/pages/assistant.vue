<script setup lang="ts">
import assistantConfig from '~~/assistant.config'

useSeoMeta({
	title: 'AI 小助手',
	description: assistantConfig.subtitle,
})

const layoutStore = useLayoutStore()
layoutStore.setAside([])

function askAssistant(message: string) {
	if (import.meta.client) {
		document.dispatchEvent(new CustomEvent('assistant:open', { detail: { message } }))
	}
}
</script>

<template>
<div class="page-view">
	<div class="mobile-only">
		<ZhiluHeader to="/" />
	</div>
	<div class="editorial-page assistant-page">
		<EditorialHeader label="小助手" :title="assistantConfig.name" :description="assistantConfig.subtitle">
			<template #meta>
				把问题写下来，慢慢聊
			</template>
		</EditorialHeader>

		<section class="assistant-intro" aria-labelledby="assistant-intro-title">
			<div class="section-caption">
				<h2 id="assistant-intro-title">
					随时提问
				</h2>
				<span>博客 · 技术 · 生活</span>
			</div>
			<div class="assistant-intro-body">
				<div class="assistant-mark" aria-hidden="true">
					<Icon name="ph:chat-circle-dots" />
				</div>
				<div>
					<p>{{ assistantConfig.welcome }}</p>
					<p class="assistant-note">
						我会先理解你的问题，再把答案逐步写出来；整理好的博客内容会作为回答参考。
					</p>
				</div>
			</div>
			<div class="suggestion-grid" aria-label="快捷提问">
				<button v-for="suggestion in assistantConfig.suggestions" :key="suggestion" type="button" @click="askAssistant(suggestion)">
					{{ suggestion }} <Icon name="ph:arrow-up-right" aria-hidden="true" />
				</button>
			</div>
		</section>

		<section class="assistant-guide" aria-labelledby="assistant-guide-title">
			<div class="section-caption">
				<h2 id="assistant-guide-title">
					你可以问
				</h2>
				<span>{{ assistantConfig.templates.length }} 个参考主题</span>
			</div>
			<ul class="guide-list">
				<li v-for="template in assistantConfig.templates" :key="template.id">
					<span class="guide-index">{{ String(assistantConfig.templates.indexOf(template) + 1).padStart(2, '0') }}</span>
					<div>
						<h3>{{ template.question }}</h3>
						<p>{{ template.answer }}</p>
					</div>
				</li>
			</ul>
		</section>
	</div>
</div>
</template>

<style lang="scss" scoped>
.assistant-page { padding-bottom: 3rem; }

.section-caption {
	display: flex;
	align-items: baseline;
	justify-content: space-between;
	gap: 1rem;
	padding: 0.85rem 0;
	border-bottom: 1px solid var(--c-border-light);
	font-size: 0.6875rem;
	letter-spacing: 0.06em;
	color: var(--c-text-2);

	h2 {
		font-size: 0.75rem;
		font-weight: 500;
		color: var(--c-text-1);
	}
}

.assistant-intro { padding-top: 1.25rem; }

.assistant-intro-body {
	display: grid;
	grid-template-columns: 3.25rem minmax(0, 1fr);
	gap: 1.25rem;
	padding: 2rem 0 1.75rem;
	font-size: 0.9375rem;
	line-height: 1.9;
}

.assistant-mark {
	display: grid;
	place-items: center;
	width: 3.25rem;
	height: 3.25rem;
	border: 1px solid var(--c-primary);
	border-radius: 50%;
	font-size: 1.5rem;
	color: var(--c-primary);
}

.assistant-note {
	margin-top: 0.8rem;
	font-size: 0.75rem;
	color: var(--c-text-2);
}

.suggestion-grid {
	display: grid;
	grid-template-columns: repeat(3, minmax(0, 1fr));
	gap: 0.75rem;
	padding-bottom: 2.5rem;

	button {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 0.75rem;
		min-height: 74px;
		padding: 0.9rem;
		border: 1px solid var(--c-border-light);
		font-size: 0.75rem;
		line-height: 1.65;
		text-align: left;
		transition: border-color 0.15s, color 0.15s, background 0.15s;

		&:hover {
			border-color: var(--c-primary);
			background: var(--c-bg-2);
			color: var(--c-primary);
		}
	}
}

.guide-list {
	li {
		display: grid;
		grid-template-columns: 2rem minmax(0, 1fr);
		gap: 1rem;
		padding: 1.25rem 0;
		border-bottom: 1px solid var(--c-border);
	}

	h3 {
		font-family: var(--font-serif);
		font-size: 0.95rem;
		font-weight: 500;
	}

	p {
		margin-top: 0.45rem;
		font-size: 0.75rem;
		line-height: 1.8;
		color: var(--c-text-2);
	}
}

.guide-index {
	padding-top: 0.1rem;
	font-family: var(--font-monospace);
	font-size: 0.6875rem;
	color: var(--c-primary);
}

@media (max-width: 640px) {
	.assistant-intro-body {
		grid-template-columns: 2.5rem minmax(0, 1fr);
		gap: 1rem;
		padding-top: 1.5rem;
	}

	.assistant-mark {
		width: 2.5rem;
		height: 2.5rem;
		font-size: 1.2rem;
	}

	.suggestion-grid { grid-template-columns: 1fr; }
}
</style>
