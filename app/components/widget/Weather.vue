<script setup lang="ts">
const { weather, loading, locating, notice, stale, locationLabel, locate, refresh } = useLocationWeather()
const publishFormatter = new Intl.DateTimeFormat('zh-CN', {
	timeZone: 'Asia/Shanghai',
	month: 'numeric',
	day: 'numeric',
	hour: '2-digit',
	minute: '2-digit',
	hourCycle: 'h23',
})
const publishTime = computed(() => weather.value ? publishFormatter.format(new Date(weather.value.updatedAt)) : '')
function weatherIcon(text: string) {
	if (text.includes('雪'))
		return 'ph:cloud-snow'
	if (text.includes('雨'))
		return 'ph:cloud-rain'
	if (text.includes('雾') || text.includes('霾'))
		return 'ph:cloud-fog'
	if (text.includes('云') || text.includes('阴'))
		return 'ph:cloud'
	return 'ph:sun'
}
</script>

<template>
<ZWidget class="weather-widget">
	<template #title>
		<h2 class="weather-title">
			当地天气
		</h2>
	</template>
	<div class="weather-container" :aria-busy="loading">
		<div v-if="weather" class="weather-content">
			<div class="weather-heading">
				<div>
					<p class="weather-city">
						{{ weather.city }}
					</p>
					<span class="weather-location-label">{{ locationLabel }}</span>
				</div>
				<Icon :name="weatherIcon(weather.day)" class="weather-icon" aria-hidden="true" />
			</div>
			<div class="weather-temperatures" role="group" :aria-label="`最高 ${weather.high} 摄氏度，最低 ${weather.low} 摄氏度`">
				<div class="weather-high" aria-hidden="true">
					<span class="weather-temperature-label">最高</span>
					<strong>{{ weather.high }}<span>°</span></strong>
				</div>
				<div class="weather-low" aria-hidden="true">
					<span class="weather-temperature-label">最低</span>
					<span>{{ weather.low }}°C</span>
				</div>
			</div>
			<p class="weather-date">
				<time :datetime="weather.date">{{ weather.date.replaceAll('-', '.') }}</time> 预报
			</p>
			<dl class="weather-details">
				<div><dt>白天</dt><dd>{{ weather.day }}</dd></div>
				<div><dt>夜间</dt><dd>{{ weather.night }}</dd></div>
				<div v-if="weather.wind" class="weather-wind">
					<dt>风力</dt><dd>{{ weather.wind }}</dd>
				</div>
			</dl>
			<p v-if="stale && !notice" class="weather-notice" role="status">
				正在显示最近保存的预报，等待更新。
			</p>
			<a class="weather-source" :href="weather.sourceUrl" target="_blank" rel="noopener noreferrer">
				<span>{{ weather.source }} <Icon name="ph:arrow-up-right" aria-hidden="true" /></span>
				<span>{{ publishTime }} 发布</span>
			</a>
		</div>
		<p v-else role="status" class="weather-placeholder">
			{{ loading ? '正在获取天气…' : '暂无天气数据' }}
		</p>
		<p v-if="notice" class="weather-notice" role="status">
			{{ notice }}
		</p>
		<div class="weather-actions">
			<button type="button" class="weather-refresh" :disabled="loading" @click="refresh">
				<Icon name="ph:arrow-clockwise" aria-hidden="true" />
				{{ loading ? '更新中…' : '刷新天气' }}
			</button>
			<button type="button" class="weather-refresh" :disabled="locating" @click="locate">
				<Icon name="ph:crosshair" aria-hidden="true" />
				{{ locating ? '定位中…' : '重新定位' }}
			</button>
		</div>
	</div>
</ZWidget>
</template>

<style lang="scss" scoped>
.weather-widget {
	padding-top: 1rem;
	border-top: 1px solid var(--c-border-light);

	:deep(.widget-title) { margin: 0 0 1rem; }
}

