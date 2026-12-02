import { expect, test } from '@playwright/test'

test('absence: substitutes, approval and reschedule', async ({ page }) => {
  await page.goto('/')

  const row = (text: string) => page.getByRole('row').filter({ hasText: text })

  // Supervisor marks Liisa absent
  await page.getByRole('button', { name: /Liisa poissa/ }).click()

  // Normal workflow: familiar substitute found automatically
  await expect(row('Korhonen')).toContainText('Sara')
  await expect(row('Korhonen')).toContainText('Sijainen löytyi')

  // Exception 1: under 5 days → needs approval
  const virtanen = row('2026-12-09')
  await expect(virtanen).toContainText('Mikko')
  await expect(virtanen).toContainText('Vaatii hyväksynnän')
  await virtanen.getByRole('button', { name: 'Hyväksy' }).click()
  await expect(virtanen).toContainText('Sijainen löytyi')

  // Exception 2: nobody fits → move to the regular cleaner
  await expect(row('Nieminen')).toContainText('Ei sijaista')
  await row('Nieminen').getByRole('button', { name: 'Siirrä vakisiivoojalle' }).click()
  await expect(row('Nieminen')).toContainText('2026-12-17')
  await expect(row('Nieminen')).toContainText('Liisa')
  await expect(row('Nieminen')).toContainText('Siirretty')
})

test('reset brings back the starting situation', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: /Liisa poissa/ }).click()
  await page.getByRole('button', { name: 'Palauta alkutilanne' }).click()
  await expect(page.getByRole('row').filter({ hasText: '2026-12-09' })).toContainText('Normaali')
})