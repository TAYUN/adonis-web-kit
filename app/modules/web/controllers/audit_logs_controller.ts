import type { HttpContext } from '@adonisjs/core/http'
import app from '@adonisjs/core/services/app'

import ListAuditLogsService from '#modules/web/services/list_audit_logs_service'

export default class InertiaAuditLogsController {
  async index({ inertia, request }: HttpContext) {
    const listAuditLogs = await app.container.make(ListAuditLogsService)

    const filters = {
      resource: request.input('resource'),
      action: request.input('action'),
      result: request.input('result') as 'granted' | 'denied' | undefined,
      page: Number(request.input('page', 1)),
      perPage: Number(request.input('perPage', 25)),
    }

    const result = await listAuditLogs.run(filters)

    return inertia.render('audit_logs/index', result)
  }
}
