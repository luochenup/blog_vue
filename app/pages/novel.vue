<script setup lang="ts">
import { toDate } from 'date-fns-tz'

useSeoMeta({
	title: '说说 · 生活手记',
	description: '落尘up 的生活手记：写下一些近况，留住工作与生活之间的片刻。',
})

const appConfig = useAppConfig()
const layoutStore = useLayoutStore()
layoutStore.setAside([])

interface LifeMoment {
	id: string
	title: string
	date: string
	location?: string
	tags: string[]
	image?: string
	video?: string[]
	content?: string
}

const pageSize = 4

function queryMoments(offset = 0) {
	return queryCollection('novel')
		.select('id', 'title', 'date', 'location', 'tags', 'image', 'video', 'content')
		.order('date', 'DESC')
		.order('id', 'ASC')
		.skip(offset)
		.limit(pageSize + 1)
		.all()
}

function createPage(items: LifeMoment[]) {
	return {
		items: items.slice(0, pageSize),
		hasMore: items.length > pageSize,
	}
}

// 只查询首屏需要的字段和记录，后续内容在用户展开时读取。
const { data: moments, error, pending, refresh } = await useAsyncData(
	'life_moments_paged',
	async () => createPage(await queryMoments()),
	{
		default: () => ({ items: [] as LifeMoment[], hasMore: false }),
		deep: false,
		lazy: true,
		getCachedData: (key, nuxtApp, context) => context.cause === 'initial'
			? nuxtApp.payload.data[key] ?? nuxtApp.static.data[key]
			: undefined,
	},
)

const momentsData = computed(() => moments.value.items)
const loadingMore = ref(false)
const loadMoreError = ref(false)

async function loadMore() {
	if (loadingMore.value || !moments.value.hasMore)
		return
	loadingMore.value = true
	loadMoreError.value = false
	try {
		const nextPage = createPage(await queryMoments(momentsData.value.length))
		moments.value = {
			items: [...momentsData.value, ...nextPage.items],
			hasMore: nextPage.hasMore,
		}
	}
	catch {
		loadMoreError.value = true
	}
	finally {
		loadingMore.value = false
	}
}

const dateFormatter = new Intl.DateTimeFormat('zh-CN', {
	year: 'numeric',
	month: 'long',
	day: 'numeric',
	timeZone: appConfig.timezone,
})
const stampFormatter = new Intl.DateTimeFormat('en-GB', {
	year: 'numeric',
	month: '2-digit',
	day: '2-digit',
	timeZone: appConfig.timezone,
})
const timeFormatter = new Intl.DateTimeFormat('zh-CN', {
	hour: '2-digit',
	minute: '2-digit',
	timeZone: appConfig.timezone,
})

function formatFullDate(date: string) {
	return dateFormatter.format(toDate(date, { timeZone: appConfig.timezone }))
}

function dateStamp(date: string) {
	const parts = stampFormatter.formatToParts(toDate(date, { timeZone: appConfig.timezone }))
	const part = (type: Intl.DateTimeFormatPartTypes) => parts.find(item => item.type === type)?.value
	return { day: part('day'), month: `${part('year')}.${part('month')}` }
}

function formatTime(date: string) {
	// 未填写时分的记录只显示日期，避免伪造发布时间。
	return /[T ]\d{2}:\d{2}/.test(date)
		? timeFormatter.format(toDate(date, { timeZone: appConfig.timezone }))
		: ''
}

// 查询已完成排序，一次遍历即可分组，无需再次排序或解析中文日期。
const dateGroups = computed(() => {
	const groups = new Map<string, LifeMoment[]>()
	for (const moment of momentsData.value) {
		const key = formatFullDate(moment.date)
		const group = groups.get(key)
		if (group)
			group.push(moment)
		else
			groups.set(key, [moment])
	}
	return groups
})

const { load: loadTwikoo, envId } = useTwikoo()
const openComments = ref<string | null>(null)
const commentError = ref(false)

// 保留旧的 Twikoo path，已有评论仍归属于原来的记录。
function generateCommentId(moment: LifeMoment) {
	return `${moment.title}-${moment.date}`.replace(/[^a-z0-9-]/gi, '-')
}

function commentContainerId(moment: LifeMoment) {
	return `moment-comments-${encodeURIComponent(moment.id).replace(/[^\w-]/g, '-')}`
}

