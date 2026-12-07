<script setup lang="ts">
import { toDate } from 'date-fns-tz'

useSeoMeta({
	title: '朋友圈生活',
	description: '记录日常生活的点点滴滴',
})

const appConfig = useAppConfig()
const layoutStore = useLayoutStore()
layoutStore.setAside(['blog-stats', 'blog-log'])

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
const timeFormatter = new Intl.DateTimeFormat('zh-CN', {
	hour: '2-digit',
	minute: '2-digit',
	timeZone: appConfig.timezone,
})

function formatFullDate(date: string) {
	return dateFormatter.format(toDate(date, { timeZone: appConfig.timezone }))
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
	<!-- 顶部横幅 -->
	<div class="moments-banner">
		<!-- 装饰性背景元素 -->
		<div class="banner-decoration">
			<div class="decoration-circle circle-1" />
			<div class="decoration-circle circle-2" />
			<div class="decoration-circle circle-3" />
			<div class="decoration-icon icon-1">
				<svg viewBox="0 0 24 24" fill="currentColor">
					<path d="M17 1.01L7 1c-1.1 0-2 .9-2 2v18c0 1.1.9 2 2 2h10c1.1 0 2-.9 2-2V3c0-1.1-.9-1.99-2-1.99zM17 19H7V5h10v14z" />
				</svg>
			</div>
			<div class="decoration-icon icon-2">
				<svg viewBox="0 0 24 24" fill="currentColor">
					<path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
				</svg>
			</div>
			<div class="decoration-icon icon-3">
				<svg viewBox="0 0 24 24" fill="currentColor">
					<path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
				</svg>
			</div>
			<div class="decoration-icon icon-4">
				<svg viewBox="0 0 24 24" fill="currentColor">
					<path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.94-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z" />
				</svg>
			</div>
		</div>

		<div class="banner-content">
			<h1 class="banner-title">
				朋友圈生活
			</h1>
			<p class="banner-subtitle">
				记录生活的每一个精彩瞬间
			</p>
		</div>
	</div>

	<!-- 朋友圈动态列表 -->
	<div class="moments-content">
		<!-- 加载状态 -->
		<div v-if="pending && momentsData.length === 0" class="moments-loading">
			<div class="loading-spinner" />
			<div class="loading-text">
				正在加载生活记录...
			</div>
		</div>

		<!-- 部分加载状态（有缓存数据但正在更新） -->
		<div v-if="pending && momentsData.length > 0" class="moments-updating">
			<div class="updating-indicator">
				<div class="updating-spinner" />
				<span class="updating-text">正在更新数据...</span>
			</div>
		</div>

		<!-- 错误状态 -->
		<div v-else-if="error" class="moments-error">
			<div class="error-icon">
				⚠️
			</div>
			<div class="error-text">
				加载失败
			</div>
			<div class="error-hint">
				请刷新页面重试
			</div>
			<button class="error-retry-btn" @click="refreshData">
				重新加载
			</button>
		</div>

		<!-- 空状态 -->
		<div v-else-if="!pending && dateGroups.size === 0" class="moments-empty">
			<div class="empty-icon">
				📱
			</div>
			<div class="empty-text">
				还没有生活记录
			</div>
			<div class="empty-hint">
				在 <code>content/novel/</code> 目录下创建朋友圈生活记录
			</div>
		</div>

		<div v-else-if="momentsData.length" class="moments-timeline">
			<div
				v-for="[dateKey, dateMoments] in dateGroups"
				:key="dateKey"
				class="date-group"
			>
				<div class="moments-list">
					<article
						v-for="moment in dateMoments"
						:key="moment.id"
						class="moment-item"
					>
						<!-- 头像和用户信息区域 -->
						<div class="moment-avatar">
							<div class="avatar-circle">
								<NuxtImg
									src="/img/avatar.png"
									alt="落尘up"
									width="48"
									height="48"
									densities="1x 2x"
									loading="lazy"
									decoding="async"
									class="avatar-image"
								/>
							</div>
						</div>

						<!-- 主要内容区域 -->
						<div class="moment-main">
							<!-- 头部信息行 - 用户名 -->
							<div class="moment-header">
								<span class="moment-author">落尘up</span>
								<span class="author-badge">
									<svg class="check-icon" viewBox="0 0 24 24" width="12" height="12">
										<path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" stroke="currentColor" stroke-width="2" fill="none" />
									</svg>
									认证
								</span>
							</div>

							<!-- 动态内容 -->
							<div class="moment-content">
								<!-- 直接显示内容，不显示标题和描述 -->
								<div v-if="moment.content" class="moment-text">
									{{ moment.content }}
								</div>

								<!-- 图片展示 -->
								<div v-if="moment.image" class="moment-image">
									<NuxtImg
										:src="moment.image"
										:alt="moment.title"
										loading="lazy"
										decoding="async"
										sizes="100vw sm:600px"
										class="moment-pic"
									/>
								</div>

								<!-- 视频展示 -->
								<div v-if="moment.video && moment.video.length > 0" class="moment-video">
									<video
										v-for="video in moment.video"
										:key="video"
										:src="video"
										controls
										preload="none"
										playsinline
										class="moment-video-player"
									>
										您的浏览器不支持视频播放
									</video>
								</div>
							</div>

							<!-- 底部操作区域 -->
							<div class="moment-footer">
								<!-- 标签信息 -->
								<div v-if="moment.tags && moment.tags.length > 0" class="moment-tags">
									<span
										v-for="tag in moment.tags"
										:key="tag"
										class="moment-tag"
									>
										#{{ tag }}
									</span>
								</div>

								<!-- 定位信息 -->
								<div v-if="moment.location" class="moment-location">
									<svg class="location-icon" viewBox="0 0 24 24" fill="currentColor">
										<path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
									</svg>
									<span class="location-text">{{ moment.location }}</span>
								</div>

								<!-- 年月日时间显示 -->
								<div class="moment-date-display">
									<time class="moment-full-date" :datetime="moment.date">
										{{ formatFullDate(moment.date) }} {{ formatTime(moment.date) }}
									</time>
								</div>

								<!-- 评论区域 -->
								<div class="moment-comments">
									<div class="comments-header">
										<button
											type="button"
											class="comments-toggle"
											:class="{ active: openComments === moment.id }"
											:aria-expanded="openComments === moment.id"
											@click="toggleComments(moment)"
										>
											💬 评论
										</button>
									</div>

									<!-- 评论内容区域 -->
									<div
										v-if="openComments === moment.id"
										class="comments-content"
										@click.stop
									>
										<!-- Twikoo 评论系统 -->
										<div :id="commentContainerId(moment)" class="twikoo-container">
											<p>评论加载中...</p>
										</div>
										<button v-if="commentError" type="button" class="comment-retry" @click="initTwikoo(moment)">
											评论暂时没赶上，点我再试试
										</button>
									</div>
								</div>
							</div>
						</div>
					</article>
				</div>
			</div>
		</div>
		<div v-if="moments.hasMore" class="moments-more">
			<p v-if="loadMoreError" role="status">
				刚才没加载出来，再试一次吧。
			</p>
			<button type="button" :disabled="loadingMore" @click="loadMore">
				{{ loadingMore ? '加载中…' : '看看更早的动态' }}
			</button>
		</div>
	</div>
</div>
</template>

<style lang="scss" scoped>
.moments-more {
	margin: 2rem 0;
	text-align: center;
	color: var(--c-text-2);
}

.moments-more button, .comment-retry {
	padding: 0.6rem 1.2rem;
	border: 1px solid var(--c-border);
	border-radius: 2rem;
	background: var(--c-bg-2);
	color: var(--c-text-1);
	transition: border-color 0.2s;
	cursor: pointer;

	&:hover {
		border-color: var(--c-primary);
	}

	&:disabled {
		opacity: 0.6;
		cursor: wait;
	}
}

// 全局防止水平滚动
:deep(*) {
	box-sizing: border-box;
}

:deep(body), :deep(html) {
	overflow-x: hidden;
	max-width: 100vw;
}

.moments-page {
	min-height: 100vh;
	background: var(--c-bg-1);
	padding: 2rem 1rem 0;
	// 防止水平滚动
	overflow-x: hidden;
	max-width: 100vw;
	// 确保所有子元素都在容器内
	position: relative;
}

.moments-banner {
	display: flex;
	align-items: center;
	justify-content: center;
	position: relative;
	height: 320px;
	border-bottom: 1px solid var(--c-border);
	border-radius: 20px;
	background:
		radial-gradient(circle at 20% 80%, rgba(120, 119, 198, 0.3) 0%, transparent 50%),
		radial-gradient(circle at 80% 20%, rgba(255, 119, 198, 0.3) 0%, transparent 50%),
		radial-gradient(circle at 40% 40%, rgba(120, 219, 255, 0.2) 0%, transparent 50%),
		linear-gradient(135deg, var(--c-bg-2) 0%, var(--c-bg-1) 100%);
	box-shadow: 0 4px 20px rgb(0 0 0 / 8%);
	overflow: hidden;
	max-width: 100%;
	position: relative;
	margin: 0 1rem;
}

.moments-banner::before {
	content: '';
	position: absolute;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	background:
		radial-gradient(circle at 10% 20%, rgba(255, 255, 255, 0.1) 0%, transparent 25%),
		radial-gradient(circle at 90% 80%, rgba(255, 255, 255, 0.08) 0%, transparent 30%),
		linear-gradient(45deg, transparent 30%, rgb(255 255 255 / 3%) 50%, transparent 70%);
	animation: banner-shimmer 8s ease-in-out infinite;
}

.moments-banner::after {
	content: '';
	position: absolute;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	background:
		url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.03'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E") repeat,
		url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.02'%3E%3Cpath d='M20 20c0-5.5-4.5-10-10-10s-10 4.5-10 10 4.5 10 10 10 10-4.5 10-10zm10 0c0-5.5-4.5-10-10-10s-10 4.5-10 10 4.5 10 10 10 10-4.5 10-10z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E") repeat;
	animation: float 20s ease-in-out infinite;
	opacity: 0.6;
}

@keyframes banner-shimmer {
	0%, 100% { transform: translateX(-100%); }
	50% { transform: translateX(100%); }
}

@keyframes float {
	0%, 100% {
		transform: translateY(0px) rotate(0deg);
		opacity: 0.6;
	}
	25% {
		transform: translateY(-10px) rotate(1deg);
		opacity: 0.8;
	}
	50% {
		transform: translateY(-5px) rotate(0deg);
		opacity: 0.4;
	}
	75% {
		transform: translateY(-15px) rotate(-1deg);
		opacity: 0.7;
	}
}

@keyframes titleGradient {
	0%, 100% {
		background-position: 0% 50%;
	}
	50% {
		background-position: 100% 50%;
	}
}

.banner-content {
	text-align: center;
	color: var(--c-text-1);
	position: relative;
	z-index: 1;
	max-width: 600px;
	padding: 0 2rem;
}

	.banner-title {
		margin-bottom: 1.5rem;
		font-size: 3.5rem;
		font-weight: 700;
		color: var(--c-text-1);
		letter-spacing: -0.02em;
		line-height: 1.1;
		text-shadow: 0 2px 4px var(--ld-shadow);
		position: relative;
		background: linear-gradient(135deg, var(--c-text-1) 0%, var(--c-primary) 50%, var(--c-text-1) 100%);
		background-size: 200% 200%;
		background-clip: text;
		-webkit-background-clip: text;
		-webkit-text-fill-color: transparent;
		animation: titleGradient 4s ease-in-out infinite;

		&::before {
			content: '';
			position: absolute;
			top: 0;
			left: 0;
			right: 0;
			bottom: 0;
			background: linear-gradient(135deg, var(--c-text-1) 0%, var(--c-primary) 50%, var(--c-text-1) 100%);
			background-size: 200% 200%;
			background-clip: text;
			-webkit-background-clip: text;
			-webkit-text-fill-color: transparent;
			animation: titleGradient 4s ease-in-out infinite;
			z-index: -1;
			filter: blur(8px);
			opacity: 0.3;
		}
	}

.banner-subtitle {
	font-size: 1.3rem;
	font-weight: 400;
	color: var(--c-text-2);
	line-height: 1.5;
	opacity: 0.9;
	letter-spacing: 0.01em;
}

/* 装饰性背景元素 */
.banner-decoration {
	position: absolute;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	pointer-events: none;
	z-index: 0;
}

.decoration-circle {
	position: absolute;
	border-radius: 50%;
	background: linear-gradient(45deg, rgba(255, 255, 255, 0.1), rgba(255, 255, 255, 0.05));
	border: 1px solid rgba(255, 255, 255, 0.1);
	animation: float 15s ease-in-out infinite;
}

.circle-1 {
	width: 80px;
	height: 80px;
	top: 20%;
	left: 10%;
	animation-delay: 0s;
}

.circle-2 {
	width: 60px;
	height: 60px;
	top: 60%;
	right: 15%;
	animation-delay: 5s;
}

.circle-3 {
	width: 40px;
	height: 40px;
	top: 40%;
	left: 80%;
	animation-delay: 10s;
}

.decoration-icon {
	position: absolute;
	width: 32px;
	height: 32px;
	opacity: 0.4;
	animation: bounce 3s ease-in-out infinite;
	z-index: 1;
	color: var(--c-primary);

	svg {
		width: 100%;
		height: 100%;
		filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.1));
	}
}

