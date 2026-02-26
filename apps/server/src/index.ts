import path from 'path'
import { config } from 'dotenv'

// Load .env from the monorepo root (two levels up from apps/server)
config({ path: path.resolve(process.cwd(), '../../.env') })

import { createServer } from 'http'
import { app } from './app'
import { initSocket } from './socket'
import { prisma } from './db'

const PORT = process.env.PORT || 3001

const httpServer = createServer(app)
initSocket(httpServer)

async function main() {
  try {
    await prisma.$connect()
    console.log('✅ Database connected')

    httpServer.listen(PORT, () => {
      console.log(`✅ Server running on http://localhost:${PORT}`)
      console.log(`   Health check: http://localhost:${PORT}/api/health`)
    })
  } catch (error) {
    console.error('❌ Failed to start server:', error)
    process.exit(1)
  }
}

process.on('SIGTERM', async () => {
  await prisma.$disconnect()
  process.exit(0)
})

main()
