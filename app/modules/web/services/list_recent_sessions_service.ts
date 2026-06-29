import { inject } from '@adonisjs/core'

import AuditLog from '#modules/audits/models/audit_log'

export type WebSession = {
  id: number
  userId: number | null
  userName: string | null
  ipAddress: string | null
  userAgent: string | null
  resource: string
  action: string
  createdAt: string | null
}

/**
 * Inertia (web) read model for the Sessions page.
 *
 * Since this project uses stateless JWT auth, there is no server-side session
 * store. This service surfaces recent authentication activity from the audit
 * logs (sign-ins, sign-ups, logouts) as a proxy for "sessions", giving admins
 * visibility into who has been authenticating and from where.
 */
@inject()
export default class ListRecentSessionsService {
  async run(): Promise<{ sessions: WebSession[] }> {
    const recentAuthEvents = await AuditLog.query()
      .leftJoin('users', 'audit_logs.user_id', 'users.id')
      .select('audit_logs.*')
      .select('users.full_name as user_name')
      .where('resource', 'auth')
      .andWhere((query) => {
        query.where('action', 'login').orWhere('action', 'register').orWhere('action', 'logout')
      })
      .orderBy('created_at', 'desc')
      .limit(50)

    return {
      sessions: recentAuthEvents.map((log) => ({
        id: log.id,
        userId: log.user_id,
        userName: (log as any).$extras?.user_name ?? null,
        ipAddress: log.ip_address,
        userAgent: log.user_agent,
        resource: log.resource,
        action: log.action,
        createdAt: log.created_at?.toISO() ?? null,
      })),
    }
  }
}