.icon-1 {
	top: 25%;
	left: 15%;
	animation-delay: 0s;
}

.icon-2 {
	top: 15%;
	right: 20%;
	animation-delay: 1s;
}

.icon-3 {
	bottom: 30%;
	left: 20%;
	animation-delay: 2s;
}

.icon-4 {
	bottom: 20%;
	right: 25%;
	animation-delay: 1.5s;
}

@keyframes bounce {
	0%, 100% {
		transform: translateY(0px) scale(1);
		opacity: 0.6;
	}
	50% {
		transform: translateY(-15px) scale(1.1);
		opacity: 0.8;
	}
}

/* 响应式设计 */
@media (max-width: 768px) {
	.moments-banner {
		height: 280px;
	}

	.banner-title {
		font-size: 2.5rem;
	}

	.banner-subtitle {
		font-size: 1.1rem;
	}

	.decoration-icon {
		width: 24px;
		height: 24px;
	}

	.circle-1 {
		width: 60px;
		height: 60px;
	}

	.circle-2 {
		width: 45px;
		height: 45px;
	}

	.circle-3 {
		width: 30px;
		height: 30px;
	}
}

@media (max-width: 480px) {
	.moments-banner {
		height: 240px;
	}

	.banner-title {
		font-size: 2rem;
	}

	.banner-subtitle {
		font-size: 1rem;
	}

	.decoration-icon {
		width: 20px;
		height: 20px;
	}

	.circle-1, .circle-2, .circle-3 {
		display: none; /* 在小屏幕上隐藏装饰圆圈 */
	}
}

