import { Router, type IRouter } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { prisma } from '../db'
import { requireAuth, type AuthRequest } from '../middleware/auth'
import { RegisterSchema, LoginSchema } from '@tptoolkit/shared'

const router: IRouter = Router()

function signTokens(payload: { userId: string; username: string; role: string }) {
  const access = jwt.sign(payload, process.env.JWT_SECRET!, { expiresIn: '15m' })
  const refresh = jwt.sign(payload, process.env.JWT_REFRESH_SECRET!, { expiresIn: '7d' })
  return { access, refresh }
}

// POST /api/auth/register
router.post('/register', async (req, res) => {
  const result = RegisterSchema.safeParse(req.body)
  if (!result.success) {
    res.status(400).json({ error: result.error.flatten() })
    return
  }

  const { username, password, displayName, role } = result.data
  const existing = await prisma.user.findUnique({ where: { username } })
  if (existing) {
    res.status(409).json({ error: 'Username already taken' })
    return
  }

  const passwordHash = await bcrypt.hash(password, 12)
  const user = await prisma.user.create({
    data: { username, passwordHash, displayName, role },
  })

  const { access, refresh } = signTokens({ userId: user.id, username: user.username, role: user.role })
  res.status(201).json({
    accessToken: access,
    refreshToken: refresh,
    user: { id: user.id, username: user.username, displayName: user.displayName, role: user.role },
  })
})

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const result = LoginSchema.safeParse(req.body)
  if (!result.success) {
    res.status(400).json({ error: result.error.flatten() })
    return
  }

  const { username, password } = result.data
  const user = await prisma.user.findUnique({ where: { username } })
  if (!user) {
    res.status(401).json({ error: 'Invalid username or password' })
    return
  }

  const valid = await bcrypt.compare(password, user.passwordHash)
  if (!valid) {
    res.status(401).json({ error: 'Invalid username or password' })
    return
  }

  const { access, refresh } = signTokens({ userId: user.id, username: user.username, role: user.role })
  res.json({
    accessToken: access,
    refreshToken: refresh,
    user: { id: user.id, username: user.username, displayName: user.displayName, role: user.role },
  })
})

// POST /api/auth/refresh
router.post('/refresh', async (req, res) => {
  const { refreshToken } = req.body
  if (!refreshToken) {
    res.status(401).json({ error: 'Refresh token required' })
    return
  }
  try {
    const payload = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET!) as {
      userId: string; username: string; role: string
    }
    const { access, refresh } = signTokens({ userId: payload.userId, username: payload.username, role: payload.role })
    res.json({ accessToken: access, refreshToken: refresh })
  } catch {
    res.status(401).json({ error: 'Invalid or expired refresh token' })
  }
})

// GET /api/auth/me
router.get('/me', requireAuth, async (req: AuthRequest, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user!.userId },
    select: { id: true, username: true, displayName: true, role: true, createdAt: true },
  })
  if (!user) {
    res.status(404).json({ error: 'User not found' })
    return
  }
  res.json(user)
})

export default router