async function initTwikoo(moment: LifeMoment) {
	commentError.value = false
	await nextTick()
	const container = document.getElementById(commentContainerId(moment))
	if (!container)
		return
	try {
		const twikoo = await loadTwikoo()
		if (!container.isConnected || openComments.value !== moment.id)
			return
		await twikoo.init({
			envId,
			el: `#${commentContainerId(moment)}`,
			path: `/novel/${generateCommentId(moment)}`,
		})
	}
	catch {
		if (openComments.value === moment.id)
			commentError.value = true
	}
}

function toggleComments(moment: LifeMoment) {
	if (openComments.value === moment.id) {
		openComments.value = null
		return
	}
	openComments.value = moment.id
	void initTwikoo(moment)
}

async function refreshData() {
	openComments.value = null
	loadMoreError.value = false
	await refresh()
}
</script>

<template>
<div class="moments-page">
	<header class="journal-header">
		<p class="journal-eyebrow">
			<span class="journal-mark" aria-hidden="true" />
			{{ appConfig.author.name }} <span class="eyebrow-divider" aria-hidden="true">/</span> 生活手记
		</p>
		<div class="journal-heading">
			<div>
				<h1>说说<span class="title-period">。</span></h1>
				<p class="journal-intro">
					工作之外，生活之中。
				</p>
			</div>
			<p class="journal-note">
				一些近况，几段随想，<br>还有路上的见闻。
			</p>
		</div>
		<div class="journal-rule" aria-hidden="true">
			<span />
		</div>
	</header>

	<section class="journal-entries" aria-label="生活记录" :aria-busy="pending || loadingMore">
		<div class="section-heading">
			<h2>近况与片刻</h2>
			<span>按时间，慢慢翻阅</span>
		</div>
		<p v-if="pending && momentsData.length" class="update-status" role="status">
			正在更新记录…
		</p>

		<div v-if="pending && !momentsData.length" class="journal-state" role="status">
			<p>正在翻开这些日常…</p>
		</div>
		<div v-else-if="error" class="journal-state" role="alert">
			<p>暂时没能载入这些记录。</p>
			<button type="button" class="journal-button" @click="refreshData">
				再试一次 <Icon name="ph:arrow-clockwise" />
			</button>
		</div>
		<div v-else-if="!momentsData.length" class="journal-state">
			<p>这里还没有留下记录。</p>
		</div>

		<div v-else class="moments-timeline">
			<div v-for="[dateKey, dateMoments] in dateGroups" :key="dateKey" class="date-group">
				<h3 class="date-heading">
					<time :datetime="dateMoments[0]!.date" :aria-label="dateKey">
						<span class="date-day">{{ dateStamp(dateMoments[0]!.date).day }}</span>
						<span class="date-month">{{ dateStamp(dateMoments[0]!.date).month }}</span>
					</time>
				</h3>
				<div class="moments-list">
					<article v-for="moment in dateMoments" :key="moment.id" class="moment-item" :aria-label="`${formatFullDate(moment.date)}的说说`">
						<header class="moment-header">
							<NuxtImg :src="appConfig.author.avatar" alt="" width="28" height="28" densities="1x 2x" loading="lazy" decoding="async" class="moment-avatar" />
							<span class="moment-author">{{ appConfig.author.name }}</span>
							<time v-if="formatTime(moment.date)" :datetime="moment.date" class="moment-time">{{ formatTime(moment.date) }}</time>
						</header>
						<p v-if="moment.content" class="moment-text">
							{{ moment.content }}
						</p>
						<figure v-if="moment.image" class="moment-image">
							<NuxtImg :src="moment.image" :alt="moment.title" loading="lazy" decoding="async" sizes="100vw sm:600px" class="moment-pic" />
						</figure>
						<div v-if="moment.video?.length" class="moment-videos">
							<video v-for="video in moment.video" :key="video" :src="video" :aria-label="moment.title" controls preload="none" playsinline>
								您的浏览器不支持视频播放。
							</video>
						</div>
						<div v-if="moment.tags?.length" class="moment-tags" aria-label="标签">
							<span v-for="tag in moment.tags" :key="tag"><span class="tag-hash">#</span>{{ tag }}</span>
						</div>
						<footer class="moment-footer">
							<span v-if="moment.location" class="moment-location"><Icon name="ph:map-pin" aria-hidden="true" />{{ moment.location }}</span>
							<button
								type="button"
								class="comments-toggle"
								:class="{ active: openComments === moment.id }"
								:aria-expanded="openComments === moment.id"
								:aria-controls="`${commentContainerId(moment)}-panel`"
								@click="toggleComments(moment)"
							>
								<Icon name="ph:chat-circle" aria-hidden="true" />{{ openComments === moment.id ? '收起评论' : '聊两句' }}
							</button>
						</footer>
						<section v-if="openComments === moment.id" :id="`${commentContainerId(moment)}-panel`" class="comments-panel" aria-label="评论">
							<div :id="commentContainerId(moment)" class="twikoo-container" aria-live="polite">
								<p v-if="!commentError">
									评论加载中…
								</p>
							</div>
							<button v-if="commentError" type="button" class="journal-button" @click="initTwikoo(moment)">
								评论暂时没能载入，点此重试
							</button>
						</section>
					</article>
				</div>
			</div>
		</div>
		<div v-if="moments.hasMore && !error" class="moments-more">
			<p v-if="loadMoreError" role="status">
				刚才没加载出来，再试一次吧。
			</p>
			<button type="button" class="journal-button" :disabled="loadingMore" @click="loadMore">
				{{ loadingMore ? '正在翻阅…' : '更早的说说' }} <Icon name="ph:arrow-down" aria-hidden="true" />
			</button>
		</div>
		<p v-else-if="momentsData.length && !error" class="journal-end" role="status">
			已经翻到最早的记录。
		</p>
	</section>
