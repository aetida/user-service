import type { Request, Response } from 'express'
import * as authService from '../services/auth.service.js'

export async function register(req: Request, res: Response) {
  const result = await authService.register(req.body)
  res.status(201).json(result)
}

export async function verify(req: Request, res: Response) {
  res.json(await authService.verifyContact(req.body.contact, req.body.code, req))
}

export async function resend(req: Request, res: Response) {
  const result = await authService.resendCode(req.body.contact)
  res.status(202).json({ message: 'If the contact exists, a verification code has been sent', ...result })
}

export async function login(req: Request, res: Response) {
  res.json(await authService.login(req.body.email, req.body.password, req))
}

export async function refresh(req: Request, res: Response) {
  res.json(await authService.refresh(req.body.refreshToken, req))
}

export async function logout(req: Request, res: Response) {
  await authService.logout(req.auth!.sessionId)
  res.status(204).send()
}
