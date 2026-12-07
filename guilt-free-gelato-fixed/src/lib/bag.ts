import { useCallback, useEffect, useMemo, useState } from 'react'

export type BagItem = {
  key: string
  name: string
  detail?: string
  unitPrice: number
  qty: number
}

export type NewBagItem = Omit<BagItem, 'key' | 'qty'>

const STORAGE_KEY = 'guilt-free-gelato-bag'

const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })

export function formatPrice(amount: number): string {
  return rupees.format(amount)
}

function isBagItem(value: unknown): value is BagItem {
  const item = value as BagItem
  return (
    typeof item === 'object' &&
    item !== null &&
    typeof item.key === 'string' &&
    typeof item.name === 'string' &&
    typeof item.unitPrice === 'number' &&
    typeof item.qty === 'number' &&
    item.qty > 0
  )
}

// Loads the saved bag, so it survives a page refresh
function loadBag(): BagItem[] {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    const parsed: unknown = saved ? JSON.parse(saved) : []
    return Array.isArray(parsed) ? parsed.filter(isBagItem) : []
  } catch {
    return []
  }
}

export function useBag() {
  const [items, setItems] = useState<BagItem[]>(loadBag)

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch {
      // Storage can be unavailable (private mode, embedded previews). The bag still works for this visit.
    }
  }, [items])

  // Adding the same item with the same options again increases its quantity instead of adding a new line
  const add = useCallback((item: NewBagItem) => {
    const key = `${item.name}|${item.detail ?? ''}|${item.unitPrice}`
    setItems((current) => {
      const existing = current.find((i) => i.key === key)
      if (existing) {
        return current.map((i) => (i.key === key ? { ...i, qty: i.qty + 1 } : i))
      }
      return [...current, { ...item, key, qty: 1 }]
    })
  }, [])

  const setQty = useCallback((key: string, qty: number) => {
    setItems((current) =>
      qty <= 0 ? current.filter((i) => i.key !== key) : current.map((i) => (i.key === key ? { ...i, qty } : i)),
    )
  }, [])

  const remove = useCallback((key: string) => {
    setItems((current) => current.filter((i) => i.key !== key))
  }, [])

  const clear = useCallback(() => setItems([]), [])

  const count = useMemo(() => items.reduce((sum, i) => sum + i.qty, 0), [items])
  const total = useMemo(() => items.reduce((sum, i) => sum + i.qty * i.unitPrice, 0), [items])

  return { items, add, setQty, remove, clear, count, total }
}

export type Bag = ReturnType<typeof useBag>
