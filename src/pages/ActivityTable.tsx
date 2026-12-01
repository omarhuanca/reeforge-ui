import { useState } from 'react'
import { useAudit, useCompanyAudit } from '../api/hooks'
import type { AuditFilters } from '../api/types'
import { Empty, ErrorAlert, Pager, Skeleton } from '../components/ui'
import { formatDate } from '../format'
import { ACTION_OPTIONS, actionLabel, actorLabel, detailText } from './activity'

/**
 * The audit table shared by a company's Activity tab and the Super Admin's
 * global page: filters by action and dates, newest first, 50 per page.
 */
export function ActivityTable({ companyId }: { companyId?: number }) {
  const [page, setPage] = useState(1)
  const [filters, setFilters] = useState<AuditFilters>({})
  // One company's activity, or everything (the Super Admin's global page, which also shows the company).
  const forCompany = useCompanyAudit(companyId ?? 0, page, filters, companyId !== undefined)
  const all = useAudit(page, filters, companyId === undefined)
  const q = companyId !== undefined ? forCompany : all
  const showCompany = companyId === undefined
  const set = (f: Partial<AuditFilters>) => { setFilters((old) => ({ ...old, ...f })); setPage(1) }

  return (
    <div className="stack">
      <div className="rf-toolbar">
        <label className="rf-field" style={{ minWidth: 220 }}>
          <span className="rf-label">Action</span>
          <select className="rf-select" value={filters.action ?? ''} onChange={(e) => set({ action: e.target.value || undefined })}>
            <option value="">All actions</option>
            {ACTION_OPTIONS.map((a) => <option key={a.value} value={a.value}>{a.label}</option>)}
          </select>
        </label>
        <label className="rf-field">
          <span className="rf-label">From</span>
          <input className="rf-input" type="date" value={filters.from ?? ''} onChange={(e) => set({ from: e.target.value || undefined })} />
        </label>
        <label className="rf-field">
          <span className="rf-label">To</span>
          <input className="rf-input" type="date" value={filters.to ?? ''} min={filters.from} onChange={(e) => set({ to: e.target.value || undefined })} />
        </label>
      </div>

      {q.isError && <ErrorAlert error={q.error} onRetry={() => q.refetch()} />}
      {q.isLoading && <Skeleton />}
      {q.data && q.data.data.length === 0 && <Empty compact title="No activity" text="Nothing has been recorded for these filters." />}
      {q.data && q.data.data.length > 0 && (
        <div className="rf-table-wrap">
          <table className="rf-table rf-table--stack">
            <thead>
              <tr>
                <th>When</th>
                {showCompany && <th>Company</th>}
                <th>Who</th>
                <th>What</th>
                <th>Details</th>
                <th>IP</th>
              </tr>
            </thead>
            <tbody>
              {q.data.data.map((e) => (
                <tr key={e.id}>
                  <td data-label="When">{formatDate(e.occurred_at)}</td>
                  {showCompany && <td data-label="Company">{e.company?.name ?? '—'}</td>}
                  <td data-label="Who">{actorLabel(e.actor)}</td>
                  <td className="rf-cell-title" data-label="What">{actionLabel(e.action)}</td>
                  <td className="rf-cell-block" data-label="Details">{detailText(e) || '—'}</td>
                  <td data-label="IP" className="rf-muted rf-sm">{e.ip ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pager page={q.data.meta.current_page} last={q.data.meta.last_page} total={q.data.meta.total} onPage={setPage} />
        </div>
      )}
    </div>
  )
}
