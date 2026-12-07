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
		return 'ph:cloud-snow-bold'
	if (text.includes('雨'))
		return 'ph:cloud-rain-bold'
	if (text.includes('雾') || text.includes('霾'))
		return 'ph:cloud-fog-bold'
	if (text.includes('云') || text.includes('阴'))
		return 'ph:cloud-bold'
	return 'ph:sun-bold'
}
</script>

<template>
<ZWidget card title="当地天气">
	<div class="weather-container" :aria-busy="loading">
		<div v-if="weather" class="weather-content">
			<div class="weather-city">
				<Icon name="ph:map-pin-bold" /> {{ weather.city }}
				<span class="weather-location-label">{{ locationLabel }}</span>
			</div>
			<div class="weather-today">
				<Icon :name="weatherIcon(weather.day)" class="weather-icon" />
				<div><strong>{{ weather.high }}°</strong><span> / {{ weather.low }}°C</span></div>
				<p>{{ weather.date }} 预报</p>
			</div>
			<dl class="weather-details">
				<div><dt>白天</dt><dd>{{ weather.day }}</dd></div>
				<div><dt>夜间</dt><dd>{{ weather.night }}</dd></div>
				<div v-if="weather.wind">
					<dt>风力</dt><dd>{{ weather.wind }}</dd>
				</div>
			</dl>
			<p v-if="stale && !notice" class="weather-notice" role="status">
				正在显示最近保存的预报，等待更新。
			</p>
			<a class="weather-source" :href="weather.sourceUrl" target="_blank" rel="noopener noreferrer">{{ weather.source }} · {{ publishTime }} 发布</a>
		</div>
		<p v-else role="status" class="weather-placeholder">
			{{ loading ? '正在获取天气…' : '暂无天气数据' }}
		</p>
		<p v-if="notice" class="weather-notice" role="status">
			{{ notice }}
		</p>
		<div class="weather-actions">
			<button class="weather-refresh" :disabled="loading" @click="refresh">
				{{ loading ? '更新中…' : '刷新天气' }}
			</button>
			<button class="weather-refresh" :disabled="locating" @click="locate">
				{{ locating ? '定位中…' : '重新定位' }}
			</button>
		</div>
	</div>
</ZWidget>
</template>

<style lang="scss" scoped>
.weather-container {
	min-height: 180px;
	color: var(--c-text-1);
}

.weather-city {
	font-weight: 600;
	text-align: center;
}

.weather-location-label {
	display: block;
	margin-top: 0.3rem;
	font-size: 0.7rem;
	font-weight: normal;
	color: var(--c-text-2);
}

.weather-today {
	margin: 0.8rem 0;
	padding: 0.8rem;
	border-radius: 10px;
	background: var(--c-bg-2);
	text-align: center;

	strong { font-size: 1.8rem; }
	span { color: var(--c-text-2); }

	p {
		margin: 0.5rem 0 0;
		font-size: 0.75rem;
		color: var(--c-text-2);
	}
}

.weather-icon {
	margin-bottom: 0.5rem;
	font-size: 2.25rem;
	color: var(--c-primary);
}

.weather-details {
	margin: 0;
	font-size: 0.8rem;

	div {
		display: flex;
		justify-content: space-between;
		gap: 0.5rem;
		padding: 0.35rem 0;
	}

	dt { color: var(--c-text-2); }

	dd {
		margin: 0;
		text-align: right;
	}
}

.weather-source {
	display: block;
	margin-top: 0.75rem;
	padding-top: 0.75rem;
	border-top: 1px solid var(--c-border);
	font-size: 0.7rem;
	line-height: 1.6;
	color: var(--c-text-2);
}

.weather-placeholder,
.weather-notice {
	font-size: 0.8rem;
	line-height: 1.6;
	color: var(--c-text-2);
}

.weather-placeholder {
	padding: 2rem 0;
	text-align: center;
}

.weather-actions {
	display: flex;
	justify-content: center;
	gap: 0.5rem;
	margin-top: 0.75rem;
}

.weather-refresh {
	padding: 0.25rem 0.6rem;
	border: 0;
	border-radius: 4px;
	background: var(--c-bg-2);
	font-size: 0.75rem;
	color: var(--c-text-2);
	cursor: pointer;

	&:disabled {
		opacity: 0.6;
		cursor: wait;
	}
}
</style>