</div>
</template>

<style lang="scss" scoped>
.moments-page {
	width: 100%;
	max-width: 840px;
	margin: 2.75rem auto 1.5rem;
	padding: 0 1.5rem;
}

.journal-header {
	margin-bottom: 2.5rem;
}

.journal-eyebrow {
	display: flex;
	align-items: center;
	gap: 0.75rem;
	font-size: 0.75rem;
	letter-spacing: 0.04em;
	color: var(--c-text-2);
}

.journal-mark {
	width: 1.25rem;
	height: 2px;
	background: var(--c-primary);
}

.eyebrow-divider { color: var(--c-border-light); }

.journal-heading {
	display: flex;
	align-items: flex-end;
	justify-content: space-between;
	gap: 2rem;
	padding: 2.25rem 0 2rem;

	h1 {
		font-family: var(--font-serif);
		font-size: clamp(2.5rem, 4vw, 3.5rem);
		font-weight: 600;
		letter-spacing: 0.06em;
		line-height: 1.3;
		color: var(--c-text);
	}
}

.title-period { color: var(--c-primary); }

.journal-intro {
	margin-top: 0.9rem;
	font-family: var(--font-serif);
	font-size: 1rem;
	letter-spacing: 0.08em;
	color: var(--c-text-2);
}

.journal-note {
	padding-bottom: 0.15rem;
	font-size: 0.8125rem;
	line-height: 1.9;
	text-align: right;
	color: var(--c-text-2);
}

.journal-rule {
	height: 1px;
	background: var(--c-border-light);

	span {
		display: block;
		width: 2.5rem;
		height: 2px;
		background: var(--c-primary);
	}
}

.section-heading {
	display: flex;
	align-items: baseline;
	justify-content: space-between;
	gap: 1rem;
	margin-bottom: 1.75rem;

	h2 {
		font-size: 0.875rem;
		font-weight: 500;
		letter-spacing: 0.08em;
	}

	> span {
		font-size: 0.6875rem;
		color: var(--c-text-2);
	}
}

.date-group {
	display: grid;
	grid-template-columns: 72px minmax(0, 1fr);
	gap: 1.75rem;
	position: relative;
	padding-bottom: 1.75rem;

	&::before {
		content: "";
		position: absolute;
		top: 5.25rem;
		bottom: 0.75rem;
		left: 35px;
		width: 1px;
		background: var(--c-border);
	}

	&:last-child::before { display: none; }
}

.date-heading {
	padding-top: 0.875rem;
	font-weight: 400;
	text-align: center;

	time {
		display: flex;
		flex-direction: column;
		gap: 0.3rem;
	}
}

.date-day {
	font-family: var(--font-serif);
	font-size: 2.5rem;
	line-height: 1;
	color: var(--c-text-1);
}

.date-month {
	font-family: var(--font-monospace);
	font-size: 0.6875rem;
	color: var(--c-text-2);
}

.moments-list {
	display: flex;
	flex-direction: column;
	gap: 1rem;
	min-width: 0;
}

.moment-item {
	overflow-wrap: anywhere;
	min-width: 0;
	padding: 1.5rem 1.75rem 0.75rem;
	border: 1px solid var(--c-border);
	border-radius: 12px;
	background: var(--c-bg);
}

.moment-header {
	display: flex;
	align-items: center;
	gap: 0.625rem;
	margin-bottom: 1.25rem;
	font-size: 0.75rem;
}

.moment-avatar {
	flex-shrink: 0;
	width: 28px;
	height: 28px;
	border-radius: 50%;
	object-fit: cover;
}

.moment-author { font-weight: 500; }

