import type { Request, Response } from 'express'
import * as userService from '../services/user.service.js'

export async function getMe(req: Request, res: Response) {
  res.json({ user: await userService.getProfile(req.auth!.userId) })
}

export async function updateMe(req: Request, res: Response) {
  res.json({ user: await userService.updateProfile(req.auth!.userId, req.body) })
}

export async function changePassword(req: Request, res: Response) {
  await userService.changePassword(req.auth!.userId, req.body.currentPassword, req.body.newPassword, req.auth!.sessionId)
  res.status(204).send()
}

export async function setTwoFactor(req: Request, res: Response) {
  res.json({ user: await userService.setTwoFactor(req.auth!.userId, req.body.enabled) })
}

export async function listSessions(req: Request, res: Response) {
  res.json({ sessions: await userService.listSessions(req.auth!.userId, req.auth!.sessionId) })
}

export async function revokeSession(req: Request, res: Response) {
  await userService.revokeSession(req.auth!.userId, String(req.params.id), req.auth!.sessionId)
  res.status(204).send()
}

export async function revokeOtherSessions(req: Request, res: Response) {
  await userService.revokeOtherSessions(req.auth!.userId, req.auth!.sessionId)
  res.status(204).send()
}
