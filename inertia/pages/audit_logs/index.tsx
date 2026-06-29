import { Head, Link, usePage } from '@inertiajs/react'
import { useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, Search, ShieldAlert } from 'lucide-react'

import { MainLayout } from '~/layouts'
import {
  Card,
  CardContent,
  CardHeader,
  CardHeading,
  CardTitle,
  CardToolbar,
} from '~/components/ui/card'
import { Badge } from '~/components/ui/badge'
import { Input } from '~/components/ui/input'
import { Button } from '~/components/ui/button'
import { PageHeader } from '~/components/page_header'

interface AuditLogRow {
  id: number
  userId: number | null
  userName: string | null
  sessionId: string | null
  ipAddress: string | null
  userAgent: string | null
  resource: string
  action: string
  context: string | null
  resourceId: number | null
  method: string | null
  url: string | null
  result: 'granted' | 'denied'
  reason: string | null
  responseCode: number | null
  createdAt: string | null
}

interface AuditLogsPageProps {
  logs: AuditLogRow[]
  total: number
  page: number
  perPage: number
}

const ACTION_BADGE: Record<string, 'success' | 'info' | 'warning' | 'destructive' | 'secondary'> = {
  login: 'success',
  logout: 'secondary',
  create: 'success',
  read: 'info',
  list: 'info',
  update: 'warning',
  delete: 'destructive',
  register: 'success',
}

const RESULT_BADGE: Record<string, 'success' | 'destructive'> = {
  granted: 'success',
  denied: 'destructive',
}

function formatDateTime(iso: string | null): string {
  if (!iso) return '-'
  const date = new Date(iso)
  return date.toLocaleString()
}

function truncateAgent(agent: string | null): string {
  if (!agent) return '-'
  if (agent.length > 60) return agent.slice(0, 60) + '…'
  return agent
}

export default function AuditLogsPage({ logs, total, page, perPage }: AuditLogsPageProps) {
  const { url } = usePage()
  const [search, setSearch] = useState('')

  const totalPages = Math.ceil(total / perPage)

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return logs
    return logs.filter(
      (log) =>
        (log.userName ?? '').toLowerCase().includes(term) ||
        log.resource.toLowerCase().includes(term) ||
        log.action.toLowerCase().includes(term) ||
        (log.ipAddress ?? '').includes(term) ||
        (log.url ?? '').toLowerCase().includes(term)
    )
  }, [logs, search])

  const buildUrl = (params: Record<string, string | number>) => {
    const searchParams = new URLSearchParams(url.split('?')[1] ?? '')
    for (const [key, value] of Object.entries(params)) {
      if (value) {
        searchParams.set(key, String(value))
      } else {
        searchParams.delete(key)
      }
    }
    const qs = searchParams.toString()
    return qs ? `/audit-logs?${qs}` : '/audit-logs'
  }

  return (
    <MainLayout>
      <Head title="Audit Logs" />

      <div className="space-y-6">
        <PageHeader
          title="Audit Logs"
          description="Detailed audit trail of permission checks and authentication events."
        />

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative max-w-sm grow">
            <Search className="absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search logs..."
              className="w-full ps-9"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardHeading>
              <div className="flex items-center gap-2.5">
                <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <ShieldAlert className="size-4" />
                </div>
                <CardTitle>Audit Log Entries</CardTitle>
              </div>
            </CardHeading>
            <CardToolbar>
              <Badge variant="secondary" appearance="light" size="sm">
                {total} total
              </Badge>
            </CardToolbar>
          </CardHeader>
          <CardContent>
            {filtered.length === 0 ? (
              <div className="py-10 text-center text-sm text-muted-foreground">
                No audit logs found.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-border text-xs uppercase text-muted-foreground">
                      <th className="px-3 py-2.5 font-medium">Time</th>
                      <th className="px-3 py-2.5 font-medium">User</th>
                      <th className="px-3 py-2.5 font-medium">Resource</th>
                      <th className="px-3 py-2.5 font-medium">Action</th>
                      <th className="px-3 py-2.5 font-medium">Result</th>
                      <th className="px-3 py-2.5 font-medium">IP</th>
                      <th className="px-3 py-2.5 font-medium">Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((log) => (
                      <tr key={log.id} className="border-b border-border last:border-0">
                        <td className="whitespace-nowrap px-3 py-2.5 text-muted-foreground">
                          {formatDateTime(log.createdAt)}
                        </td>
                        <td className="px-3 py-2.5 font-medium">
                          {log.userName ?? <span className="text-muted-foreground">System</span>}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5">{log.resource}</td>
                        <td className="px-3 py-2.5">
                          <Badge
                            variant={ACTION_BADGE[log.action] ?? 'secondary'}
                            appearance="light"
                            size="sm"
                          >
                            {log.action}
                          </Badge>
                        </td>
                        <td className="px-3 py-2.5">
                          <Badge
                            variant={RESULT_BADGE[log.result] ?? 'secondary'}
                            appearance="light"
                            size="sm"
                          >
                            {log.result}
                          </Badge>
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5 font-mono text-xs">
                          {log.ipAddress ?? '-'}
                        </td>
                        <td className="max-w-xs truncate px-3 py-2.5 text-muted-foreground">
                          {log.reason ?? log.url ?? truncateAgent(log.userAgent)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-border pt-4">
                <p className="text-sm text-muted-foreground">
                  Page {page} of {totalPages} ({total} entries)
                </p>
                <div className="flex items-center gap-2">
                  {page > 1 && (
                    <Link href={buildUrl({ page: page - 1 })}>
                      <Button variant="outline" size="sm">
                        <ArrowLeft className="mr-1 size-4" />
                        Previous
                      </Button>
                    </Link>
                  )}
                  {page < totalPages && (
                    <Link href={buildUrl({ page: page + 1 })}>
                      <Button variant="outline" size="sm">
                        Next
                        <ArrowRight className="ml-1 size-4" />
                      </Button>
                    </Link>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  )
}