.moments-content {
	max-width: 800px;
	margin: 0 auto;
	margin-top: 3rem;
	padding: 0 1rem;
	// 防止水平滚动
	overflow-x: hidden;
	width: 100%;
	box-sizing: border-box;
}

.moments-loading {
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	padding: 4rem 2rem;
	text-align: center;
	color: var(--c-text-2);

	.loading-spinner {
		width: 40px;
		height: 40px;
		border: 3px solid var(--c-border);
		border-top: 3px solid var(--c-primary);
		border-radius: 50%;
		animation: spin 1s linear infinite;
		margin-bottom: 1rem;
	}

	.loading-text {
		font-size: 1.1rem;
		color: var(--c-text-1);
	}
}

.moments-updating {
	position: fixed;
	top: 20px;
	right: 20px;
	z-index: 1000;

	.updating-indicator {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.75rem 1rem;
		background: var(--c-bg-2);
		border: 1px solid var(--c-border);
		border-radius: 8px;
		box-shadow: 0 2px 8px rgb(0 0 0 / 10%);

		.updating-spinner {
			width: 16px;
			height: 16px;
			border: 2px solid var(--c-border);
			border-top: 2px solid var(--c-primary);
			border-radius: 50%;
			animation: spin 1s linear infinite;
		}

		.updating-text {
			font-size: 0.9rem;
			color: var(--c-text-2);
		}
	}
}

