<script setup lang="ts">
import type ArticleProps from '~/types/article'

defineOptions({ inheritAttrs: false })
defineProps<ArticleProps>()

const appConfig = useAppConfig()
</script>

<template>
<div class="post-footer">
	<section v-if="references?.length" class="reference" aria-labelledby="references">
		<h2 id="references" class="title">
			参考链接
		</h2>

		<div class="content">
			<ul>
				<li v-for="(link, index) in references" :key="index">
					<ProseA :href="link.link || ''">
						{{ link.title ?? link.link }}
					</ProseA>
				</li>
			</ul>
		</div>
	</section>

	<section class="license" aria-labelledby="license-title">
		<h2 id="license-title" class="title">
			许可协议
		</h2>

		<div class="content">
			<p>
				本文采用 <ProseA :href="appConfig.copyright.url">
					{{ appConfig.copyright.name }}
				</ProseA>
				许可协议，转载请注明出处。
			</p>
		</div>
	</section>
</div>
</template>

<style lang="scss" scoped>
.post-footer {
	margin: 2.75rem 0 0;
	border-top: 1px solid var(--c-text-1);
	border-bottom: 1px solid var(--c-border-light);
}

section {
	padding: 1.25rem 0;

	& + section { border-top: 1px solid var(--c-border-light); }
}

.title {
	font-size: 0.75rem;
	font-weight: 500;
	letter-spacing: 0.06em;
	color: var(--c-text);
}

.content {
	overflow-wrap: anywhere;
	margin-top: 0.65rem;
	font-size: 0.75rem;
	line-height: 1.85;
	color: var(--c-text-2);

	li + li { margin-top: 0.4rem; }

	:deep(a) {
		text-decoration: underline;
		text-decoration-color: var(--c-border-light);
		text-underline-offset: 0.25em;

		&:hover { color: var(--c-primary); }
	}
}
</style>
