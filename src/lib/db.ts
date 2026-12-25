import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

// Force new client if schema changed (check multiple models)
const requiredModels = ['review', 'siteSetting', 'promoCode', 'category']
if (globalForPrisma.prisma) {
  const client = globalForPrisma.prisma as any
  const needsReset = requiredModels.some(m => !(m in client))
  if (needsReset) {
    globalForPrisma.prisma = undefined
  }
}

export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: ['query'],
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db