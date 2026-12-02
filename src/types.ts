export type Cleaner = {
  id: string
  name: string
  area: string
  maxVisitsPerDay: number
}

export type Customer = {
  id: string
  name: string
  area: string
  regularCleanerId: string
  history: Record<string, number>
}

export type VisitStatus =
  | 'ok'
  | 'substitute'
  | 'needs_approval'
  | 'no_substitute'
  | 'rescheduled'
  | 'cancelled'

export type Visit = {
  id: string
  customerId: string
  date: string
  cleanerId: string | null
  status: VisitStatus
}

export type Absence = {
  cleanerId: string
  from: string
  to: string
}