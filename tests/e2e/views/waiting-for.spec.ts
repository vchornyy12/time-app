import { test, expect } from '../fixtures'

test.describe('Waiting For — mark done', () => {
  test('done sits first in the row, like Next Actions, and Undo keeps the item', async ({ page, captureTask }) => {
    const task = await captureTask(`E2E — waiting undo ${Date.now()}`)
    await page.locator(`button[aria-label='Process "${task.title}"']`).evaluate(el => (el as HTMLElement).click())
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible({ timeout: 5_000 })
    await dialog.getByRole('button', { name: 'Yes' }).click()                            // actionable
    await dialog.getByRole('button', { name: 'No — keep processing' }).click()           // not 2-min
    await dialog.getByRole('button', { name: "No — I'm waiting on someone" }).click()
    await dialog.getByPlaceholder('Person, company, or event').fill('E2E Anna')
    await dialog.getByRole('button', { name: 'Move to Waiting For →' }).click()
    await expect(dialog).not.toBeVisible({ timeout: 8_000 })

    await page.goto('/waiting-for')
    const row = page.locator('li', { hasText: task.title }).filter({ visible: true })
    await expect(row).toBeVisible({ timeout: 8_000 })
    const done = row.getByRole('button', { name: `Mark "${task.title}" as done` })
    // Always visible (not only on hover) and the first control in the row.
    await expect(done).toBeVisible()
    await expect(row.getByRole('button').first()).toHaveAccessibleName(`Mark "${task.title}" as done`)
    const [rowBox, doneBox] = [await row.boundingBox(), await done.boundingBox()]
    expect(doneBox!.x - rowBox!.x).toBeLessThan(40)

    await done.click()
    await expect(done).toHaveAttribute('aria-pressed', 'true')
    await expect(row).toHaveCount(0, { timeout: 3_000 })
    await page.getByRole('button', { name: 'Undo' }).click()
    await expect(row).toBeVisible()
    await page.screenshot({ path: 'test-results/waiting-for-done.png' })

    // Clean up: mark it done for real.
    await row.getByRole('button', { name: `Mark "${task.title}" as done` }).click()
    await page.waitForTimeout(6_000)
    await page.reload()
    await expect(page.locator('li', { hasText: task.title })).toHaveCount(0, { timeout: 8_000 })
  })
})
