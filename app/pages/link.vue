<script setup lang="ts">
import { myFeed } from '~~/blog.config'
import friends from '~/friends'
import subscriptions from '~/subscriptions'

useLayoutStore().setAside([])

useSeoMeta({
	title: '友链',
	ogType: 'profile',
	description: '在独立博客之间往来，读朋友的近况，也发现新的视角。',
})

const copyFields = {
	博主: myFeed.author,
	标题: myFeed.title,
	介绍: myFeed.desc,
	网址: myFeed.link,
	头像: myFeed.avatar,
}
</script>

<template>
<div class="page-view">
	<div class="mobile-only">
		<ZhiluHeader to="/" />
	</div>
	<div class="editorial-page links-page">
		<EditorialHeader label="友链" title="网上邻居" description="循着文字相识，在各自的小站里往来。">
			<template #meta>
				独立博客之间的连接
			</template>
		</EditorialHeader>
		<FeedGroup label="友链" :feeds="friends" />
		<FeedGroup v-if="subscriptions.length" label="订阅" :feeds="subscriptions" />

		<section class="link-exchange" aria-label="交换友链">
			<Tab :tabs="['我的博客信息', '申请友链']">
				<template #tab1>
					<p class="exchange-note">
						如果想把这个小站放进你的友链，可以使用下面的信息。
					</p>
					<FeedCard v-bind="myFeed" />
					<div class="copy-fields">
						<Copy v-for="(code, prompt) in copyFields" :key="prompt" :prompt :code />
					</div>
				</template>
				<template #tab2>
					<div class="application-guide">
						<h2>在评论区申请友链</h2>
						<p class="exchange-note">
							请在下方评论区留言，附上你的博客信息。
						</p>
						<dl class="application-fields">
							<div>
								<dt>昵称</dt>
								<dd>使用你的昵称，不含“博客”字样。</dd>
							</div>
							<div>
								<dt>博客地址</dt>
								<dd>提供博客的 URL，而非个人主页地址。</dd>
							</div>
							<div>
								<dt>头像</dt>
								<dd>提供头像图片的 URL。</dd>
							</div>
							<div>
								<dt>描述</dt>
								<dd>用一小段话介绍你的博客。</dd>
							</div>
							<div>
								<dt>截图 <span>可选</span></dt>
								<dd>也可以附上一张博客页面截图。</dd>
							</div>
						</dl>
						<a href="#post-comments" class="apply-link">
							前往评论区申请 <Icon name="ph:arrow-down" aria-hidden="true" />
						</a>
					</div>
				</template>
			</Tab>
		</section>

		<PostComment />
	</div>
</div>
</template>

<style lang="scss" scoped>
.link-exchange { margin-top: 2.5rem; }

.exchange-note {
	margin: 0 0 1rem;
	font-size: 0.8125rem;
	line-height: 1.9;
	color: var(--c-text-2);
}

.copy-fields { margin-top: 1.25rem; }

.application-guide > h2 {
	margin: 0 0 0.75rem;
	font-family: var(--font-serif);
	font-size: 1.125rem;
	font-weight: 500;
}

.application-fields {
	margin: 1.25rem 0;
	font-size: 0.75rem;
	line-height: 1.9;

	> div {
		display: grid;
		grid-template-columns: 7rem minmax(0, 1fr);
		gap: 1rem;
		padding: 0.85rem 0;
		border-bottom: 1px solid var(--c-border);
	}

	dt { color: var(--c-text-1); }

	dt span {
		margin-left: 0.35em;
		font-size: 0.625rem;
		color: var(--c-text-3);
	}

	dd {
		margin: 0;
		color: var(--c-text-2);
	}
}

.apply-link {
	display: inline-flex;
	align-items: center;
	gap: 0.6rem;
	min-height: 44px;
	border-bottom: 1px solid var(--c-primary);
	font-size: 0.75rem;
	color: var(--c-primary);

	&:focus-visible {
		outline: 2px solid var(--c-primary);
		outline-offset: 4px;
	}
}

@media (max-width: 640px) {
	.application-fields > div {
		grid-template-columns: 5rem minmax(0, 1fr);
		gap: 0.75rem;
	}
}
</style>
