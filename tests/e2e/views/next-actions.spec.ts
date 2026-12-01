import { test, expect } from '../fixtures'

test.describe('Next Actions — mark done', () => {
  test('ticks the row, offers Undo, and Undo keeps the action', async ({ page, captureTask }) => {
    const task = await captureTask(`E2E — next undo ${Date.now()}`)
    await page.locator(`button[aria-label='Process "${task.title}"']`).evaluate(el => (el as HTMLElement).click())
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible({ timeout: 5_000 })
    await dialog.getByRole('button', { name: 'Yes' }).click()                            // actionable
    await dialog.getByRole('button', { name: 'No — keep processing' }).click()           // not 2-min
    await dialog.getByRole('button', { name: 'Yes' }).click()                            // mine
    await dialog.getByRole('button', { name: /No — do it as soon as possible/ }).click() // no date
    await dialog.getByRole('button', { name: 'Yes' }).click()                            // single step
    await dialog.getByRole('button', { name: 'Add to Next Actions →' }).click()
    await expect(dialog).not.toBeVisible({ timeout: 8_000 })

    await page.goto('/next-actions')
    const row = page.locator('li', { hasText: task.title }).filter({ visible: true })
    await expect(row).toBeVisible({ timeout: 8_000 })
    const done = row.getByRole('button', { name: `Mark "${task.title}" as done` })
    await done.click()
    await expect(done).toHaveAttribute('aria-pressed', 'true')
    await expect(row).toHaveCount(0, { timeout: 3_000 })
    await page.getByRole('button', { name: 'Undo' }).click()
    await expect(row).toBeVisible()

    await page.waitForTimeout(6_000)                                                      // past the undo window
    await page.reload()
    await expect(row).toBeVisible({ timeout: 8_000 })
  })
})
