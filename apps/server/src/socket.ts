import { Server } from 'socket.io'
import type { Server as HttpServer } from 'http'

export function initSocket(httpServer: HttpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:5173',
      credentials: true,
    },
  })

  io.on('connection', (socket) => {
    console.log(`🔌 Client connected: ${socket.id}`)

    // Session room management
    socket.on('session:join', (data: { sessionCode: string; characterId: string }) => {
      socket.join(`session:${data.sessionCode}`)
      console.log(`  → Socket ${socket.id} joined session ${data.sessionCode}`)
    })

    socket.on('session:leave', (data: { sessionCode: string }) => {
      socket.leave(`session:${data.sessionCode}`)
    })

    socket.on('disconnect', () => {
      console.log(`🔌 Client disconnected: ${socket.id}`)
    })
  })

  return io
}
