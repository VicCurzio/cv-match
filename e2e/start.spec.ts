import { expect, test } from '@playwright/test'
import { afterAutosave, library, savedDocument, seed } from './fixtures'

test('someone who has a resume can import it from the start screen', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('button', { name: 'Importar mi CV (PDF o Word)' }).click()
  const dialog = page.getByRole('dialog', { name: 'Importar tu CV actual' })
  await expect(dialog).toBeVisible()

  // Closed once, a reload does not open it again.
  await dialog.getByRole('button', { name: 'Cerrar' }).click()
  await page.getByLabel('Nombre y apellido').fill('Camila Prueba')
  await afterAutosave(page)
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Camila Prueba' })).toBeVisible()
  await expect(dialog).toHaveCount(0)
})

test('a copy can be loaded from the start screen, and a wrong file says why not', async ({ page }) => {
  await page.goto('./')
  const file = page.locator('input[type=file]')
  await file.setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('no') })
  await expect(page.getByText('El archivo no es un .json válido.')).toBeVisible()

  const copy = Buffer.from(JSON.stringify(savedDocument()))
  await file.setInputFiles({ name: 'cv.json', mimeType: 'application/json', buffer: copy })
  await expect(page.getByRole('heading', { name: 'Laura Pérez' })).toBeVisible()
  await afterAutosave(page)
  expect((await library(page))?.cvs).toHaveLength(1)
})

test('on a phone, downloading is above the form', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 })
  await seed(page, savedDocument())
  await page.goto('editor')
  const download = await page.getByRole('button', { name: /Descargar PDF|Armando/ }).boundingBox()
  const name = await page.getByLabel('Nombre y apellido').boundingBox()
  expect(download?.y ?? Infinity).toBeLessThan(name?.y ?? 0)
})

test('nothing the app does is stopped by its own security policy', async ({ page }) => {
  await page.addInitScript(() => {
    addEventListener('securitypolicyviolation', (event) => {
      document.documentElement.dataset.blocked = `${event.violatedDirective} ${event.blockedURI}`
    })
  })
  await seed(page, savedDocument())
  await page.goto('editor')
  await expect(page.getByRole('button', { name: 'Descargar PDF' })).toBeEnabled({ timeout: 20_000 })
  expect(await page.locator('html').getAttribute('data-blocked')).toBeNull()
})
