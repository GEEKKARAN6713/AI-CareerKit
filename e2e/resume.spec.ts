import { test, expect } from '@playwright/test'
import { loginAsDemo } from './auth.helper'

test.describe('Resume Builder', () => {
  test.beforeEach(async ({ page }) => {
    await loginAsDemo(page)
  })

  test('should display dashboard with resume section', async ({ page }) => {
    await expect(page.locator('h1')).toContainText(/Dashboard/i)
    await expect(page.locator('[data-testid="resume-card"]')).toBeVisible()
  })

  test('should navigate to resume builder', async ({ page }) => {
    await page.click('[data-testid="resume-card"] a, [data-testid="create-resume-button"]')
    await expect(page).toHaveURL(/\/dashboard\/resume/)
    await expect(page.locator('h1')).toContainText(/Resume/i)
  })

  test('should create new resume', async ({ page }) => {
    await page.goto('/dashboard/resume/new')
    await expect(page.locator('h1')).toContainText(/New Resume/i)

    await page.fill('input[name="title"]', 'Senior Software Engineer Resume')
    await page.fill('textarea[name="professionalSummary"]', 'Experienced software engineer...')
    await page.click('button[type="submit"]')

    await expect(page.locator('text=Resume created successfully')).toBeVisible()
    await expect(page).toHaveURL(/\/dashboard\/resume\/[a-z0-9-]+/)
  })

  test('should add experience entry', async ({ page }) => {
    await page.goto('/dashboard/resume/new')
    await page.fill('input[name="title"]', 'Test Resume')
    await page.click('button[type="submit"]')

    await page.click('[data-testid="add-experience-button"]')
    await expect(page.locator('[data-testid="experience-form"]')).toBeVisible()

    await page.fill('input[name="company"]', 'Tech Corp')
    await page.fill('input[name="position"]', 'Senior Engineer')
    await page.fill('input[name="startDate"]', '2022-01-01')
    await page.fill('input[name="endDate"]', '2024-01-01')
    await page.fill('textarea[name="description"]', 'Led backend team...')
    await page.click('[data-testid="save-experience-button"]')

    await expect(page.locator('text=Tech Corp')).toBeVisible()
    await expect(page.locator('text=Senior Engineer')).toBeVisible()
  })

  test('should add education entry', async ({ page }) => {
    await page.goto('/dashboard/resume/new')
    await page.fill('input[name="title"]', 'Test Resume')
    await page.click('button[type="submit"]')

    await page.click('[data-testid="add-education-button"]')
    await expect(page.locator('[data-testid="education-form"]')).toBeVisible()

    await page.fill('input[name="institution"]', 'University of Technology')
    await page.fill('input[name="degree"]', 'Bachelor of Science')
    await page.fill('input[name="fieldOfStudy"]', 'Computer Science')
    await page.fill('input[name="startDate"]', '2018-09-01')
    await page.fill('input[name="endDate"]', '2022-06-01')
    await page.click('[data-testid="save-education-button"]')

    await expect(page.locator('text=University of Technology')).toBeVisible()
  })

  test('should add skills', async ({ page }) => {
    await page.goto('/dashboard/resume/new')
    await page.fill('input[name="title"]', 'Test Resume')
    await page.click('button[type="submit"]')

    await page.fill('[data-testid="skills-input"]', 'TypeScript, React, Node.js, PostgreSQL')
    await page.press('[data-testid="skills-input"]', 'Enter')

    await expect(page.locator('[data-testid="skill-tag"]')).toContainText(['TypeScript', 'React', 'Node.js', 'PostgreSQL'])
  })

  test('should generate AI bullet points', async ({ page }) => {
    await page.goto('/dashboard/resume/new')
    await page.fill('input[name="title"]', 'Test Resume')
    await page.click('button[type="submit"]')

    await page.click('[data-testid="add-experience-button"]')
    await page.fill('input[name="company"]', 'Tech Corp')
    await page.fill('input[name="position"]', 'Senior Engineer')
    await page.fill('textarea[name="description"]', 'Built APIs and microservices')
    await page.click('[data-testid="save-experience-button"]')

    await page.click('[data-testid="generate-bullets-button"]')
    await expect(page.locator('[data-testid="ai-loading"]')).toBeVisible()
    await expect(page.locator('[data-testid="ai-loading"]')).toBeHidden({ timeout: 30_000 })
    await expect(page.locator('[data-testid="generated-bullets"]')).toBeVisible()
  })

  test('should generate AI professional summary', async ({ page }) => {
    await page.goto('/dashboard/resume/new')
    await page.fill('input[name="title"]', 'Test Resume')
    await page.click('button[type="submit"]')

    await page.fill('[data-testid="skills-input"]', 'TypeScript, React, Node.js')
    await page.press('[data-testid="skills-input"]', 'Enter')

    await page.click('[data-testid="generate-summary-button"]')
    await expect(page.locator('[data-testid="ai-loading"]')).toBeVisible()
    await expect(page.locator('[data-testid="ai-loading"]')).toBeHidden({ timeout: 30_000 })
    await expect(page.locator('textarea[name="professionalSummary"]')).not.toBeEmpty()
  })

  test('should preview resume', async ({ page }) => {
    await page.goto('/dashboard/resume/new')
    await page.fill('input[name="title"]', 'Test Resume')
    await page.fill('textarea[name="professionalSummary"]', 'Test summary')
    await page.click('button[type="submit"]')

    await page.click('[data-testid="preview-button"]')
    await expect(page.locator('[data-testid="resume-preview"]')).toBeVisible()
    await expect(page.locator('text=Test Resume')).toBeVisible()
    await expect(page.locator('text=Test summary')).toBeVisible()
  })

  test('should export resume as PDF', async ({ page }) => {
    await page.goto('/dashboard/resume/new')
    await page.fill('input[name="title"]', 'Test Resume')
    await page.fill('textarea[name="professionalSummary"]', 'Test summary')
    await page.click('button[type="submit"]')

    const downloadPromise = page.waitForEvent('download')
    await page.click('[data-testid="export-pdf-button"]')
    const download = await downloadPromise

    expect(download.suggestedFilename()).toMatch(/\.pdf$/)
  })

  test('should run ATS scoring', async ({ page }) => {
    await page.goto('/dashboard/resume/new')
    await page.fill('input[name="title"]', 'Test Resume')
    await page.fill('textarea[name="professionalSummary"]', 'Experienced software engineer with TypeScript and React expertise')
    await page.fill('[data-testid="skills-input"]', 'TypeScript, React, Node.js, PostgreSQL')
    await page.press('[data-testid="skills-input"]', 'Enter')
    await page.click('button[type="submit"]')

    await page.click('[data-testid="ats-score-button"]')
    await expect(page.locator('[data-testid="ai-loading"]')).toBeVisible()
    await expect(page.locator('[data-testid="ai-loading"]')).toBeHidden({ timeout: 30_000 })
    await expect(page.locator('[data-testid="ats-score"]')).toBeVisible()
    await expect(page.locator('[data-testid="ats-strengths"]')).toBeVisible()
    await expect(page.locator('[data-testid="ats-improvements"]')).toBeVisible()
  })

  test('should delete resume', async ({ page }) => {
    await page.goto('/dashboard/resume/new')
    await page.fill('input[name="title"]', 'Test Resume')
    await page.click('button[type="submit"]')

    await page.click('[data-testid="delete-resume-button"]')
    await page.click('[data-testid="confirm-delete-button"]')

    await expect(page).toHaveURL(/\/dashboard\/resume$/)
    await expect(page.locator('text=Test Resume')).toBeHidden()
  })
})