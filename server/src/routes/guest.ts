import { Router } from 'express'
import { requireAuth } from '../middleware/requireAuth.js'
import { prepareGuestWorkspace } from '../services/guestService.js'

export const guestRouter = Router()

// Safe to repeat: the client calls it whenever a guest opens the app.
guestRouter.post('/start', requireAuth, async (request, response, next) => {
  if (!request.user?.is_anonymous) {
    response.status(403).json({ error: 'Only guest sessions can use this endpoint.' })
    return
  }

  try {
    response.json(await prepareGuestWorkspace(request.user.id))
  } catch (error) {
    next(error)
  }
})