@keyframes spin {
	0% { transform: rotate(0deg); }
	100% { transform: rotate(360deg); }
}

.moments-error {
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	padding: 4rem 2rem;
	text-align: center;
	color: var(--c-text-2);

	.error-icon {
		margin-bottom: 1rem;
		font-size: 3rem;
	}

	.error-text {
		margin-bottom: 0.5rem;
		font-size: 1.5rem;
		font-weight: 600;
		color: var(--c-text-1);
	}

	.error-hint {
		margin-bottom: 1.5rem;
		font-size: 0.9rem;
		line-height: 1.5;
	}

	.error-retry-btn {
		padding: 0.75rem 1.5rem;
		border: 1px solid var(--c-primary);
		border-radius: 8px;
		background: var(--c-primary);
		color: white;
		font-size: 0.9rem;
		cursor: pointer;
		transition: all 0.2s;

		&:hover {
			background: var(--c-primary-soft);
			border-color: var(--c-primary-soft);
		}
	}
}

.moments-empty {
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	padding: 4rem 2rem;
	text-align: center;
	color: var(--c-text-2);

	.empty-icon {
		margin-bottom: 1rem;
		font-size: 4rem;
	}

	.empty-text {
		margin-bottom: 0.5rem;
		font-size: 1.5rem;
		font-weight: 600;
		color: var(--c-text-1);
	}

	.empty-hint {
		font-size: 0.9rem;
		line-height: 1.5;

		code {
			padding: 0.2rem 0.4rem;
			border-radius: 4px;
			background: var(--c-bg-2);
			font-family: Monaco, Menlo, "Ubuntu Mono", monospace;
		}
	}
}

