<script setup lang="ts">
const appConfig = useAppConfig()
useSeoMeta({
	title: '每日早报 · 阅闻',
	description: '每日早报，花一点时间，看看今天的世界。',
	ogImage: appConfig.author.avatar,
})

useLayoutStore().setAside(['weather'])
const { zaobao, zaobaoLoading, zaobaoError, zaobaoStale, refreshZaobao } = useNews()
const dateFormatter = new Intl.DateTimeFormat('zh-CN', {
	timeZone: 'Asia/Shanghai',
	year: 'numeric',
	month: 'long',
	day: 'numeric',
	weekday: 'long',
})
const contentDate = computed(() => zaobao.value ? new Date(`${zaobao.value.date}T12:00:00+08:00`) : null)
const displayDate = computed(() => contentDate.value ? dateFormatter.format(contentDate.value) : '')
const editionDate = computed(() => zaobao.value?.date.slice(5).replace('-', '.') ?? '')
const editionYear = computed(() => zaobao.value?.date.slice(0, 4) ?? '')
const editionWeekday = computed(() => contentDate.value ? dateFormatter.formatToParts(contentDate.value).find(part => part.type === 'weekday')?.value : '')
</script>

<template>
<div class="page-view">
	<div class="mobile-only">
		<ZhiluHeader to="/" />
	</div>
	<section class="news-page" aria-labelledby="news-title" :aria-busy="zaobaoLoading">
		<header class="news-header">
			<div class="masthead-meta">
				<p>{{ appConfig.author.name }} <span aria-hidden="true">/</span> 阅闻</p>
				<span>每日一读</span>
			</div>
			<div class="masthead">
				<div class="masthead-title">
					<h1 id="news-title">
						每日早报<span class="title-period">。</span>
					</h1>
					<p>花一点时间，看看今天的世界。</p>
				</div>
				<time v-if="zaobao" class="edition" :datetime="zaobao.date" :aria-label="displayDate">
					<span class="edition-date">{{ editionDate }}</span>
					<span class="edition-detail">{{ editionYear }} <span aria-hidden="true">/</span> {{ editionWeekday }}</span>
				</time>
			</div>
		</header>

		<div class="briefing-toolbar">
			<h2>今日速览 <span v-if="zaobao" class="news-count">{{ zaobao.news.length }} 则</span></h2>
			<button class="refresh-button" :disabled="zaobaoLoading" @click="refreshZaobao">
				<Icon name="ph:arrow-clockwise" aria-hidden="true" />
				{{ zaobaoLoading ? '更新中…' : '更新早报' }}
			</button>
		</div>
		<p v-if="zaobaoError" class="news-notice" role="status">
			{{ zaobaoError }}
		</p>
		<p v-else-if="zaobaoStale" class="news-notice" role="status">
			当前显示已保存的 {{ zaobao?.date }} 早报。
		</p>
		<div v-if="!zaobao" class="news-placeholder" role="status">
			<p>{{ zaobaoLoading ? '正在取回今日早报…' : '暂时没有可读的早报。' }}</p>
			<button v-if="!zaobaoLoading" class="refresh-button" @click="refreshZaobao">
				再试一次 <Icon name="ph:arrow-right" aria-hidden="true" />
			</button>
		</div>
		<article v-else class="briefing" aria-label="早报正文">
			<ol v-if="zaobao.news.length" class="briefing-list" role="list">
				<li v-for="(item, index) in zaobao.news" :key="`${zaobao.date}-${index}`" :class="{ 'is-lead': index === 0 }">
					<span class="news-number" aria-hidden="true">{{ String(index + 1).padStart(2, '0') }}</span>
					<p>{{ item }}</p>
				</li>
			</ol>
			<p v-else class="news-placeholder" role="status">
				这一期还没有新闻内容，请稍后更新。
			</p>
			<section v-if="zaobao.tip" class="daily-note" aria-label="每日一句">
				<h2>每日一句</h2>
				<blockquote>{{ zaobao.tip }}</blockquote>
			</section>
			<footer class="briefing-source">
				<div>
					<span class="source-label">本期来源</span>
					<a :href="zaobao.sourceUrl" target="_blank" rel="noopener noreferrer">{{ zaobao.source }} <Icon name="ph:arrow-up-right" aria-hidden="true" /></a>
				</div>
				<time :datetime="zaobao.date">{{ zaobao.date }}</time>
			</footer>
		</article>
	</section>
</div>
</template>

<style lang="scss" scoped>
.news-page {
	width: 100%;
	max-width: 800px;
	margin: 2.5rem auto 2rem;
	padding: 0 1.5rem;
	color: var(--c-text-1);
}

.news-header {
	border-top: 2px solid var(--c-text-1);
	border-bottom: 1px solid var(--c-text-1);
}

.masthead-meta {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 1rem;
	padding-top: 0.85rem;
	font-size: 0.6875rem;
	letter-spacing: 0.08em;
	color: var(--c-text-2);

	p { margin: 0; }

	p span {
		margin: 0 0.6rem;
		color: var(--c-text-3);
	}
}

.masthead {
	display: flex;
	align-items: flex-end;
	justify-content: space-between;
	gap: 1.5rem;
	padding: 2rem 0 1.8rem;
}

.masthead-title {
	h1 {
		margin: 0;
		font-family: var(--font-serif);
		font-size: clamp(2.25rem, 4vw, 3rem);
		font-weight: 600;
		letter-spacing: 0.05em;
		line-height: 1.3;
		white-space: nowrap;
		color: var(--c-text);
	}

	p {
		margin: 1rem 0 0;
		font-size: 0.8125rem;
		letter-spacing: 0.04em;
		line-height: 1.7;
		color: var(--c-text-2);
	}
}

