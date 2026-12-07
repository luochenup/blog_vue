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
	position: relative;
	width: 100%;
	min-width: 0;
	margin-top: auto;
	padding: 2rem 1rem;
	font-size: 0.9em;
	color: var(--c-text-2);

	.footer-nav {
		display: flex;
		flex-wrap: wrap;
		gap: 1.5rem;
		padding-block: 2rem;
		// 整体居中，但内容靠左对齐
		justify-content: center;
		align-items: flex-start;
		// 确保三列等宽分布，与main内容区域宽度适配
		width: 100%;
		max-width: 100%;

		// 响应式布局，确保在不同屏幕尺寸下都能完美适配
		@media (max-width: 1200px) {
			gap: 1.2rem;
		}

		@media (max-width: 768px) {
			gap: 0.8rem;
			flex-direction: row;
			align-items: flex-start;
			justify-content: space-between;
		}

		.footer-nav-group {
			// 三列等宽布局，与main内容区域适配
			flex: 1;
			min-width: 0;
			max-width: calc(33.333% - 1rem);
			// 每一列内容靠左对齐
			display: flex;
			flex-direction: column;
			align-items: flex-start;
			// 确保列之间有合适的间距
			margin: 0;

			// 响应式列宽调整
			@media (max-width: 1200px) {
				max-width: calc(33.333% - 0.8rem);
			}

			@media (max-width: 768px) {
				max-width: calc(33.333% - 0.4rem);
				align-items: flex-start;
				text-align: left;
			}

			h3 {
				margin: 0 0 1rem 0;
				font: inherit;
				text-align: left;
				// 标题宽度一致
				width: 100%;
				// 添加下划线分隔
				border-bottom: 1px solid var(--c-border);
				padding-bottom: 0.4em;
				// 确保标题高度一致
				min-height: 2em;
				display: flex;
				align-items: center;
				justify-content: flex-start;
				font-weight: normal;
				font-size: 0.95em;

				@media (max-width: 768px) {
					text-align: left;
					justify-content: flex-start;
					margin: 0 0 0.8rem 0;
					min-height: 1.8em;
				}
			}

			menu {
				// 菜单列表靠左对齐
				display: flex;
				flex-direction: column;
				align-items: flex-start;
				gap: 0.5rem;
				width: 100%;
				list-style: none;
				padding: 0;
				margin: 0;
				// 确保菜单高度一致
				flex: 1;

				@media (max-width: 768px) {
					align-items: flex-start;
					gap: 0.4rem;
				}

				li {
					// 列表项靠左对齐
					display: flex;
					justify-content: flex-start;
					width: 100%;

					@media (max-width: 768px) {
						justify-content: center;
					}
				}
			}
		}

		a {
			display: flex;
			align-items: center;
			gap: 0.4em;
			width: 100%;
			padding: 0.4em 0.6em;
			border-radius: 0.5em;
			font-size: 0.9em;
			transition: background-color 0.2s, color 0.1s;
			// 链接内容靠左对齐
			justify-content: flex-start;
			// 确保链接宽度一致，图标和文字完美对齐
			min-width: 120px;
			text-align: left;
			// 图标和文字垂直居中对齐
			line-height: 1;

			// 响应式链接调整
			@media (max-width: 1200px) {
				min-width: 110px;
				padding: 0.35em 0.5em;
			}

			@media (max-width: 768px) {
				justify-content: flex-start;
				text-align: left;
				min-width: 90px;
				padding: 0.3em 0.4em;
			}

			// 图标样式
			:deep(svg), :deep(i) {
				// 确保图标大小一致
				width: 1.2em;
				height: 1.2em;
				flex-shrink: 0;
				// 图标垂直居中
				display: flex;
				align-items: center;
				justify-content: center;
			}

			.nav-text {
				// 文字与图标完美对齐
				display: inline-block;
				vertical-align: middle;
				// 确保文字不会换行
				white-space: nowrap;
			}

			&:hover {
				background-color: var(--c-bg-soft);
				color: var(--c-text);
			}
		}
	}

	p {
		margin: 0.5em;
		// 版权信息居中对齐
		text-align: center;
		// 确保版权信息有合适的间距
		padding: 0.5rem 0;
	}
}
</style>
