import type { Page } from '@playwright/test'
import { test, expect } from '../fixtures'

async function processIntoCalendar(page: Page, title: string) {
  await page.locator(`button[aria-label='Process "${title}"']`).evaluate(el => (el as HTMLElement).click())
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible({ timeout: 5_000 })
  await dialog.getByRole('button', { name: 'Yes' }).click()                     // actionable
  await dialog.getByRole('button', { name: 'No — keep processing' }).click()    // not 2-min
  await dialog.getByRole('button', { name: 'Yes' }).click()                     // mine
  await dialog.getByRole('button', { name: /Yes — pick a date or time/ }).click()
  await dialog.getByRole('button', { name: 'Tomorrow' }).click()
  await dialog.getByLabel('Time').fill('10:00')
  await dialog.getByRole('button', { name: 'Add to Calendar →' }).click()
  await expect(dialog).not.toBeVisible({ timeout: 15_000 })
}

test.describe('Calendar', () => {
  test('processing an item into Calendar lists it there without crashing', async ({ page, captureTask }) => {
    const task = await captureTask(`E2E — calendar ${Date.now()}`)
    await processIntoCalendar(page, task.title)

    await page.goto('/calendar')
    await expect(page.getByRole('heading', { name: 'Calendar' })).toBeVisible()
    const row = page.locator('li', { hasText: task.title })
    await expect(row).toBeVisible({ timeout: 8_000 })
    // Either synced with Google, or the page offers to connect — never the error page
    await expect(page.getByText('Something went wrong')).toHaveCount(0)

    // Back to Inbox so the fixture can clean it up (also removes the Google event)
    await row.getByRole('button', { name: 'Move back to Inbox' }).evaluate(el => (el as HTMLElement).click())
    await expect(row).toHaveCount(0, { timeout: 8_000 })
    await expect(page.getByText('Something went wrong')).toHaveCount(0)
  })

  test('a calendar item can be marked done from its row', async ({ page, captureTask }) => {
    const task = await captureTask(`E2E — calendar done ${Date.now()}`)
    await processIntoCalendar(page, task.title)

    await page.goto('/calendar')
    const row = page.locator('li', { hasText: task.title }).filter({ visible: true })
    await expect(row).toBeVisible({ timeout: 8_000 })
    const done = row.getByRole('button', { name: `Mark "${task.title}" as done` })
    // Saving waits for the 5 s undo window
    const saved = page.waitForResponse(r => r.request().method() === 'POST' && !!r.request().headers()['next-action'], { timeout: 10_000 })
    await done.click()
    await expect(done).toHaveAttribute('aria-pressed', 'true')            // ticked before it leaves
    await expect(page.getByRole('button', { name: 'Undo' })).toBeVisible()
    await expect(row).toHaveCount(0, { timeout: 3_000 })
    expect((await saved).ok()).toBe(true)
    await page.reload()
    await expect(row).toHaveCount(0)
    await expect(page.getByText('Something went wrong')).toHaveCount(0)
  })

  test('Undo brings a completed calendar item back and keeps it scheduled', async ({ page, captureTask }) => {
    const task = await captureTask(`E2E — calendar undo ${Date.now()}`)
    await processIntoCalendar(page, task.title)

    await page.goto('/calendar')
    const row = page.locator('li', { hasText: task.title }).filter({ visible: true })
    await expect(row).toBeVisible({ timeout: 8_000 })
    await row.getByRole('button', { name: `Mark "${task.title}" as done` }).click()
    await expect(row).toHaveCount(0, { timeout: 3_000 })
    await page.getByRole('button', { name: 'Undo' }).click()
    await expect(row).toBeVisible()

    await page.waitForTimeout(6_000)                                       // past the undo window
    await page.reload()
    await expect(row).toBeVisible({ timeout: 8_000 })

    // Back to Inbox so the fixture can clean it up
    await row.getByRole('button', { name: 'Move back to Inbox' }).evaluate(el => (el as HTMLElement).click())
    await expect(row).toHaveCount(0, { timeout: 8_000 })
  })
})
