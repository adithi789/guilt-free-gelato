import { useEffect, useState } from 'react'
import { HOURS } from '../data'

export const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

// "21:30" -> 1290 (minutes since midnight), so times are easy to compare
function toMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

// "22:00" -> "10 pm", "11:30" -> "11:30 am"
export function formatTime(time: string): string {
  const [hours, minutes] = time.split(':').map(Number)
  const suffix = hours >= 12 ? 'pm' : 'am'
  const hour12 = hours % 12 || 12
  return minutes ? `${hour12}:${String(minutes).padStart(2, '0')} ${suffix}` : `${hour12} ${suffix}`
}

export type OpenStatus = { isOpen: boolean; label: string; detail: string }

export function getOpenStatus(now = new Date()): OpenStatus {
  const today = now.getDay()
  const minutesNow = now.getHours() * 60 + now.getMinutes()
  const todayHours = HOURS[today]

  if (todayHours && minutesNow >= toMinutes(todayHours.open) && minutesNow < toMinutes(todayHours.close)) {
    return { isOpen: true, label: 'Open now', detail: `until ${formatTime(todayHours.close)}` }
  }

  if (todayHours && minutesNow < toMinutes(todayHours.open)) {
    return { isOpen: false, label: 'Closed', detail: `opens at ${formatTime(todayHours.open)}` }
  }

  // Look ahead for the next day the shop opens
  for (let i = 1; i <= 7; i++) {
    const day = (today + i) % 7
    const hours = HOURS[day]
    if (hours) {
      const when = i === 1 ? 'tomorrow' : DAY_NAMES[day]
      return { isOpen: false, label: 'Closed', detail: `opens ${when} at ${formatTime(hours.open)}` }
    }
  }

  return { isOpen: false, label: 'Closed', detail: '' }
}

// Re-checks every minute so the badge flips at opening and closing time
export function useOpenStatus(): OpenStatus {
  const [status, setStatus] = useState(() => getOpenStatus())

  useEffect(() => {
    const timer = window.setInterval(() => setStatus(getOpenStatus()), 60 * 1000)
    return () => window.clearInterval(timer)
  }, [])

  return status
}

// "Open daily, 11 am – 10 pm" when every day has the same hours
export function hoursSummary(): string {
  const days = Object.values(HOURS)
  const first = days[0]
  const allSame = first && days.every((d) => d && d.open === first.open && d.close === first.close)
  return allSame && first ? `Open daily, ${formatTime(first.open)} – ${formatTime(first.close)}` : 'See our hours below'
}
