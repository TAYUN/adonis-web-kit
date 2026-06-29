import type { HttpContext } from '@adonisjs/core/http'
import app from '@adonisjs/core/services/app'

import ListRecentSessionsService from '#modules/web/services/list_recent_sessions_service'

export default class InertiaSessionsController {
  async index({ inertia }: HttpContext) {
    const listSessions = await app.container.make(ListRecentSessionsService)
    const result = await listSessions.run()

    return inertia.render('sessions/index', result)
  }
}
