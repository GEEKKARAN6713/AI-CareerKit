import { beforeAll, afterAll, afterEach, vi } from 'vitest'
import { PrismaClient } from '@prisma/client'
import { execSync } from 'child_process'

// Global test database setup
let prisma: PrismaClient
const TEST_DATABASE_URL = process.env.DATABASE_URL || 'postgresql://test:test@localhost:5432/ai_careerkit_test'

beforeAll(async () => {
  console.log('🔧 Setting up integration test database...')

  // Create Prisma client for test database
  prisma = new PrismaClient({
    datasources: {
      db: {
        url: TEST_DATABASE_URL,
      },
    },
    log: ['error', 'warn'],
  })

  // Run migrations
  try {
    execSync('npx prisma migrate deploy', {
      stdio: 'inherit',
      env: { ...process.env, DATABASE_URL: TEST_DATABASE_URL },
    })
    console.log('✅ Migrations applied')
  } catch (error) {
    console.error('❌ Migration failed:', error)
    throw error
  }

  // Make prisma globally available
  globalThis.__TEST_PRISMA__ = prisma
}, 60000)

afterAll(async () => {
  console.log('🧹 Cleaning up integration test database...')

  if (prisma) {
    // Clean up test data
    await prisma.aiGeneration.deleteMany()
    await prisma.portfolio.deleteMany()
    await prisma.resume.deleteMany()
    await prisma.user.deleteMany()

    await prisma.$disconnect()
  }

  console.log('✅ Cleanup complete')
})

afterEach(async () => {
  // Clean up after each test
  if (prisma) {
    await prisma.aiGeneration.deleteMany()
    await prisma.portfolio.deleteMany()
    await prisma.resume.deleteMany()
    // Keep users for auth tests
  }
  vi.clearAllMocks()
})

// Mock external services for integration tests
vi.mock('@anthropic-ai/sdk', () => {
  return {
    default: vi.fn().mockImplementation(() => ({
      messages: {
        create: vi.fn().mockResolvedValue({
          content: [{ type: 'text', text: 'Mocked AI response for integration test' }],
          usage: { input_tokens: 100, output_tokens: 50 },
        }),
        stream: vi.fn().mockResolvedValue({
          [Symbol.asyncIterator]: async function* () {
            yield { type: 'content_block_delta', delta: { type: 'text_delta', text: 'Mocked ' } }
            yield { type: 'content_block_delta', delta: { type: 'text_delta', text: 'integration ' } }
            yield { type: 'content_block_delta', delta: { type: 'text_delta', text: 'test response' } }
          },
        }),
      },
    })),
  }
})

// Export test utilities
export { prisma as testPrisma }
export const TEST_USER = {
  id: 'test-user-id',
  email: 'test@careerkit.dev',
  name: 'Test User',
  password: 'TestPass123!',
}