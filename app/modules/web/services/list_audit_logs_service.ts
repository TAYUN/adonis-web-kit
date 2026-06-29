import { inject } from '@adonisjs/core'

import AuditLog from '#modules/audits/models/audit_log'
import AuditRepository from '#modules/audits/repositories/audit_repository'

export type WebAuditLog = {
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

export interface AuditLogsFilters {
  resource?: string
  action?: string
  result?: 'granted' | 'denied'
  page?: number
  perPage?: number
}

export interface AuditLogsResult {
  logs: WebAuditLog[]
  total: number
  page: number
  perPage: number
}

/**
 * Inertia (web) read model for the Audit Logs page.
 *
 * Lists all audit logs with user preloaded, paginated and filterable by
 * resource, action, and result. Maps to a flat serialisable shape the React
 * page can render directly.
 */
@inject()
export default class ListAuditLogsService {
  constructor(private auditRepository: AuditRepository) {}

  async run(filters: AuditLogsFilters = {}): Promise<AuditLogsResult> {
    const page = filters.page ?? 1
    const perPage = filters.perPage ?? 25

    // 1. Count query — minimal, no joins, just filters
    const countQuery = AuditLog.query()
    this.#applyFilters(countQuery, filters)
    const countResult = await countQuery.count('* as total')
    const total = Number(countResult[0].$extras.total)

    // 2. Data query — with join to get user name
    const query = AuditLog.query()
      .leftJoin('users', 'audit_logs.user_id', 'users.id')
      .select('audit_logs.*')
      .select('users.full_name as user_name')
      .orderBy('created_at', 'desc')

    this.#applyFilters(query, filters)

    const offset = (page - 1) * perPage
    const logs = await query.limit(perPage).offset(offset)

    return {
      logs: logs.map((log) => this.#toWeb(log)),
      total,
      page,
      perPage,
    }
  }

  #applyFilters(query: ReturnType<typeof AuditLog.query>, filters: AuditLogsFilters): void {
    if (filters.resource) {
      query.where('resource', filters.resource)
    }

    if (filters.action) {
      query.where('action', filters.action)
    }

    if (filters.result) {
      query.where('result', filters.result)
    }
  }

  #toWeb(log: AuditLog): WebAuditLog {
    return {
      id: log.id,
      userId: log.user_id,
      userName: (log as any).$extras?.user_name ?? null,
      sessionId: log.session_id,
      ipAddress: log.ip_address,
      userAgent: log.user_agent,
      resource: log.resource,
      action: log.action,
      context: log.context,
      resourceId: log.resource_id,
      method: log.method,
      url: log.url,
      result: log.result,
      reason: log.reason,
      responseCode: log.response_code,
      createdAt: log.created_at?.toISO() ?? null,
    }
  }
}
