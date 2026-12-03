import { useState } from 'react'
import { cleaners, customers, visits as startVisits, TODAY } from './data'
import { applyAbsence, approve, cancel, reschedule } from './logic'
import type { Absence, Visit, VisitStatus } from './types'

const ABSENCE: Absence = { cleanerId: 'c1', from: '2026-12-09', to: '2026-12-16' }
// 2026-12-09 → 9.12.2026 (Finnish date format)
function fiDate(iso: string): string {
  const [year, month, day] = iso.split('-')
  return `${Number(day)}.${Number(month)}.${year}`
}

const STATUS_TEXT: Record<VisitStatus, string> = {
  ok: 'Normaali',
  substitute: 'Sijainen löytyi',
  needs_approval: 'Vaatii hyväksynnän',
  no_substitute: 'Ei sijaista',
  rescheduled: 'Siirretty',
  cancelled: 'Peruttu',
}

// Short "why" text under the status, so the supervisor understands the situation
const REASON: Partial<Record<VisitStatus, string>> = {
  needs_approval: 'alle 5 päivää → työnjohtaja päättää',
  no_substitute: 'kaikki siivoojat täynnä tänä päivänä',
  rescheduled: 'vakisiivoojalle poissaolon jälkeen',
}

// Which group each status belongs to
const NEEDS_ACTION: VisitStatus[] = ['needs_approval', 'no_substitute']
const HANDLED: VisitStatus[] = ['substitute', 'rescheduled', 'cancelled']

function App() {
  const [visits, setVisits] = useState<Visit[]>(startVisits)

  const cleanerName = (id: string | null) =>
    cleaners.find((c) => c.id === id)?.name ?? '–'

  // How many times the cleaner has been at this customer's home before
  function timesVisited(v: Visit): number {
    const customer = customers.find((c) => c.id === v.customerId)!
    return v.cleanerId ? customer.history[v.cleanerId] ?? 0 : 0
  }

  const sorted = [...visits].sort((a, b) => a.date.localeCompare(b.date))

  // Summary for the supervisor: how many visits are in each state
  const count = (s: VisitStatus) => visits.filter((v) => v.status === s).length
  const affected = visits.filter((v) => v.status !== 'ok').length

  // Split the visits into three groups
  const needsAction = sorted.filter((v) => NEEDS_ACTION.includes(v.status))
  const handled = sorted.filter((v) => HANDLED.includes(v.status))
  const normal = sorted.filter((v) => v.status === 'ok')

  // One table of visits (used for every group)
  function visitTable(rows: Visit[], muted = false) {
    return (
      <table className={muted ? 'muted' : undefined}>
        <thead>
          <tr>
            <th>Päivä</th>
            <th>Asiakas</th>
            <th>Siivooja</th>
            <th>Käynyt ennen</th>
            <th>Tila</th>
            <th>Toiminnot</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((v) => (
            <tr key={v.id}>
              <td>{fiDate(v.date)}</td>
              <td>{customers.find((c) => c.id === v.customerId)?.name}</td>
              <td>{cleanerName(v.cleanerId)}</td>
              <td>{v.cleanerId ? `${timesVisited(v)} kertaa` : '–'}</td>
              <td>
                <span className={`status ${v.status}`}>{STATUS_TEXT[v.status]}</span>
                {REASON[v.status] && <div className="reason">{REASON[v.status]}</div>}
              </td>
              <td>
                {v.status === 'needs_approval' && (
                  <>
                    <button onClick={() => setVisits(approve(visits, v.id))}>Hyväksy</button>
                    <button className="secondary" onClick={() => setVisits(cancel(visits, v.id))}>Peru</button>
                  </>
                )}
                {v.status === 'no_substitute' && (
                  <>
                    <button onClick={() => setVisits(reschedule(visits, v.id, ABSENCE, customers, cleaners))}>
                      Siirrä vakisiivoojalle
                    </button>
                    <button className="secondary" onClick={() => setVisits(cancel(visits, v.id))}>Peru</button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    )
  }

  return (
    <main>
      <h1>Vakisiivooja</h1>
      <p>
        Kun siivooja on poissa, demo etsii hänen asiakkailleen sijaisen, joka on{' '}
        <b>käynyt kodissa ennenkin</b>. Tänään on {fiDate(TODAY)} (kiinteä päivä demoa varten).
      </p>
      <p>
        <b>Kokeile:</b> 1) paina "Liisa poissa" · 2) hyväksy Virtasen sijainen (alle 5 päivää,
        työnjohtaja päättää) · 3) Niemiselle ei löydy ketään → siirrä käynti Liisalle poissaolon
        jälkeen.
      </p>

      <button onClick={() => setVisits(applyAbsence(visits, ABSENCE, customers, cleaners, TODAY))}>
        Liisa poissa 9.–16.12. → etsi sijaiset
      </button>
      <button className="secondary" onClick={() => setVisits(startVisits)}>
        Palauta alkutilanne
      </button>

      {affected === 0 ? (
        // Before the absence: one normal list
        visitTable(sorted)
      ) : (
        <>
          <p>
            <b>Poissaolo koskee {affected} käyntiä:</b> {count('substitute')} sijainen löytyi ·{' '}
            {count('needs_approval')} vaatii hyväksynnän · {count('no_substitute')} ilman sijaista
            {count('rescheduled') > 0 && ` · ${count('rescheduled')} siirretty`}
            {count('cancelled') > 0 && ` · ${count('cancelled')} peruttu`}
          </p>

          {needsAction.length > 0 && (
            <section className="group action">
              <h2>⚠️ Vaatii toimenpiteitä ({needsAction.length})</h2>
              {visitTable(needsAction)}
            </section>
          )}

          {handled.length > 0 && (
            <section className="group handled">
              <h2>✅ Hoidettu ({handled.length})</h2>
              {visitTable(handled)}
            </section>
          )}

          <section className="group">
            <h2>Muut käynnit ({normal.length}) – ei muutoksia</h2>
            {visitTable(normal, true)}
          </section>
        </>
      )}
    </main>
  )
}

export default App