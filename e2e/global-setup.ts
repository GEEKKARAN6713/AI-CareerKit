import { chromium, FullConfig } from '@playwright/test'
import { execSync } from 'child_process'

async function globalSetup(config: FullConfig) {
  console.log('🔧 Starting global E2E setup...')

  // Run database migrations
  try {
    console.log('📦 Running database migrations...')
    execSync('npx prisma migrate deploy', {
      stdio: 'inherit',
      env: {
        ...process.env,
        DATABASE_URL: process.env.DATABASE_URL || 'postgresql://test:test@localhost:5432/ai_careerkit_test',
      },
    })
  } catch (error) {
    console.error('❌ Migration failed:', error)
    throw error
  }

  // Seed test data
  try {
    console.log('🌱 Seeding test data...')
    execSync('npm run db:seed', {
      stdio: 'inherit',
      env: {
        ...process.env,
        DATABASE_URL: process.env.DATABASE_URL || 'postgresql://test:test@localhost:5432/ai_careerkit_test',
      },
    })
  } catch (error) {
    console.error('❌ Seeding failed:', error)
    throw error
  }

  // Warm up the application
  const browser = await chromium.launch()
  const page = await browser.newPage()
  try {
    console.log('🔥 Warming up application...')
    await page.goto(config.projects[0].use.baseURL || 'http://localhost:3000', {
      waitUntil: 'networkidle',
      timeout: 60_000,
    })
    console.log('✅ Application warmed up')
  } catch (error) {
    console.error('❌ Warmup failed:', error)
    throw error
  } finally {
    await browser.close()
  }

  console.log('✅ Global E2E setup complete')
}

export default globalSetup