.moments-timeline {
	display: flex;
	flex-direction: column;
	gap: 2rem;
}

.date-group {
	.moments-list {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
	}
}

.moment-item {
	display: flex;
	gap: 1rem;
	padding: 1.5rem;
	border: 1px solid var(--c-border);
	border-radius: 12px;
	box-shadow: 0 2px 8px rgb(0 0 0 / 6%);
	background: rgb(var(--c-bg-2-rgb) / 0.85);
	transition: transform 0.2s ease, box-shadow 0.2s ease;
	content-visibility: auto;
	contain-intrinsic-size: auto 300px;
	// 防止内容溢出
	max-width: 100%;
	box-sizing: border-box;
	word-wrap: break-word;
	overflow-wrap: break-word;

	&:hover {
		box-shadow: 0 4px 16px rgb(0 0 0 / 10%);
		transform: translateY(-2px);
	}
}

.moment-avatar {
	flex-shrink: 0;

					.avatar-circle {
			width: 48px;
			height: 48px;
			border-radius: 50%;
			background: var(--c-bg-3);
			border: 2px solid var(--c-border);
			display: flex;
			align-items: center;
			justify-content: center;
			box-shadow: 0 2px 8px var(--ld-shadow);
			overflow: hidden;

			.avatar-image {
				width: 100%;
				height: 100%;
				object-fit: cover;
				border-radius: 50%;
			}
		}
}

.moment-main {
	flex: 1;
	min-width: 0;
	max-width: 100%;
	overflow: hidden; // 防止内容溢出
}

.moment-header {
	display: flex;
	align-items: center;
	gap: 0.5rem;
	margin-bottom: 0.75rem;

	.moment-author {
		font-weight: 600;
		color: var(--c-text-1);
		font-size: 1rem;
	}

	.author-badge {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		padding: 0.25rem 0.6rem;
		background: linear-gradient(135deg, hsl(220deg 80% 95%), hsl(220deg 60% 90%));
		border-radius: 20px;
		color: hsl(220deg 100% 35%);
		font-size: 0.7rem;
		font-weight: 700;
		box-shadow: 0 2px 8px rgba(100, 150, 255, 0.15), 0 1px 3px rgba(0, 0, 0, 0.1);
		border: 1px solid rgba(100, 150, 255, 0.2);
		line-height: 1;
		white-space: nowrap;
		letter-spacing: 0.02em;
		gap: 0.25rem;
		transition: transform 0.2s ease;
		position: relative;
		overflow: hidden;

		&:hover {
			transform: translateY(-1px);
			box-shadow: 0 4px 12px rgba(100, 150, 255, 0.25), 0 2px 6px rgba(0, 0, 0, 0.15);
			background: linear-gradient(135deg, hsl(220deg 80% 97%), hsl(220deg 60% 92%));
		}

		// 深色主题下的样式
		.dark & {
			background: linear-gradient(135deg, hsl(220deg 60% 40%), hsl(220deg 40% 30%));
			color: hsl(220deg 100% 90%);
			border: 1px solid rgba(100, 150, 255, 0.3);
			box-shadow: 0 2px 8px rgba(100, 150, 255, 0.2), 0 1px 3px rgba(0, 0, 0, 0.2);

			&:hover {
				background: linear-gradient(135deg, hsl(220deg 60% 45%), hsl(220deg 40% 35%));
				box-shadow: 0 4px 12px rgba(100, 150, 255, 0.3), 0 2px 6px rgba(0, 0, 0, 0.3);
			}
		}

		.check-icon {
			flex-shrink: 0;
			width: 12px;
			height: 12px;
			stroke: var(--c-primary);
			stroke-width: 2;
			fill: none;
		}
	}
}

