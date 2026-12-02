import type { Cleaner, Customer, Visit } from './types'

// Fixed "today" so the demo always works the same way
export const TODAY = '2026-12-07'

export const cleaners: Cleaner[] = [
  { id: 'c1', name: 'Liisa', area: 'Helsinki', maxVisitsPerDay: 2 },
  { id: 'c2', name: 'Mikko', area: 'Helsinki', maxVisitsPerDay: 2 },
  { id: 'c3', name: 'Sara', area: 'Espoo', maxVisitsPerDay: 2 },
]

export const customers: Customer[] = [
  // Liisa's regular customers
  { id: 'k1', name: 'Virtanen', area: 'Helsinki', regularCleanerId: 'c1', history: { c1: 20, c2: 3 } },
  { id: 'k2', name: 'Korhonen', area: 'Espoo', regularCleanerId: 'c1', history: { c1: 12, c3: 4 } },
  { id: 'k3', name: 'Nieminen', area: 'Vantaa', regularCleanerId: 'c1', history: { c1: 6 } },
  // Mikko's regular customers
  { id: 'k4', name: 'Mäkinen', area: 'Helsinki', regularCleanerId: 'c2', history: { c2: 10 } },
  { id: 'k5', name: 'Laine', area: 'Helsinki', regularCleanerId: 'c2', history: { c2: 8 } },
  // Sara's regular customers
  { id: 'k6', name: 'Heikkinen', area: 'Espoo', regularCleanerId: 'c3', history: { c3: 9 } },
  { id: 'k7', name: 'Koskinen', area: 'Espoo', regularCleanerId: 'c3', history: { c3: 7 } },
]

export const visits: Visit[] = [
  { id: 'v1', customerId: 'k1', date: '2026-12-09', cleanerId: 'c1', status: 'ok' },
  { id: 'v2', customerId: 'k2', date: '2026-12-14', cleanerId: 'c1', status: 'ok' },
  { id: 'v3', customerId: 'k3', date: '2026-12-15', cleanerId: 'c1', status: 'ok' },
  { id: 'v4', customerId: 'k4', date: '2026-12-15', cleanerId: 'c2', status: 'ok' },
  { id: 'v5', customerId: 'k5', date: '2026-12-15', cleanerId: 'c2', status: 'ok' },
  { id: 'v6', customerId: 'k6', date: '2026-12-15', cleanerId: 'c3', status: 'ok' },
  { id: 'v7', customerId: 'k7', date: '2026-12-15', cleanerId: 'c3', status: 'ok' },
  { id: 'v8', customerId: 'k1', date: '2026-12-18', cleanerId: 'c1', status: 'ok' },
]