<script setup lang="ts">
const appConfig = useAppConfig()
const blogConfig = useBlogConfig()

const aboutMe = {
	name: blogConfig.author.name,
	avatar: blogConfig.author.avatar || appConfig.header.logo,
	bio: blogConfig.author.bio || '热爱技术，热爱生活',
	tags: ['OceanBase', 'Java 后端', '生活随笔'],
	social: [
		{ icon: 'ph:github-logo', text: 'GitHub', url: 'https://github.com/luochenup' },
		{ icon: 'ph:chat-circle-dots', text: 'QQ', url: 'tencent://AddContact/?fromId=50&fromSubId=1&subcmd=all&uin=969488647' },
		{ icon: 'ph:envelope-simple', text: 'Email', url: `mailto:${blogConfig.author.email}` },
	],
}
</script>

<template>
<section class="about-me" aria-label="关于博主">
	<p class="about-label">
		关于博主
	</p>
	<div class="profile-heading">
		<NuxtImg :src="aboutMe.avatar" class="avatar" :alt="aboutMe.name" width="40" height="40" loading="lazy" />
		<NuxtLink to="/about" class="name">
			{{ aboutMe.name }}
		</NuxtLink>
	</div>
	<p class="bio">
		{{ aboutMe.bio }}
	</p>
	<ul class="tags-section" aria-label="关注领域">
		<li v-for="tag in aboutMe.tags" :key="tag">
			{{ tag }}
		</li>
	</ul>
	<div class="social-section">
		<a v-for="social in aboutMe.social" :key="social.text" :href="social.url" :title="social.text" :aria-label="social.text" target="_blank" rel="noopener noreferrer nofollow" class="social-link">
			<Icon :name="social.icon" aria-hidden="true" />
		</a>
		<NuxtLink to="/about" class="about-link">
			更多关于我 <Icon name="ph:arrow-right" aria-hidden="true" />
		</NuxtLink>
	</div>
</section>
</template>

<style lang="scss" scoped>
.about-me {
	padding: 1.25rem 0;
	border-top: 1px solid var(--c-border-light);
	color: var(--c-text-1);
}

.about-label {
	margin-bottom: 1.25rem;
	font-size: 0.6875rem;
	letter-spacing: 0.06em;
	color: var(--c-text-2);
}

.profile-heading {
	display: flex;
	align-items: center;
	gap: 0.875rem;
}

.avatar {
	flex-shrink: 0;
	width: 40px;
	height: 40px;
	border: 1px solid var(--c-border);
	border-radius: 50%;
	object-fit: cover;
}

.name {
	font-family: var(--font-serif);
	font-size: 1.125rem;
	font-weight: 500;
}

.bio {
	margin: 1rem 0;
	font-size: 0.75rem;
	line-height: 1.9;
	color: var(--c-text-2);
}

.tags-section {
	display: flex;
	flex-wrap: wrap;
	gap: 0.5rem 0.875rem;
	font-size: 0.625rem;
	color: var(--c-text-2);
}

.social-section {
	display: flex;
	align-items: center;
	gap: 0.75rem;
	margin-top: 1.25rem;
	padding-top: 0.5rem;
	border-top: 1px solid var(--c-border);
}

.social-link {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	min-height: 36px;
	font-size: 1rem;
	color: var(--c-text-2);
	transition: color 0.2s;

	&:hover { color: var(--c-primary); }
}

.about-link {
	display: inline-flex;
	align-items: center;
	gap: 0.3rem;
	margin-left: auto;
	font-size: 0.625rem;
	color: var(--c-text-2);

	&:hover { color: var(--c-primary); }
}

a:focus-visible {
	outline: 2px solid var(--c-primary);
	outline-offset: 4px;
}
</style>
