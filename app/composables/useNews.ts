import type { DailyBriefing } from '#shared/types/daily-data'

export function useNews() {
	const { data, loading, error, stale, fetchData, refresh } = useDailyData<DailyBriefing>('zaobao')
	return {
		zaobao: data,
		zaobaoLoading: loading,
		zaobaoError: error,
		zaobaoStale: stale,
		fetchZaobao: fetchData,
		refreshZaobao: refresh,
	}
}