.moment-content {
	margin-bottom: 1rem;
	// 防止内容溢出
	max-width: 100%;
	overflow-wrap: break-word;
	word-wrap: break-word;

	.moment-title {
		margin-bottom: 0.5rem;

		.moment-link {
			color: var(--c-text-1);
			text-decoration: none;
			font-size: 1.1rem;
			font-weight: 600;
			transition: color 0.2s;

			&:hover {
				color: var(--c-primary);
			}
		}
	}

	.moment-description {
		margin-bottom: 0.75rem;
		color: var(--c-text-2);
		line-height: 1.5;
		font-size: 0.95rem;
		// 防止长文本溢出
		word-wrap: break-word;
		overflow-wrap: break-word;
	}

	.moment-text {
		margin-bottom: 1rem;
		color: var(--c-text-1);
		line-height: 1.6;
		font-size: 0.95rem;
		// 防止长文本溢出
		word-wrap: break-word;
		overflow-wrap: break-word;
		white-space: pre-wrap; // 保持换行但允许换行
	}

	.moment-image {
		margin-bottom: 1rem;
		// 防止图片溢出
		max-width: 100%;
		overflow: hidden;

		.moment-pic {
			max-width: 100%;
			height: auto;
			border-radius: 8px;
			box-shadow: 0 2px 8px rgb(0 0 0 / 10%);
			// 确保图片不会超出容器
			object-fit: contain;
		}
	}

	.moment-video {
		margin-bottom: 1rem;
		// 防止视频溢出
		max-width: 100%;
		overflow: hidden;

		.moment-video-player {
			max-width: 100%;
			height: auto;
			border-radius: 8px;
			box-shadow: 0 2px 8px rgb(0 0 0 / 10%);
		}
	}
}

	.moment-footer {
		// 防止内容溢出
		max-width: 100%;
		overflow-wrap: break-word;
		word-wrap: break-word;

		.moment-date-display {
			margin-bottom: 1rem;
			padding: 0.25rem 0;

			.moment-full-date {
				font-size: 0.75rem;
				color: var(--c-text-3);
				font-weight: normal;
			}
		}

		.moment-tags {
			display: flex;
			flex-wrap: wrap;
			gap: 0.5rem;
			margin-bottom: 0.75rem;
			// 防止标签溢出
			max-width: 100%;

					.moment-tag {
			padding: 0.25rem 0.75rem;
			border-radius: 16px;
			background: var(--c-bg-2);
			color: var(--c-text-2);
			font-size: 0.85rem;
			border: 1px solid var(--c-border);
			transition: all 0.2s;
			// 防止标签文本溢出
			white-space: nowrap;
			overflow: hidden;
			text-overflow: ellipsis;
			max-width: 200px; // 限制标签最大宽度

			&:hover {
				background: var(--c-primary-soft);
				color: var(--c-text-1);
				border-color: var(--c-primary);
			}
		}
		}

	.moment-location {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		margin-bottom: 0.75rem;
		font-size: 0.75rem;
		color: var(--c-text-3);

		.location-icon {
			width: 12px;
			height: 12px;
			opacity: 0.6;
			color: var(--c-text-3);
		}

		.location-text {
			font-weight: normal;
			letter-spacing: 0.01em;
		}
	}

	.moment-comments {
		// 防止评论区域溢出
		max-width: 100%;
		overflow: hidden;

		.comments-header {
							.comments-toggle {
			display: inline-flex;
			align-items: center;
			gap: 0.5rem;
			padding: 0.5rem 1rem;
			border-radius: 20px;
			background: var(--c-bg-2);
			color: var(--c-text-2);
			font-size: 0.9rem;
			cursor: pointer;
			transition: all 0.2s;
			border: 1px solid var(--c-border);

			&:hover {
				background: var(--c-primary-soft);
				color: var(--c-text-1);
				border-color: var(--c-primary);
			}

			&.active {
				background: var(--c-primary-soft);
				color: var(--c-text-1);
				border-color: var(--c-primary);
			}
		}
		}

		.comments-content {
			margin-top: 0.75rem;
			padding: 1rem;
			border: 1px solid var(--c-border);
			border-radius: 8px;
			box-shadow: 0 1px 3px rgb(0 0 0 / 8%);
			background: rgb(var(--c-bg-2-rgb) / 0.85);
			// 防止评论内容溢出
			max-width: 100%;
			overflow-x: hidden;

			.twikoo-container {
				min-height: 200px;
				// 防止Twikoo评论系统溢出
				max-width: 100%;
				overflow-x: hidden;

				p {
					margin: 2rem 0;
					font-size: 0.9rem;
					text-align: center;
					color: var(--c-text-2);
					// 防止文本溢出
					word-wrap: break-word;
					overflow-wrap: break-word;
				}
			}

			// Twikoo 深度样式
			:deep(.tk-admin-container) {
				position: fixed;
				z-index: 1;
			}

			:deep(.tk-input) {
				font-family: var(--font-monospace);
				// 防止输入框溢出
				max-width: 100%;
				box-sizing: border-box;
			}

			:deep(.tk-time) {
				color: var(--c-text-3);
			}

			:deep(.tk-main) {
				margin-top: -0.1rem;
				// 防止评论主体溢出
				max-width: 100%;
				overflow-x: hidden;
			}

			:deep(.tk-content) {
				margin-top: 0.1rem;
				// 防止评论内容溢出
				max-width: 100%;
				overflow-wrap: break-word;
				word-wrap: break-word;

				img {
					border-radius: 0.5em;
					max-width: 100%;
					height: auto;
				}
			}

			:deep(.tk-comments-title), :deep(.tk-nick > strong) {
				font-family: var(--font-creative);
			}

			:deep(pre) {
				border-radius: 0.5rem;
				font-size: 0.8125rem;
				// 防止代码块溢出
				max-width: 100%;
				overflow-x: auto;
				white-space: pre-wrap;
				word-wrap: break-word;
			}

			:deep(p) {
				margin: 0.2em 0;
				// 防止段落文本溢出
				word-wrap: break-word;
				overflow-wrap: break-word;
			}

			:deep(menu), :deep(ol), :deep(ul) {
				margin: 0.5em 0;
				padding: 0 0 0 1.5em;
				list-style: revert;
				// 防止列表溢出
				max-width: 100%;

				> li {
					margin: 0.2em 0;
					// 防止列表项溢出
					word-wrap: break-word;
					overflow-wrap: break-word;

					&::marker {
						font-size: 0.8em;
						color: var(--c-primary);
					}
				}
			}

			:deep(blockquote) {
				margin: 0.5em 0;
				padding: 0.2em 0.5em;
				border-left: 4px solid var(--c-border);
				border-radius: 4px;
				background-color: rgb(var(--c-bg-1-rgb) / 0.85);
				font-size: 0.9rem;
				// 防止引用块溢出
				max-width: 100%;
				overflow-wrap: break-word;
				word-wrap: break-word;
			}

			:deep(.tk-owo-emotion) {
				width: auto;
				height: 1.4em;
				vertical-align: text-bottom;
			}

			:deep(.tk-extras), :deep(.tk-footer) {
				font-size: 0.7rem;
				color: var(--c-text-3);
			}

			:deep(.tk-replies:not(.tk-replies-expand)) {
				mask-image: linear-gradient(#FFF 50%, transparent);
			}

			:deep(.tk-expand) {
				border-radius: 0.5rem;
				transition: background-color 0.1s;
			}
		}
	}
}

// 响应式调整
@media (max-width: 768px) {
	.moments-page {
		// 移动端防止水平滚动
		overflow-x: hidden;
		max-width: 100vw;
		padding-left: 0;
		padding-right: 0;
	}

	.moments-banner {
		height: 200px;
		// 移动端防止内容溢出
		overflow: hidden;
		max-width: 100vw;
		position: relative; // 确保定位上下文正确

		.banner-title {
			font-size: 2.5rem;
		}

		.banner-subtitle {
			font-size: 1.1rem;
		}
	}

	.moments-content {
		padding: 0 0.5rem;
		// 移动端防止内容溢出
		max-width: 100vw;
		box-sizing: border-box;
		overflow-x: hidden;
	}

	.moment-item {
		// 移动端保持头像和主要内容在同一行
		flex-direction: row;
		gap: 0.75rem;
		// 移动端防止动态项溢出
		max-width: calc(100vw - 1rem);
		box-sizing: border-box;
		overflow: hidden;

		.moment-avatar {
			flex-shrink: 0;
			align-self: flex-start;
		}

		.moment-header {
			align-items: flex-start;
			gap: 0.4rem;

			.author-badge {
				padding: 0.2rem 0.5rem;
				font-size: 0.65rem;
			}
		}

		.moment-content {
			// 移动端防止内容溢出
			max-width: 100%;
			overflow: hidden;

			.moment-text {
				// 移动端文本换行
				word-wrap: break-word;
				overflow-wrap: break-word;
				white-space: pre-wrap;
			}

			.moment-image {
				// 移动端图片适应
				max-width: 100%;
				overflow: hidden;

				.moment-pic {
					max-width: 100%;
					height: auto;
				}
			}
		}

		.moment-footer {
			// 移动端防止底部内容溢出
			max-width: 100%;
			overflow: hidden;

			.moment-tags {
				// 移动端标签换行
				flex-wrap: wrap;
				max-width: 100%;

				.moment-tag {
					max-width: 150px; // 移动端限制标签宽度
				}
			}

			.moment-location {
				// 移动端定位信息调整
				font-size: 0.7rem;
				gap: 0.3rem;

				.location-icon {
					width: 10px;
					height: 10px;
				}
			}
		}
	}
}

@media (max-width: 480px) {
	.moments-page {
		// 小屏幕防止水平滚动
		overflow-x: hidden;
		max-width: 100vw;
	}

	.moments-banner {
		height: 160px;
		// 小屏幕防止内容溢出
		overflow: hidden;
		max-width: 100vw;
		position: relative; // 确保定位上下文正确

		.banner-title {
			font-size: 2rem;
		}

		.banner-subtitle {
			font-size: 1rem;
		}
	}

	.moments-content {
		padding: 0 0.25rem;
		// 小屏幕防止内容溢出
		max-width: 100vw;
		box-sizing: border-box;
		overflow-x: hidden;
	}

	.moment-item {
		padding: 1rem;
		// 小屏幕保持头像和主要内容在同一行
		flex-direction: row;
		gap: 0.5rem;
		// 小屏幕防止动态项溢出
		max-width: calc(100vw - 0.5rem);
		box-sizing: border-box;
		overflow: hidden;

		.moment-avatar {
			flex-shrink: 0;

			.avatar-circle {
				width: 40px;
				height: 40px;

				.avatar-image {
					width: 100%;
					height: 100%;
				}
			}
		}

		.moment-header {
			// 小屏幕头部信息调整
			gap: 0.3rem;

			.author-badge {
				padding: 0.15rem 0.4rem;
				font-size: 0.6rem;
			}
		}

		.moment-content {
			// 小屏幕防止内容溢出
			max-width: 100%;
			overflow: hidden;

			.moment-text {
				// 小屏幕文本换行
				font-size: 0.9rem;
				word-wrap: break-word;
				overflow-wrap: break-word;
				white-space: pre-wrap;
			}
		}

		.moment-footer {
			// 小屏幕防止底部内容溢出
			max-width: 100%;
			overflow: hidden;

			.moment-tags {
				// 小屏幕标签换行
				flex-wrap: wrap;
				max-width: 100%;

				.moment-tag {
					max-width: 120px; // 小屏幕限制标签宽度
					font-size: 0.8rem;
				}
			}

			.moment-location {
				// 小屏幕定位信息调整
				font-size: 0.65rem;
				gap: 0.25rem;

				.location-icon {
					width: 9px;
					height: 9px;
				}
			}
		}
	}
}

@media (prefers-reduced-motion: reduce) {
	.moments-banner::before,
	.moments-banner::after,
	.banner-title,
	.banner-title::after,
	.decoration-circle,
	.decoration-icon {
		animation: none;
	}
}

// 手机端图标动画优化
@media (max-width: 768px) {
	// 确保图标动画在手机端保持正常速度
	.iconify,
	[class*="icon"],
	.title-icon,
	.author-badge,
	.verified-badge,
	.moments-icon,
	.mood-icon,
	.weather-icon,
	.location-icon {
		animation-duration: 6s !important;
		transition-duration: 0.3s !important;
	}

	// 特定图标保持正常旋转速度
	.iconify[class*="ph:sun"],
	.iconify[class*="sun-bold"],
	.iconify[class*="rotate"],
	.iconify[class*="spin"] {
		animation-duration: 6s !important;
	}

	// 认证标签和朋友圈图标优化
	.author-badge,
	.verified-badge,
	.moments-icon {
		animation-duration: 4s !important;
	}
}
</style>
