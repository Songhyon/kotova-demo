import { describe, expect, it } from 'vitest'
import { cleaners, customers, visits, TODAY } from './data'
import { applyAbsence, approve, reschedule } from './logic'
import type { Absence, Visit } from './types'

const ABSENCE: Absence = { cleanerId: 'c1', from: '2026-12-09', to: '2026-12-16' }

const run = () => applyAbsence(visits, ABSENCE, customers, cleaners, TODAY)
const find = (list: Visit[], id: string) => list.find((v) => v.id === id)!

describe('applyAbsence', () => {
  it('picks the substitute who has cleaned the home before', () => {
    const v2 = find(run(), 'v2') // Korhonen, Sara has been there 4 times
    expect(v2.cleanerId).toBe('c3')
    expect(v2.status).toBe('substitute')
  })

  it('needs supervisor approval when the visit is under 5 days away', () => {
    const v1 = find(run(), 'v1') // 9.12, today is 7.12
    expect(v1.cleanerId).toBe('c2')
    expect(v1.status).toBe('needs_approval')
  })

  it('marks no_substitute when everyone is full that day', () => {
    const v3 = find(run(), 'v3') // 15.12, Mikko + Sara already have 2 visits
    expect(v3.cleanerId).toBeNull()
    expect(v3.status).toBe('no_substitute')
  })

  it('does not touch visits outside the absence', () => {
    const v8 = find(run(), 'v8') // 18.12
    expect(v8.cleanerId).toBe('c1')
    expect(v8.status).toBe('ok')
  })

  it('does not change the original list', () => {
    run()
    expect(find(visits, 'v1').status).toBe('ok')
  })
})

describe('supervisor actions', () => {
  it('approve turns needs_approval into substitute', () => {
    const approved = approve(run(), 'v1')
    expect(find(approved, 'v1').status).toBe('substitute')
  })

  it('reschedule moves the visit to the first free day with the regular cleaner', () => {
    const moved = reschedule(run(), 'v3', ABSENCE, customers, cleaners)
    const v3 = find(moved, 'v3')
    expect(v3.date).toBe('2026-12-17')
    expect(v3.cleanerId).toBe('c1')
    expect(v3.status).toBe('rescheduled')
  })

  it('reschedule skips a day when the regular cleaner is already full', () => {
    const full: Visit[] = [
      ...run(),
      { id: 'x1', customerId: 'k4', date: '2026-12-17', cleanerId: 'c1', status: 'ok' },
      { id: 'x2', customerId: 'k5', date: '2026-12-17', cleanerId: 'c1', status: 'ok' },
    ]
    const v3 = find(reschedule(full, 'v3', ABSENCE, customers, cleaners), 'v3')
    expect(v3.date).toBe('2026-12-18')
  })
})