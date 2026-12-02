import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useCompanies, useDeleteCompany, useMe, useSaveCompany } from '../api/hooks'
import { can, canCreateCompanies } from '../permissions'
import { ApiError, errorMessage } from '../api/client'
import { CHANNELS, type Channel, type Company } from '../api/types'
import { IconArchive, IconEdit, IconMore, IconTrash, IconUpload } from '../components/icons'
import { Menu } from '../components/Menu'
import { Badge, Empty, ErrorAlert, Field, Modal, Pager, Skeleton } from '../components/ui'
import { formatDate } from '../format'
import { UploadCertificateModal } from './UploadCertificateModal'
import { ArchiveCompanyModal } from './ArchiveCompanyModal'

export function CompaniesPage() {
  const [page, setPage] = useState(1)
  const q = useCompanies(page)
  const mayCreate = canCreateCompanies(useMe().data)
  const [creating, setCreating] = useState(false)
  const [renaming, setRenaming] = useState<Company | null>(null)
  const [uploading, setUploading] = useState<Company | null>(null)
  const [deleting, setDeleting] = useState<Company | null>(null)
  const [archiving, setArchiving] = useState<Company | null>(null)
  const [toast, setToast] = useState('')

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 5000)
    return () => clearTimeout(t)
  }, [toast])

  return (
    <div className="stack">
      <div className="rf-page-head">
        <div>
          <h1 style={{ margin: 0 }}>Companies</h1>
          <p className="rf-muted" style={{ margin: 0 }}>{mayCreate ? 'Every company you fiscalize invoices for.' : 'The companies you belong to.'}</p>
        </div>
        {mayCreate && <button className="rf-btn rf-btn--primary" onClick={() => setCreating(true)}>Add company</button>}
      </div>

      {q.isError && <ErrorAlert error={q.error} onRetry={() => q.refetch()} />}
      {q.isLoading && <Skeleton />}
      {q.data && q.data.data.length === 0 && (
        mayCreate
          ? <Empty title="No companies yet" text="Add the first company, then upload its TaxCore certificate." action={<button className="rf-btn rf-btn--primary" onClick={() => setCreating(true)}>Add company</button>} />
          : <Empty title="No companies yet" text="You will see a company here once you accept an invitation to it." />
      )}
      {q.data && q.data.data.length > 0 && (
        <div className="rf-table-wrap rf-table-wrap--menus">
          <table className="rf-table rf-table--stack">
            <thead>
              <tr>
                <th>Business name</th>
                <th>Channel</th>
                <th>Certificate</th>
                <th>Created</th>
                <th style={{ width: 48 }}><span className="rf-sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {q.data.data.map((c) => (
                <tr key={c.id}>
                  <td className="rf-cell-title">
                    <Link className="rf-link" to={`/companies/${c.id}`}>{c.business_name}</Link>
                    {c.archived_at && <> <Badge cls="rf-badge--neutral">Archived</Badge></>}
                  </td>
                  <td data-label="Channel">{CHANNELS.find((x) => x.value === c.channel)?.label ?? '–'}</td>
                  <td data-label="Certificate">{c.has_usable_certificate ? <Badge cls="rf-badge--success">Valid</Badge> : <Badge cls="rf-badge--warning">Needs setup</Badge>}</td>
                  <td data-label="Created">{formatDate(c.created_at)}</td>
                  <td className="rf-col-num rf-cell-actions">
                    {/* Only the actions this user may take here; no menu at all if none. */}
                    {(can(c, 'manageCertificates') || can(c, 'update') || can(c, 'archive') || can(c, 'delete')) && (
                      <Menu label={`Actions for ${c.business_name}`} buttonClass="rf-btn rf-btn--ghost rf-icon-btn rf-btn--sm" trigger={<IconMore />}>
                        {(close) => (
                          <>
                            {can(c, 'manageCertificates') && (
                              <button type="button" className="rf-menu__item" role="menuitem" onClick={() => { close(); setUploading(c) }}>
                                <IconUpload />Upload certificate
                              </button>
                            )}
                            {can(c, 'update') && (
                              <button type="button" className="rf-menu__item" role="menuitem" onClick={() => { close(); setRenaming(c) }}>
                                <IconEdit />Rename company
                              </button>
                            )}
                            {(can(c, 'archive') || can(c, 'delete')) && <div className="rf-menu__sep" role="separator" />}
                            {can(c, 'archive') && (
                              <button type="button" className="rf-menu__item" role="menuitem" onClick={() => { close(); setArchiving(c) }}>
                                <IconArchive />{c.archived_at ? 'Reactivate company' : 'Archive company'}
                              </button>
                            )}
                            {can(c, 'delete') && (
                              <button type="button" className="rf-menu__item rf-menu__item--danger" role="menuitem" onClick={() => { close(); setDeleting(c) }}>
                                <IconTrash />Delete company
                              </button>
                            )}
                          </>
                        )}
                      </Menu>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pager page={q.data.meta.current_page} last={q.data.meta.last_page} total={q.data.meta.total} onPage={setPage} />
        </div>
      )}

      {creating && <CompanyForm onClose={() => setCreating(false)} />}
      {renaming && <CompanyForm company={renaming} onClose={() => setRenaming(null)} />}
      {uploading && <UploadCertificateModal companyId={uploading.id} onClose={() => setUploading(null)} onUploaded={() => setToast('Certificate uploaded')} />}
      {deleting && <DeleteCompany company={deleting} onClose={() => setDeleting(null)} />}
      {archiving && <ArchiveCompanyModal company={archiving} onClose={() => setArchiving(null)} onDone={setToast} />}
      {toast && <div className="rf-toast toast-fixed" role="status">{toast}</div>}
    </div>
  )
}

export function CompanyForm({ company, onClose }: { company?: Company; onClose: () => void }) {
  const save = useSaveCompany(company?.id)
  const [name, setName] = useState(company?.business_name ?? '')
  // No default: the channel is exclusive and hard to change later, so it is an explicit choice.
  const [channel, setChannel] = useState<Channel | undefined>(undefined)
  const missingChannel = !company && !channel
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (missingChannel) return
    save.mutate({ business_name: name, channel }, { onSuccess: onClose })
  }
  const err = save.error ? (save.error instanceof ApiError ? errorMessage(save.error) : 'Could not save') : undefined
  return (
    <Modal
      title={company ? 'Rename company' : 'Add company'}
      onClose={onClose}
      foot={
        <>
          <button className="rf-btn rf-btn--secondary" onClick={onClose}>Cancel</button>
          <button className="rf-btn rf-btn--primary" form="company-form" disabled={save.isPending || !name.trim() || missingChannel} aria-busy={save.isPending}>
            {company ? 'Save name' : 'Add company'}
          </button>
        </>
      }
    >
      <form id="company-form" className="form" onSubmit={submit}>
        <Field label="Business name" error={err}>
          <input className="rf-input" autoFocus value={name} onChange={(e) => setName(e.target.value)} aria-invalid={!!err} />
        </Field>
        {!company && (
          <fieldset className="rf-field" style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
            <legend className="rf-label" style={{ padding: 0 }}>Fiscalization channel</legend>
            <div className="stack" style={{ gap: 10 }}>
              {CHANNELS.map((c) => (
                <label key={c.value} className="rf-check">
                  <input type="radio" name="channel" value={c.value} checked={channel === c.value} onChange={() => setChannel(c.value)} required />
                  <span>
                    {c.label}
                    <span className="rf-help" style={{ display: 'block' }}>{c.help}</span>
                  </span>
                </label>
              ))}
            </div>
            <span className="rf-help">One channel per company, so a sale is never signed twice.</span>
          </fieldset>
        )}
      </form>
    </Modal>
  )
}

