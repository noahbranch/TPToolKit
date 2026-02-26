import express, { type Express } from 'express'
import cors from 'cors'
import authRouter from './routes/auth'
import charactersRouter from './routes/characters'
import referenceRouter from './routes/reference'

export const app: Express = express()

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
)

app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Health check — also used by players to verify they can reach the server
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    version: '0.1.0',
  })
})

app.use('/api/auth', authRouter)
app.use('/api/characters', charactersRouter)
app.use('/api/reference', referenceRouter)
// app.use('/api/sessions', sessionsRouter)  ← Phase 3
