import { Head } from '@inertiajs/react'
import { useMemo, useState } from 'react'
import { Search, Shield } from 'lucide-react'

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
import { PageHeader } from '~/components/page_header'

interface SessionRow {
  id: number
  userId: number | null
  userName: string | null
  ipAddress: string | null
  userAgent: string | null
  resource: string
  action: string
  createdAt: string | null
}

interface SessionsPageProps {
  sessions: SessionRow[]
}

const ACTION_BADGE: Record<string, 'success' | 'secondary' | 'destructive'> = {
  login: 'success',
  register: 'success',
  logout: 'destructive',
}

function formatDateTime(iso: string | null): string {
  if (!iso) return '-'
  return new Date(iso).toLocaleString()
}

function truncateAgent(agent: string | null): string {
  if (!agent) return '-'
  if (agent.length > 60) return agent.slice(0, 60) + '…'
  return agent
}

export default function SessionsPage({ sessions }: SessionsPageProps) {
  const [search, setSearch] = useState('')

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return sessions
    return sessions.filter(
      (session) =>
        (session.userName ?? '').toLowerCase().includes(term) ||
        session.action.toLowerCase().includes(term) ||
        (session.ipAddress ?? '').includes(term)
    )
  }, [sessions, search])

  return (
    <MainLayout>
      <Head title="Sessions" />

      <div className="space-y-6">
        <PageHeader
          title="Active Sessions"
          description="Recent authentication activity across the platform. Since this app uses stateless JWT tokens, sessions represent recent login events rather than server-side sessions."
        />

        <div className="relative max-w-sm">
          <Search className="absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search sessions..."
            className="w-full ps-9"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <Card>
          <CardHeader>
            <CardHeading>
              <div className="flex items-center gap-2.5">
                <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Shield className="size-4" />
                </div>
                <CardTitle>Recent Authentication Events</CardTitle>
              </div>
            </CardHeading>
            <CardToolbar>
              <Badge variant="secondary" appearance="light" size="sm">
                {sessions.length} events
              </Badge>
            </CardToolbar>
          </CardHeader>
          <CardContent>
            {filtered.length === 0 ? (
              <div className="py-10 text-center text-sm text-muted-foreground">
                No authentication events found.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-border text-xs uppercase text-muted-foreground">
                      <th className="px-3 py-2.5 font-medium">Time</th>
                      <th className="px-3 py-2.5 font-medium">User</th>
                      <th className="px-3 py-2.5 font-medium">Action</th>
                      <th className="px-3 py-2.5 font-medium">IP Address</th>
                      <th className="px-3 py-2.5 font-medium">User Agent</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((session) => (
                      <tr key={session.id} className="border-b border-border last:border-0">
                        <td className="whitespace-nowrap px-3 py-2.5 text-muted-foreground">
                          {formatDateTime(session.createdAt)}
                        </td>
                        <td className="px-3 py-2.5 font-medium">
                          {session.userName ?? (
                            <span className="text-muted-foreground">Unknown</span>
                          )}
                        </td>
                        <td className="px-3 py-2.5">
                          <Badge
                            variant={ACTION_BADGE[session.action] ?? 'secondary'}
                            appearance="light"
                            size="sm"
                          >
                            {session.action}
                          </Badge>
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5 font-mono text-xs">
                          {session.ipAddress ?? '-'}
                        </td>
                        <td className="max-w-xs truncate px-3 py-2.5 text-muted-foreground">
                          {truncateAgent(session.userAgent)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  )
}