.weather-title {
	display: flex;
	align-items: center;
	gap: 0.5rem;
	font-size: 0.75rem;
	font-weight: 500;
	letter-spacing: 0.1em;
	color: var(--c-text-2);

	&::before {
		content: "";
		width: 1rem;
		height: 2px;
		background: var(--c-primary);
	}
}

.weather-container {
	min-height: 200px;
	color: var(--c-text-1);
}

.weather-heading {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 1rem;
}

.weather-city {
	font-family: var(--font-serif);
	font-size: 1.375rem;
	font-weight: 500;
	line-height: 1.5;
}

.weather-location-label {
	display: block;
	margin-top: 0.25rem;
	font-size: 0.6875rem;
	color: var(--c-text-2);
}

.weather-icon {
	font-size: 2rem;
	color: var(--c-text-2);
}

.weather-temperatures {
	display: flex;
	align-items: flex-end;
	gap: 1.75rem;
	margin-top: 1rem;
	font-variant-numeric: lining-nums tabular-nums;
}

.weather-temperature-label {
	display: block;
	margin-bottom: 0.375rem;
	font-family: var(--font-family);
	font-size: 0.625rem;
	color: var(--c-text-2);
}

.weather-high {
	strong {
		font-family: var(--font-serif);
		font-size: 2.75rem;
		font-weight: 400;
		letter-spacing: -0.04em;
		line-height: 1;
	}

	strong span {
		font-size: 0.65em;
		vertical-align: top;
	}
}

.weather-low {
	padding-bottom: 0.15rem;
	font-size: 1.375rem;
	font-weight: 400;
	line-height: 1.2;
	color: var(--c-text-2);
}

.weather-date {
	margin-top: 0.75rem;
	font-size: 0.6875rem;
	color: var(--c-text-2);

	time {
		font-family: var(--font-monospace);
		font-size: 0.625rem;
	}
}

.weather-details {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: 0.75rem;
	margin: 0.75rem 0 0;
	padding: 0.75rem 0;
	border-top: 1px solid var(--c-border);
	border-bottom: 1px solid var(--c-border);
	font-size: 0.8125rem;

	div {
		display: flex;
		align-items: baseline;
		gap: 0.625rem;
		min-width: 0;
	}

	dt {
		flex-shrink: 0;
		font-size: 0.6875rem;
		color: var(--c-text-2);
	}

	dd {
		margin: 0;
		line-height: 1.6;
	}

	.weather-wind {
		display: flex;
		grid-column: 1 / -1;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.75rem;

		dt {
			flex-shrink: 0;
			margin: 0;
		}

		dd { text-align: right; }
	}
}

.weather-source {
	display: flex;
	flex-wrap: wrap;
	gap: 0.125rem 0.5rem;
	margin-top: 0.75rem;
	font-size: 0.6875rem;
	line-height: 1.7;
	color: var(--c-text-2);

	&:hover { color: var(--c-primary); }
	.iconify { font-size: 0.75rem; }
}

.weather-placeholder,
.weather-notice {
	font-size: 0.75rem;
	line-height: 1.8;
	color: var(--c-text-2);
}

.weather-placeholder {
	padding: 2rem 0;
}

.weather-notice { margin-top: 1rem; }

.weather-actions {
	display: flex;
	gap: 0.5rem;
	margin-top: 0.5rem;
}

.weather-refresh {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	gap: 0.375rem;
	min-height: 2rem;
	padding: 0.25rem 0.375rem;
	border: 0;
	border-radius: 4px;
	background: transparent;
	font-size: 0.75rem;
	color: var(--c-text-2);
	cursor: pointer;

	&:enabled:hover {
		background: var(--c-bg-2);
		color: var(--c-text-1);
	}

	.iconify { font-size: 0.875rem; }

	&:disabled {
		opacity: 0.6;
		cursor: wait;
	}
}

.weather-refresh:focus-visible,
.weather-source:focus-visible {
	outline: 2px solid var(--c-primary);
	outline-offset: 4px;
}
</style>
