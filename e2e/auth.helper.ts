import { Page, Locator, expect } from '@playwright/test'

export class AuthHelper {
  constructor(private page: Page) {}

  async gotoLogin() {
    await this.page.goto('/login')
    await expect(this.page).toHaveURL(/\/login/)
  }

  async gotoRegister() {
    await this.page.goto('/register')
    await expect(this.page).toHaveURL(/\/register/)
  }

  async login(email: string, password: string) {
    await this.gotoLogin()
    await this.page.fill('input[name="email"]', email)
    await this.page.fill('input[name="password"]', password)
    await this.page.click('button[type="submit"]')
    await this.page.waitForURL('/dashboard')
    await expect(this.page).toHaveURL(/\/dashboard/)
  }

  async register(name: string, email: string, password: string) {
    await this.gotoRegister()
    await this.page.fill('input[name="name"]', name)
    await this.page.fill('input[name="email"]', email)
    await this.page.fill('input[name="password"]', password)
    await this.page.fill('input[name="confirmPassword"]', password)
    await this.page.click('button[type="submit"]')
    await this.page.waitForURL('/dashboard')
    await expect(this.page).toHaveURL(/\/dashboard/)
  }

  async logout() {
    await this.page.click('[data-testid="user-menu-trigger"]')
    await this.page.click('[data-testid="logout-button"]')
    await this.page.waitForURL('/')
    await expect(this.page).toHaveURL('/')
  }

  async expectAuthenticated() {
    await expect(this.page.locator('[data-testid="user-menu-trigger"]')).toBeVisible()
  }

  async expectUnauthenticated() {
    await expect(this.page.locator('a[href="/login"]')).toBeVisible()
  }
}

export async function loginAsDemo(page: Page) {
  const auth = new AuthHelper(page)
  await auth.login(
    process.env.TEST_USER_EMAIL || 'demo@careerkit.dev',
    process.env.TEST_USER_PASSWORD || 'demo1234'
  )
  return auth
}

export async function createTestUser(page: Page, overrides: Partial<{ name: string; email: string; password: string }> = {}) {
  const timestamp = Date.now()
  const auth = new AuthHelper(page)
  await auth.register(
    overrides.name || `Test User ${timestamp}`,
    overrides.email || `test${timestamp}@example.com`,
    overrides.password || 'TestPass123!'
  )
  return auth
}