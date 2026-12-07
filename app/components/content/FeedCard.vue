<script setup lang="ts">
import type { FeedEntry } from '~/types/feed'
import { ZRawLink } from '#components'

const props = defineProps<FeedEntry>()
const siteLink = computed(() => props.link.trim())
const mainDomain = computed(() => getMainDomain(siteLink.value, true))
const domainIcon = computed(() => getDomainIcon(siteLink.value))
</script>

<template>
<Tooltip :delay="200" interactive hide-on-click="toggle">
	<ZRawLink
		class="feed-card"
		:to="error ? undefined : siteLink"
		:data-error="error"
		:aria-disabled="error ? true : undefined"
	>
		<div class="avatar">
			<NuxtImg :src="(avatar || icon).trim()" :alt="author" width="36" height="36" loading="lazy" :title="feed ? undefined : '无订阅源'" />
			<Icon v-if="!feed" class="no-feed" name="ph:bell-simple-slash" />
		</div>
		<div class="feed-copy">
			<div class="feed-name">
				<span class="name">{{ author }}</span>
				<span v-if="sitenick" class="title">{{ sitenick }}</span>
			</div>
			<p v-if="error || desc" class="feed-description">
				{{ error || desc }}
			</p>
		</div>
		<Icon v-if="!error" class="visit-arrow" name="ph:arrow-up-right" aria-hidden="true" />
	</ZRawLink>
	<template #content>
		<div class="site-content">
			<NuxtImg class="site-icon" :src="icon.trim()" :alt="title ?? sitenick ?? author" />
			<div class="site-info">
				<h3>{{ title ?? sitenick ?? author }}</h3>
				<code class="domain" :title="getDomainType(mainDomain)">
					<span>{{ getDomain(siteLink) }}</span>
					<Icon v-if="domainIcon" class="domain-mark" :name="domainIcon" />
				</code>
			</div>
			<Icon v-for="arch in archs" :key="arch" class="arch" :name="getArchIcon(arch)" :title="arch" />
		</div>
		<div class="desc-content">
			<p>{{ error ?? desc }}</p>
			<p v-if="comment">
				<Icon name="ph:chat-centered-dots" /> {{ comment }}
			</p>
			<p v-if="date" class="date">
				收录于 {{ date }}
			</p>
		</div>
	</template>
</Tooltip>
</template>

<style lang="scss" scoped>
.feed-card {
	display: flex;
	align-items: center;
	gap: 0.875rem;
	min-width: 0;
	min-height: 5.5rem;
	padding: 1.1rem 0;
	border-bottom: 1px solid var(--c-border);
	line-height: 1.6;

	&:hover .name, &:hover .visit-arrow { color: var(--c-primary); }

	&:focus-visible {
		outline: 2px solid var(--c-primary);
		outline-offset: 4px;
	}

	&[data-error] {
		opacity: 0.5;
		cursor: not-allowed;
	}
}

.avatar {
	flex-shrink: 0;
	position: relative;
	width: 36px;
	height: 36px;

	img {
		display: block;
		width: 100%;
		height: 100%;
		border: 1px solid var(--c-border);
		border-radius: 50%;
		object-fit: cover;
	}

	.no-feed {
		position: absolute;
		right: -0.3em;
		bottom: -0.2em;
		font-size: 0.75rem;
		color: var(--c-text-2);
	}
}

.feed-copy {
	flex: 1;
	min-width: 0;
}

.feed-name {
	display: flex;
	flex-wrap: wrap;
	align-items: baseline;
	gap: 0.25rem 0.65rem;
}

.name {
	font-family: var(--font-serif);
	font-size: 0.9375rem;
	font-weight: 500;
	transition: color 0.2s;
}

.title {
	font-size: 0.625rem;
	color: var(--c-text-2);
}

.feed-description {
	display: -webkit-box;
	overflow: hidden;
	margin-top: 0.25rem;
	font-size: 0.6875rem;
	-webkit-line-clamp: 2;
	line-height: 1.8;
	color: var(--c-text-2);
	-webkit-box-orient: vertical;
}

.visit-arrow {
	flex-shrink: 0;
	font-size: 0.875rem;
	color: var(--c-text-3);
	transition: color 0.2s;
}

:deep() ~ [data-tippy-root] > .tippy-box {
	padding: 0;

	&[data-placement="top"] > .tippy-svg-arrow { fill: var(--c-bg-1); }
}

.site-content {
	display: flex;
	align-items: center;
	gap: 0.5rem;
	padding: 0.75rem 1rem;

	.site-icon {
		width: 1.5rem;
		height: 1.5rem;
		border-radius: 2px;
		object-fit: contain;
	}

	.site-info {
		flex: 1;
		min-width: 0;

		h3 {
			font-family: var(--font-serif);
			font-size: 0.875rem;
			font-weight: 500;
		}

		.domain { font-size: 0.6875rem; }

		.domain-mark {
			font-size: 0.4rem;
			vertical-align: super;
		}
	}
}

.desc-content {
	padding: 0.75rem 1rem;
	border-top: 1px solid var(--c-border);
	background-color: var(--c-bg-1);
	font-size: 0.75rem;
	line-height: 1.8;

	p + p { margin-top: 0.5rem; }

	.date {
		font-size: 0.625rem;
		color: var(--c-text-2);
	}
}
</style>
