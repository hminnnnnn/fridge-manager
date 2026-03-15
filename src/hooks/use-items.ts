// src/hooks/use-items.ts
'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import type { FridgeItem, DashboardStats } from '@/lib/types'

export function useItems(params?: Record<string, string>) {
  const [items, setItems] = useState<FridgeItem[]>([])
  const [loading, setLoading] = useState(true)

  const queryString = params
    ? '?' + new URLSearchParams(params).toString()
    : ''
  const stableQuery = useMemo(() => queryString, [queryString])

  const fetchItems = useCallback(async () => {
    setLoading(true)
    const res = await fetch(`/api/items${stableQuery}`)
    if (res.ok) {
      const data = await res.json()
      setItems(data.items)
    }
    setLoading(false)
  }, [stableQuery])

  useEffect(() => { fetchItems() }, [fetchItems])

  return { items, loading, refetch: fetchItems }
}

export function useStats() {
  const [stats, setStats] = useState<DashboardStats>({ total: 0, expiring_soon: 0, expired: 0 })
  const [loading, setLoading] = useState(true)

  const fetchStats = useCallback(async () => {
    setLoading(true)
    const res = await fetch('/api/stats')
    if (res.ok) {
      const data = await res.json()
      setStats(data)
    }
    setLoading(false)
  }, [])

  useEffect(() => { fetchStats() }, [fetchStats])

  return { stats, loading, refetch: fetchStats }
}
