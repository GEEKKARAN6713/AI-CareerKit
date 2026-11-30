import { test, expect } from '@playwright/test'
import { loginAsDemo } from './auth.helper'

test.describe('Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await loginAsDemo(page)
  })

  test('should display dashboard overview', async ({ page }) => {
    await expect(page.locator('h1')).toContainText(/Dashboard/i)
    await expect(page.locator('[data-testid="stat-cards"]')).toBeVisible()
    await expect(page.locator('[data-testid="recent-activity"]')).toBeVisible()
    await expect(page.locator('[data-testid="quick-actions"]')).toBeVisible()
  })

  test('should show resume count', async ({ page }) => {
    const resumeCount = page.locator('[data-testid="resume-count"]')
    await expect(resumeCount).toBeVisible()
    await expect(resumeCount).not.toBeEmpty()
  })

  test('should show portfolio count', async ({ page }) => {
    const portfolioCount = page.locator('[data-testid="portfolio-count"]')
    await expect(portfolioCount).toBeVisible()
  })

  test('should show AI usage stats', async ({ page }) => {
    await expect(page.locator('[data-testid="ai-usage-stats"]')).toBeVisible()
    await expect(page.locator('[data-testid="total-generations"]')).toBeVisible()
    await expect(page.locator('[data-testid="total-tokens"]')).toBeVisible()
  })

  test('should navigate to resume builder from quick actions', async ({ page }) => {
    await page.click('[data-testid="quick-action-resume"]')
    await expect(page).toHaveURL(/\/dashboard\/resume/)
  })

  test('should navigate to portfolio builder from quick actions', async ({ page }) => {
    await page.click('[data-testid="quick-action-portfolio"]')
    await expect(page).toHaveURL(/\/dashboard\/portfolio/)
  })

  test('should navigate to LinkedIn generator from quick actions', async ({ page }) => {
    await page.click('[data-testid="quick-action-linkedin"]')
    await expect(page).toHaveURL(/\/dashboard\/linkedin/)
  })

  test('should navigate to career suggestions from quick actions', async ({ page }) => {
    await page.click('[data-testid="quick-action-career"]')
    await expect(page).toHaveURL(/\/dashboard\/career/)
  })

  test('should navigate to settings from quick actions', async ({ page }) => {
    await page.click('[data-testid="quick-action-settings"]')
    await expect(page).toHaveURL(/\/dashboard\/settings/)
  })

  test('should display recent AI activity', async ({ page }) => {
    await expect(page.locator('[data-testid="recent-activity-list"]')).toBeVisible()
  })

  test('should toggle dark mode', async ({ page }) => {
    const html = page.locator('html')
    const initialTheme = await html.getAttribute('class')

    await page.click('[data-testid="theme-toggle"]')

    await expect(html).not.toHaveClass(initialTheme || '')
  })

  test('should open user menu', async ({ page }) => {
    await page.click('[data-testid="user-menu-trigger"]')
    await expect(page.locator('[data-testid="user-menu"]')).toBeVisible()
    await expect(page.locator('[data-testid="profile-link"]')).toBeVisible()
    await expect(page.locator('[data-testid="settings-link"]')).toBeVisible()
    await expect(page.locator('[data-testid="logout-button"]')).toBeVisible()
  })
})