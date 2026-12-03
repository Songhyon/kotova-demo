import { expect, test } from '@playwright/test'

test('absence: substitutes, approval and reschedule', async ({ page }) => {
  await page.goto('/')

  const row = (text: string) => page.getByRole('row').filter({ hasText: text })

  // Supervisor marks Liisa absent
  await page.getByRole('button', { name: /Liisa poissa/ }).click()

  // Visits are grouped: 2 need the supervisor, 1 is already handled
  await expect(page.getByRole('heading', { name: /Vaatii toimenpiteitä \(2\)/ })).toBeVisible()
  await expect(page.getByRole('heading', { name: /Hoidettu \(1\)/ })).toBeVisible()

  // Normal workflow: familiar substitute found automatically
  await expect(row('Korhonen')).toContainText('Sara')
  await expect(row('Korhonen')).toContainText('Sijainen löytyi')

  // Exception 1: under 5 days → needs approval
  const virtanen = row('9.12.2026')
  await expect(virtanen).toContainText('Mikko')
  await expect(virtanen).toContainText('Vaatii hyväksynnän')
  await virtanen.getByRole('button', { name: 'Hyväksy' }).click()
  await expect(virtanen).toContainText('Sijainen löytyi')
  await expect(page.getByRole('heading', { name: /Vaatii toimenpiteitä \(1\)/ })).toBeVisible()

  // Exception 2: nobody fits → move to the regular cleaner
  await expect(row('Nieminen')).toContainText('Ei sijaista')
  await row('Nieminen').getByRole('button', { name: 'Siirrä vakisiivoojalle' }).click()
  await expect(row('Nieminen')).toContainText('17.12.2026')
  await expect(row('Nieminen')).toContainText('Liisa')
  await expect(row('Nieminen')).toContainText('Siirretty')
})

test('reset brings back the starting situation', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: /Liisa poissa/ }).click()
  await page.getByRole('button', { name: 'Palauta alkutilanne' }).click()
  await expect(page.getByRole('row').filter({ hasText: '9.12.2026' })).toContainText('Normaali')
})