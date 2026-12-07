<script setup lang="ts">
const appConfig = useAppConfig()
useSeoMeta({
	title: '每日早报 - 60秒了解天下事',
	description: '每日精选热点新闻早报，60秒快速了解时事动态',
	ogImage: appConfig.author.avatar,
})

useLayoutStore().setAside(['weather'])
const { zaobao, zaobaoLoading, zaobaoError, zaobaoStale, refreshZaobao } = useNews()
const dateFormatter = new Intl.DateTimeFormat('zh-CN', { timeZone: 'Asia/Shanghai', month: 'long', day: 'numeric', weekday: 'long' })
const displayDate = computed(() => zaobao.value ? dateFormatter.format(new Date(`${zaobao.value.date}T12:00:00+08:00`)) : '')
</script>

<template>
<div class="page-view">
	<div class="mobile-only">
		<ZhiluHeader to="/" />
	</div>
	<section class="news-page" aria-labelledby="news-title" :aria-busy="zaobaoLoading">
		<header class="news-header">
			<div>
				<p class="news-eyebrow">
					60 秒，看看今天的世界
				</p>
				<h1 id="news-title">
					<Icon name="ph:sun-bold" /> 每日早报
				</h1>
				<time v-if="zaobao" :datetime="zaobao.date">{{ displayDate }}</time>
			</div>
			<button class="refresh-button" :disabled="zaobaoLoading" @click="refreshZaobao">
				<Icon name="ph:arrow-clockwise-bold" />
				{{ zaobaoLoading ? '更新中' : '刷新' }}
			</button>
		</header>

		<p v-if="zaobaoError" class="news-notice" role="status">
			{{ zaobaoError }}
		</p>
		<p v-else-if="zaobaoStale" class="news-notice" role="status">
			当前显示已保存的 {{ zaobao?.date }} 早报。
		</p>
		<div v-if="!zaobao && zaobaoLoading" class="news-placeholder" role="status">
			<Icon name="ph:newspaper-bold" />
			<p>正在整理今日早报…</p>
		</div>
		<article v-else-if="zaobao" class="briefing">
			<ol class="briefing-list">
				<li v-for="(item, index) in zaobao.news" :key="`${zaobao.date}-${index}`">
					{{ item }}
				</li>
			</ol>
			<p v-if="zaobao.tip" class="briefing-tip">
				{{ zaobao.tip }}
			</p>
			<footer class="briefing-source">
				<a :href="zaobao.sourceUrl" target="_blank" rel="noopener noreferrer">来源：{{ zaobao.source }} <Icon name="ph:arrow-up-right-bold" /></a>
				<span>内容日期 {{ zaobao.date }}</span>
			</footer>
		</article>
	</section>
</div>
</template>

<style lang="scss" scoped>
.news-page {
	margin: 1rem;
	color: var(--c-text-1);
}

.news-header {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 1rem;
	padding: 1.75rem;
	border: 1px solid var(--c-border);
	border-radius: 16px;
	background: linear-gradient(135deg, var(--c-bg-2), var(--c-bg-1));

	h1 {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin: 0.4rem 0 0.75rem;
		font-size: 1.8rem;
	}

	time {
		font-size: 0.9rem;
		color: var(--c-text-2);
	}
}

.news-eyebrow {
	margin: 0;
	font-size: 0.8rem;
	color: var(--c-text-2);
}

.refresh-button {
	display: inline-flex;
	flex-shrink: 0;
	align-items: center;
	gap: 0.35rem;
	padding: 0.6rem 0.8rem;
	border: 1px solid var(--c-border);
	border-radius: 8px;
	background: var(--c-bg-1);
	color: var(--c-text-1);
	cursor: pointer;

	&:disabled {
		opacity: 0.6;
		cursor: wait;
	}
}

.news-notice {
	padding: 0.8rem 1rem;
	border-radius: 8px;
	background: var(--c-bg-2);
	font-size: 0.85rem;
	color: var(--c-text-2);
}

.news-placeholder {
	padding: 4rem 1rem;
	text-align: center;
	color: var(--c-text-2);

	.iconify { font-size: 2rem; }
}

.briefing {
	margin-top: 1.25rem;
	padding: 0.5rem 1.75rem 1.5rem;
	border: 1px solid var(--c-border);
	border-radius: 16px;
	background: var(--c-bg-1);
}

.briefing-list {
	margin: 0;
	padding-left: 1.75rem;

	li {
		overflow-wrap: anywhere;
		padding: 1.1rem 0 1.1rem 0.5rem;
		line-height: 1.85;

		& + li { border-top: 1px solid var(--c-border); }

		&::marker {
			font-weight: 600;
			color: var(--c-text-2);
		}
	}
}

.briefing-tip {
	padding: 1rem;
	border-left: 3px solid var(--c-primary);
	border-radius: 4px;
	background: var(--c-bg-2);
	line-height: 1.7;
}

.briefing-source {
	display: flex;
	flex-wrap: wrap;
	justify-content: space-between;
	gap: 0.5rem;
	margin-top: 1.5rem;
	font-size: 0.75rem;
	color: var(--c-text-2);

	a { color: inherit; }
}

@media (max-width: 640px) {
	.news-page { margin: 0.75rem 0; }
	.news-header { padding: 1.25rem; }
	.briefing { padding: 0.25rem 1rem 1rem; }
}
</style>