.title-period { color: var(--c-primary); }

.edition {
	display: flex;
	flex-direction: column;
	flex-shrink: 0;
	gap: 0.65rem;
	padding-bottom: 0.15rem;
	text-align: right;
}

.edition-date {
	font-family: var(--font-serif);
	font-size: 2.5rem;
	font-weight: 500;
	font-variant-numeric: tabular-nums;
	letter-spacing: -0.04em;
	line-height: 1;
}

.edition-detail {
	font-size: 0.6875rem;
	letter-spacing: 0.04em;
	white-space: nowrap;
	color: var(--c-text-2);

	span { margin: 0 0.4rem; }
}

.briefing-toolbar {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 1rem;
	padding: 0.8rem 0;
	border-bottom: 1px solid var(--c-border-light);

	h2 {
		display: flex;
		align-items: baseline;
		gap: 0.75rem;
		margin: 0;
		font-size: 0.75rem;
		font-weight: 500;
		letter-spacing: 0.06em;
	}
}

.news-count {
	font-size: 0.625rem;
	font-weight: 400;
	letter-spacing: 0;
	color: var(--c-text-2);
}

.refresh-button {
	display: inline-flex;
	flex-shrink: 0;
	align-items: center;
	justify-content: center;
	gap: 0.4rem;
	min-height: 36px;
	padding: 0.25rem 0;
	border: 0;
	background: none;
	font: inherit;
	font-size: 0.6875rem;
	color: var(--c-text-2);
	transition: color 0.2s;
	cursor: pointer;

	&:hover:not(:disabled) { color: var(--c-primary); }

	&:disabled {
		opacity: 0.6;
		cursor: wait;
	}

	.iconify { font-size: 0.875rem; }
}

.news-notice {
	margin: 1rem 0 0;
	padding-left: 0.75rem;
	border-left: 2px solid var(--c-primary);
	font-size: 0.75rem;
	line-height: 1.8;
	color: var(--c-text-2);
}

.news-placeholder {
	padding: 3.5rem 0;
	font-size: 0.8125rem;
	line-height: 1.8;
	text-align: center;
	color: var(--c-text-2);

	p { margin: 0 0 0.75rem; }
}

.briefing-list {
	margin: 0;
	padding: 0;
	list-style: none;

	li {
		display: grid;
		grid-template-columns: 2rem minmax(0, 1fr);
		gap: 1rem;
		padding: 1.35rem 0;
		border-bottom: 1px solid var(--c-border-light);
	}

	p {
		overflow-wrap: anywhere;
		margin: 0;
		font-size: 0.9375rem;
		line-height: 1.95;
	}

	.is-lead {
		padding: 1.65rem 0;

		p {
			font-family: var(--font-serif);
			font-size: 1.25rem;
			font-weight: 500;
			line-height: 1.8;
			color: var(--c-text);
		}

		.news-number { color: var(--c-primary); }
	}
}

.news-number {
	padding-top: 0.3rem;
	font-family: var(--font-monospace);
	font-size: 0.6875rem;
	font-variant-numeric: tabular-nums;
	line-height: 1.95;
	color: var(--c-text-2);
}

.daily-note {
	margin: 2.75rem 0 2.5rem;
	padding-left: 1.25rem;
	border-left: 2px solid var(--c-primary);

	h2 {
		margin: 0 0 0.9rem;
		font-size: 0.6875rem;
		font-weight: 400;
		letter-spacing: 0.1em;
		color: var(--c-text-2);
	}

	blockquote {
		margin: 0;
		font-family: var(--font-serif);
		font-size: 1.0625rem;
		line-height: 2;
	}
}

.briefing-source {
	display: flex;
	flex-wrap: wrap;
	align-items: baseline;
	justify-content: space-between;
	gap: 0.75rem 1.5rem;
	margin-top: 2rem;
	padding-top: 1rem;
	border-top: 1px solid var(--c-text-1);
	font-size: 0.6875rem;
	line-height: 1.8;
	color: var(--c-text-2);

	> div {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem 0.8rem;
	}

	a {
		color: inherit;
		transition: color 0.2s;

		&:hover { color: var(--c-primary); }
	}

	time { font-family: var(--font-monospace); }
}

.source-label { color: var(--c-text-2); }

:where(button, a):focus-visible {
	outline: 2px solid var(--c-primary);
	outline-offset: 4px;
}

@media (max-width: 640px) {
	.news-page {
		margin: 1.5rem auto;
		padding: 0 1.25rem;
	}

	.masthead {
		gap: 0.75rem;
		padding: 1.75rem 0 1.5rem;
	}

	.masthead-title {
		h1 { font-size: 2rem; }

		p {
			margin-top: 0.8rem;
			font-size: 0.6875rem;
			letter-spacing: 0;
		}
	}

	.edition { gap: 0.6rem; }
	.edition-date { font-size: 2rem; }

	.edition-detail {
		font-size: 0.5625rem;

		span { margin: 0 0.15rem; }
	}

	.briefing-list {
		li {
			grid-template-columns: 1.5rem minmax(0, 1fr);
			gap: 0.6rem;
			padding: 1.2rem 0;
		}

		p { font-size: 0.875rem; }

		.is-lead {
			padding: 1.4rem 0;

			p { font-size: 1.0625rem; }
		}
	}

	.daily-note {
		margin: 2rem 0;
		padding-left: 1rem;

		blockquote { font-size: 0.9375rem; }
	}
}

@media (max-width: 360px) {
	.masthead {
		flex-wrap: wrap;
		gap: 1.25rem;
	}

	.edition {
		flex-direction: row;
		align-items: baseline;
		gap: 0.65rem;
		text-align: left;
	}

	.edition-date { font-size: 1.25rem; }
}
</style>
