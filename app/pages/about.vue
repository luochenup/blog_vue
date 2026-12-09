<script setup lang="ts">
const appConfig = useAppConfig()
const blogConfig = useBlogConfig()
const aboutConfig = blogConfig.about

useSeoMeta({
	title: `我说 - ${appConfig.title}`,
	description: aboutConfig.profile.join(''),
})
useLayoutStore().setAside([])

const profileTags = ['OceanBase', 'Java 后端', '工程实践', '生活随笔']
const resources = [
	{ title: 'Atom 订阅源', description: '在阅读器里订阅，接收博客的新文章。', link: '/atom.xml', action: '订阅源', icon: 'ph:rss-simple' },
	{ title: 'OPML 订阅列表', description: '下载后导入阅读器，一次添加这些博客订阅。', link: '/luochen.opml', action: '下载 OPML', icon: 'ph:files' },
	{ title: 'Nuxt', description: '这个博客所使用的开源框架。', link: 'https://github.com/nuxt/nuxt', action: '了解框架', icon: 'ph:code' },
]
const careers = aboutConfig.careers.list.map((career) => {
	const [label, ...description] = career.desc.split(/[,，]/)
	return { label, description: description.join('，') || career.desc }
})
</script>

<template>
<div class="page-view">
	<div class="mobile-only">
		<ZhiluHeader to="/" />
	</div>
	<div class="editorial-page about-page">
		<EditorialHeader label="我说" :title="blogConfig.author.name" description="关注技术的深处，也记下生活的细节。">
			<template #meta>
				关于这个博客，也关于写博客的人
			</template>
		</EditorialHeader>

		<section class="profile-section" aria-labelledby="profile-title">
			<div class="section-caption">
				<h2 id="profile-title">
					关于我
				</h2>
				<span>技术与日常</span>
			</div>
			<div class="profile-layout">
				<NuxtImg :src="aboutConfig.avatarImg" :alt="blogConfig.author.name" width="88" height="88" densities="1x 2x" class="profile-avatar" />
				<div class="profile-info">
					<ul class="profile-tags" aria-label="关注领域">
						<li v-for="tag in profileTags" :key="tag">
							{{ tag }}
						</li>
					</ul>
					<div class="profile-bio">
						<p v-for="paragraph in aboutConfig.profile" :key="paragraph">
							{{ paragraph }}
						</p>
					</div>
				</div>
			</div>
		</section>

		<section class="resources-section" aria-labelledby="resources-title">
			<div class="section-caption">
				<h2 id="resources-title">
					保持连接
				</h2>
				<span>阅读与订阅</span>
			</div>
			<ul class="resource-list">
				<li v-for="resource in resources" :key="resource.title">
					<a :href="resource.link" target="_blank" rel="noopener noreferrer" class="resource-link">
						<Icon :name="resource.icon" class="resource-icon" aria-hidden="true" />
						<div class="resource-copy">
							<h3>{{ resource.title }}</h3>
							<p>{{ resource.description }}</p>
						</div>
						<span class="resource-action">{{ resource.action }} <Icon name="ph:arrow-up-right" aria-hidden="true" /></span>
					</a>
				</li>
			</ul>
		</section>

		<section class="careers-section" aria-labelledby="careers-title">
			<div class="section-caption">
				<h2 id="careers-title">
					{{ aboutConfig.careers.tips }}
				</h2>
				<span>{{ aboutConfig.careers.title }}</span>
			</div>
			<dl class="career-list">
				<div v-for="career in careers" :key="career.description">
					<dt>{{ career.label }}</dt>
					<dd>{{ career.description }}</dd>
				</div>
			</dl>
		</section>
	</div>
</div>
</template>

<style lang="scss" scoped>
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

.profile-layout {
	display: grid;
	grid-template-columns: 88px minmax(0, 1fr);
	gap: 2rem;
	padding: 2rem 0 2.5rem;
}

.profile-avatar {
	width: 88px;
	height: 88px;
	border: 1px solid var(--c-border);
	border-radius: 50%;
	object-fit: cover;
}

.profile-tags {
	display: flex;
	flex-wrap: wrap;
	gap: 0.5rem 1.1rem;
	margin-bottom: 1.25rem;
	font-size: 0.6875rem;
	letter-spacing: 0.03em;
	color: var(--c-primary);
}

.profile-bio {
	font-size: 0.875rem;
	line-height: 2;
	color: var(--c-text-1);

	p + p { margin-top: 1rem; }
}

.resource-list {
	margin-bottom: 2rem;

	li { border-bottom: 1px solid var(--c-border); }
}

.resource-link {
	display: flex;
	align-items: center;
	gap: 1.25rem;
	padding: 1.4rem 0;

	&:hover .resource-action { color: var(--c-primary); }

	&:focus-visible {
		outline: 2px solid var(--c-primary);
		outline-offset: 4px;
	}
}

.resource-icon {
	flex-shrink: 0;
	font-size: 1.35rem;
	color: var(--c-text-2);
}

.resource-copy {
	flex: 1;
	min-width: 0;

	h3 {
		margin-bottom: 0.4rem;
		font-family: var(--font-serif);
		font-size: 1rem;
		font-weight: 500;
	}

	p {
		font-size: 0.75rem;
		line-height: 1.8;
		color: var(--c-text-2);
	}
}

.resource-action {
	display: inline-flex;
	flex-shrink: 0;
	align-items: center;
	gap: 0.35rem;
	font-size: 0.6875rem;
	color: var(--c-text-2);
	transition: color 0.2s;
}

.career-list {
	padding: 0.5rem 0;

	> div {
		display: grid;
		grid-template-columns: 88px minmax(0, 1fr);
		gap: 2rem;
		padding: 1rem 0;
		font-size: 0.8125rem;
		line-height: 1.8;
	}

	dt {
		font-family: var(--font-monospace);
		font-size: 0.6875rem;
		letter-spacing: 0.04em;
		color: var(--c-primary);
	}
}

@media (max-width: 640px) {
	.profile-layout {
		grid-template-columns: minmax(0, 1fr);
		gap: 1.25rem;
		padding-top: 1.5rem;
	}

	.profile-avatar {
		width: 64px;
		height: 64px;
	}

	.resource-link { gap: 0.75rem; }
	.resource-action { font-size: 0.625rem; }
	.resource-action .iconify { display: none; }

	.career-list > div {
		grid-template-columns: 64px minmax(0, 1fr);
		gap: 1.25rem;
	}
}
</style>
