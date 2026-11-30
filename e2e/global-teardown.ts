import { FullConfig } from '@playwright/test'

async function globalTeardown(config: FullConfig) {
  console.log('🧹 Starting global E2E teardown...')
  // Any cleanup logic here (e.g., cleanup test database, revoke test tokens)
  console.log('✅ Global E2E teardown complete')
}

export default globalTeardown