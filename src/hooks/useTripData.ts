import { useCallback, useEffect, useState } from 'react'
import { tripRepository } from '../lib/storage'
import type { TripData, TripUpdater } from '../types/trip'

export function useTripData() {
  const [data, setData] = useState<TripData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const trip = await tripRepository.getTrip()
        if (!cancelled) {
          setData(trip)
          setError(null)
        }
      } catch {
        if (!cancelled) setError('無法載入行程資料，請重新整理頁面。')
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const updateTrip = useCallback((updater: TripUpdater) => {
    setData((prev) => {
      if (!prev) return prev
      const next = updater(prev)
      setSaving(true)
      void tripRepository
        .saveTrip(next)
        .catch(() => setError('儲存失敗，請稍後再試。'))
        .finally(() => setSaving(false))
      return next
    })
  }, [])

  const resetTrip = useCallback(async () => {
    setLoading(true)
    try {
      const fresh = await tripRepository.resetTrip()
      setData(fresh)
      setError(null)
    } catch {
      setError('重設失敗，請稍後再試。')
    } finally {
      setLoading(false)
    }
  }, [])

  return { data, loading, error, saving, updateTrip, resetTrip }
}