.moment-time {
	margin-left: auto;
	font-family: var(--font-monospace);
	font-size: 0.6875rem;
	color: var(--c-text-2);
}

.moment-text {
	margin-bottom: 1.25rem;
	font-size: 0.9375rem;
	line-height: 1.9;
	white-space: pre-wrap;
}

.moment-image, .moment-videos {
	margin: 0 0 1.25rem;

	img, video {
		display: block;
		width: auto;
		max-width: 100%;
		max-height: 540px;
		border-radius: 6px;
		background: var(--c-bg-2);
		object-fit: contain;
	}

	video {
		width: 100%;
		aspect-ratio: 16 / 9;
	}
}

.moment-videos {
	display: grid;
	gap: 1rem;
}

.moment-tags {
	display: flex;
	flex-wrap: wrap;
	gap: 0.35rem 0.875rem;
	margin-bottom: 1rem;
	font-size: 0.6875rem;
	line-height: 1.8;
	color: var(--c-text-2);
}

.tag-hash {
	margin-right: 0.15em;
	color: var(--c-primary);
}

.moment-footer {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	justify-content: space-between;
	gap: 0.5rem 1rem;
	min-height: 2.5rem;
	border-top: 1px solid var(--c-border);
	font-size: 0.6875rem;
	color: var(--c-text-2);
}

.moment-location, .comments-toggle {
	display: inline-flex;
	align-items: center;
	gap: 0.35rem;
	line-height: 1.5;

	.iconify { font-size: 0.9375rem; }
}

.comments-toggle {
	min-height: 2.5rem;
	margin-left: auto;
	transition: color 0.15s;

	&:hover, &.active { color: var(--c-primary); }
}

.comments-panel {
	padding: 1.25rem 0 0.75rem;
	border-top: 1px solid var(--c-border);
	font-size: 0.8125rem;

	:deep(.tk-input) { font-family: var(--font-family); }

	:deep(.tk-main) { min-width: 0; }

	:deep(.tk-content) {
		overflow-wrap: anywhere;

		img { max-width: 100%; }
	}

	:deep(.tk-admin-container) {
		position: fixed;
		z-index: 1;
	}
}

.journal-state {
	padding: 4rem 1rem;
	text-align: center;
	color: var(--c-text-2);

	p { margin-bottom: 1.25rem; }
}

.update-status {
	margin-bottom: 1rem;
	font-size: 0.75rem;
	color: var(--c-text-2);
}

.moments-more, .journal-end {
	margin: 0.75rem 0 1.75rem 6.25rem;
	text-align: center;
}

.moments-more > p {
	margin-bottom: 0.75rem;
	font-size: 0.8125rem;
	color: var(--c-text-2);
}

.journal-button {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	gap: 0.75rem;
	min-height: 44px;
	padding: 0.65rem 1.25rem;
	border: 1px solid var(--c-border-light);
	border-radius: 6px;
	font-size: 0.8125rem;
	transition: border-color 0.15s, color 0.15s;

	&:hover {
		border-color: var(--c-primary);
		color: var(--c-primary);
	}

	&:disabled {
		opacity: 0.6;
		cursor: wait;
	}
}

.journal-end {
	font-size: 0.6875rem;
	color: var(--c-text-2);
}

button:focus-visible {
	outline: 2px solid var(--c-primary);
	outline-offset: 4px;
}

@media (max-width: 640px) {
	.moments-page {
		margin-top: 1.75rem;
		padding: 0;
	}

	.journal-header { margin-bottom: 2rem; }

	.journal-heading {
		align-items: flex-start;
		gap: 1.25rem;
		padding: 1.75rem 0;
	}

	.journal-intro {
		font-size: 0.875rem;
		letter-spacing: 0.04em;
	}

	.journal-note {
		padding-top: 0.5rem;
		font-size: 0.6875rem;
	}

	.date-group {
		grid-template-columns: minmax(0, 1fr);
		gap: 0.75rem;
		padding-bottom: 1.5rem;

		&::before { display: none; }
	}

	.date-heading {
		padding: 0;

		time {
			flex-direction: row;
			align-items: baseline;
			gap: 0.625rem;
		}
	}

	.date-day { font-size: 1.75rem; }

	.moment-item { padding: 1.25rem 1.25rem 0.5rem; }

	.moment-header { margin-bottom: 1rem; }

	.moment-text { font-size: 0.9375rem; }

	.moments-more, .journal-end { margin-left: 0; }
}

@media (max-width: 360px) {
	.journal-heading { flex-direction: column; }
	.journal-note { text-align: left; }
}
</style>
