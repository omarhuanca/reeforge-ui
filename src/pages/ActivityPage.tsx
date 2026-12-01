import { Navigate } from 'react-router-dom'
import { useMe } from '../api/hooks'
import { Skeleton } from '../components/ui'
import { ActivityTable } from './ActivityTable'

/** Everything recorded, including sign-ins: Worth It (Super Admin) only. */
export function ActivityPage() {
  const me = useMe()
  if (me.isLoading) return <Skeleton />
  if (!me.data?.is_platform_admin) return <Navigate to="/" replace />

  return (
    <div className="stack">
      <div className="rf-page-head">
        <div>
          <h1 style={{ margin: 0 }}>Activity</h1>
          <p className="rf-muted" style={{ margin: 0 }}>Who did what in every company, and the sign-ins. Kept 5 years; nobody can edit it.</p>
        </div>
      </div>
      <ActivityTable />
    </div>
  )
}
