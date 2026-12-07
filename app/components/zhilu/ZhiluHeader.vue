<script setup lang="ts">
const appConfig = useAppConfig()
</script>

<template>
<ZRawLink class="zhilu-header">
	<NuxtImg
		:src="appConfig.header.logo"
		class="zhilu-logo"
		:class="{ circle: appConfig.header.showTitle }"
		:alt="appConfig.title"
	/>
	<div v-if="appConfig.header.showTitle" class="zhilu-text">
		<div class="header-title">
			{{ appConfig.title }}
		</div>
		<div class="header-subtitle">
			{{ appConfig.header.subtitle }}
		</div>
	</div>
</ZRawLink>
</template>

<style lang="scss" scoped>
.zhilu-header {
	display: flex;
	align-items: center;
	gap: 0.8rem;
	margin: 2.5rem 1.5rem 1.75rem;
	line-height: 1.4;
	color: var(--c-text);
}

.zhilu-logo {
	flex-shrink: 0;
	width: 2.5rem;
	height: 2.5rem;
	object-fit: cover;

	&.circle { border-radius: 50%; }
}

.zhilu-text { min-width: 0; }

.header-title {
	font-family: var(--font-serif);
	font-size: 1.375rem;
	font-weight: 600;
	letter-spacing: 0.02em;
}

.header-subtitle {
	margin-top: 0.4rem;
	font-size: 0.6875rem;
	line-height: 1.7;
	color: var(--c-text-2);
}

@media (max-width: 768px) {
	.zhilu-header { margin: 1.25rem 1.25rem 0; }

	.zhilu-logo {
		width: 2rem;
		height: 2rem;
	}
	.header-title { font-size: 1.125rem; }
	.header-subtitle { display: none; }
}
</style>
