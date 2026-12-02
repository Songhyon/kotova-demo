import type { Absence, Cleaner, Customer, Visit } from './types'

// Changes closer than this need a supervisor's approval
export const URGENT_DAYS = 5

export function daysBetween(from: string, to: string): number {
  const ms = Date.parse(to) - Date.parse(from)
  return Math.round(ms / 86_400_000)
}

export function addDays(date: string, days: number): string {
  const d = new Date(date + 'T00:00:00Z')
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

function isAbsent(cleanerId: string, date: string, absence: Absence): boolean {
  return cleanerId === absence.cleanerId && date >= absence.from && date <= absence.to
}

// How many visits a cleaner already has that day
function bookedCount(visits: Visit[], cleanerId: string, date: string): number {
  return visits.filter(
    (v) => v.cleanerId === cleanerId && v.date === date && v.status !== 'cancelled',
  ).length
}

// Best substitute for one visit, or null if nobody fits
export function suggestSubstitute(
  visit: Visit,
  absence: Absence,
  visits: Visit[],
  customers: Customer[],
  cleaners: Cleaner[],
): Cleaner | null {
  const customer = customers.find((c) => c.id === visit.customerId)!

  const free = cleaners.filter(
    (c) =>
      !isAbsent(c.id, visit.date, absence) &&
      bookedCount(visits, c.id, visit.date) < c.maxVisitsPerDay,
  )

  free.sort((a, b) => {
    const familiar = (customer.history[b.id] ?? 0) - (customer.history[a.id] ?? 0)
    if (familiar !== 0) return familiar
    const nearA = a.area === customer.area ? 1 : 0
    const nearB = b.area === customer.area ? 1 : 0
    return nearB - nearA
  })

  return free[0] ?? null
}

// Mark a cleaner absent and handle every visit it affects
export function applyAbsence(
  visits: Visit[],
  absence: Absence,
  customers: Customer[],
  cleaners: Cleaner[],
  today: string,
): Visit[] {
  const result = visits.map((v) => ({ ...v }))

  for (const v of result) {
    if (v.status !== 'ok' || v.cleanerId === null) continue
    if (!isAbsent(v.cleanerId, v.date, absence)) continue

    const sub = suggestSubstitute(v, absence, result, customers, cleaners)

    if (!sub) {
      v.cleanerId = null
      v.status = 'no_substitute'
    } else if (daysBetween(today, v.date) < URGENT_DAYS) {
      v.cleanerId = sub.id
      v.status = 'needs_approval'
    } else {
      v.cleanerId = sub.id
      v.status = 'substitute'
    }
  }

  return result
}

// ---------- Supervisor actions ----------

// Supervisor approves the suggested substitute
export function approve(visits: Visit[], visitId: string): Visit[] {
  return visits.map((v) =>
    v.id === visitId ? { ...v, status: 'substitute' } : v,
  )
}

// Supervisor cancels the visit
export function cancel(visits: Visit[], visitId: string): Visit[] {
  return visits.map((v) =>
    v.id === visitId ? { ...v, cleanerId: null, status: 'cancelled' } : v,
  )
}

// Move the visit to the first free day after the absence, with the regular cleaner
export function reschedule(
  visits: Visit[],
  visitId: string,
  absence: Absence,
  customers: Customer[],
  cleaners: Cleaner[],
): Visit[] {
  const visit = visits.find((v) => v.id === visitId)!
  const customer = customers.find((c) => c.id === visit.customerId)!
  const regular = cleaners.find((c) => c.id === customer.regularCleanerId)!

  let date = addDays(absence.to, 1)
  while (bookedCount(visits, regular.id, date) >= regular.maxVisitsPerDay) {
    date = addDays(date, 1)
  }

  return visits.map((v) =>
    v.id === visitId
      ? { ...v, date, cleanerId: regular.id, status: 'rescheduled' }
      : v,
  )
}