function DeleteCompany({ company, onClose }: { company: Company; onClose: () => void }) {
  const del = useDeleteCompany()
  return (
    <Modal
      title={`Delete ${company.business_name}?`}
      onClose={onClose}
      foot={
        <>
          <button className="rf-btn rf-btn--secondary" onClick={onClose}>Cancel</button>
          <button className="rf-btn rf-btn--danger" disabled={del.isPending} onClick={() => del.mutate(company.id, { onSuccess: onClose })}>
            {del.isPending ? 'Deleting…' : 'Delete company'}
          </button>
        </>
      }
    >
      <div className="stack" style={{ gap: 12 }}>
        <p style={{ margin: 0 }}>This permanently deletes the company, its certificates and all of its invoices. It cannot be undone.</p>
        <p className="rf-muted rf-sm" style={{ margin: 0 }}>
          Only a company that never fiscalized an invoice can be deleted, or one archived more than 5 years after its last fiscalized invoice. Otherwise archive it: its records must be kept for an audit.
        </p>
        {/* A 409 is an expected refusal (fiscal records to keep, or invoices to resend): say why, without the generic failure wording. */}
        {del.error instanceof ApiError && del.error.status === 409 ? (
          <div className="rf-alert rf-alert--warning" role="alert"><div>{del.error.message}</div></div>
        ) : (
          del.isError && <ErrorAlert error={del.error} />
        )}
      </div>
    </Modal>
  )
}
