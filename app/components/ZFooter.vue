<script setup lang="ts">
const appConfig = useAppConfig()
</script>

<template>
<footer class="z-footer">
	<nav class="footer-nav">
		<div v-for="(group, groupIndex) in appConfig.footer.nav" :key="groupIndex" class="footer-nav-group">
			<h3 v-if="group.title">
				{{ group.title }}
			</h3>
			<menu>
				<li v-for="(item, itemIndex) in group.items" :key="itemIndex">
					<ZRawLink :to="item.url">
						<Icon :name="item.icon" />
						<span class="nav-text">{{ item.text }}</span>
					</ZRawLink>
				</li>
			</menu>
		</div>
	</nav>
	<p v-html="appConfig.footer.copyright" />
	<p v-html="appConfig.footer.message" />
</footer>
</template>

<style lang="scss" scoped>
.z-footer {
	flex-shrink: 0;
	width: 100%;
	min-width: 0;
	max-width: 800px;
	margin: auto auto 0;
	padding: 2.5rem 1.5rem 1.5rem;
	font-size: 0.6875rem;
	line-height: 1.8;
	color: var(--c-text-2);

	> p { margin-top: 0.5rem; }
}

.footer-nav {
	display: grid;
	grid-template-columns: repeat(3, minmax(0, 1fr));
	gap: 1.5rem;
	margin-bottom: 1.5rem;
	padding: 1.25rem 0;
	border-top: 1px solid var(--c-text-1);
	border-bottom: 1px solid var(--c-border);

	h3 {
		margin: 0 0 0.75rem;
		font-size: 0.6875rem;
		font-weight: 500;
		letter-spacing: 0.08em;
		color: var(--c-text-1);
	}

	menu {
		display: grid;
		gap: 0.15rem;
	}

	a {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		overflow-wrap: anywhere;
		min-height: 32px;
		transition: color 0.2s;

		.iconify {
			flex-shrink: 0;
			font-size: 0.875rem;
		}
		&:hover { color: var(--c-primary); }
	}
}

@media (max-width: 640px) {
	.z-footer { padding-inline: 1.25rem; }
	.footer-nav { gap: 0.75rem; }
}
</style>
