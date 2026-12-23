import { chromium, expect, test } from '@playwright/test'
import { afterAutosave, library, savedDocument, seed } from './fixtures'

/*
 * "2015-2019" used to be saved as the month 2015-20. The import looked fine,
 * and the next visit found every resume in the browser unreadable.
 */
test('an imported resume with years written together is still there after a reload', async ({ page }) => {
  // Only Chromium can print a page to PDF; the import itself runs in every engine.
  const printer = await chromium.launch()
  const source = await printer.newPage()
  await source.setContent(`
    <h1>Camila Prueba</h1><p>Cajera</p><p>camila@example.com</p><p>Tel 221 555-0100</p>
    <h2>Experiencia</h2><p>Cajera - Supermercado Sur</p><p>2018/19 - 2020/21</p><p>- Atendí 40 clientes por día</p>
    <h2>Educación</h2><p>Bachiller en Economía 2015-2019</p><p>Colegio Nacional</p>
    <h2>Cursos</h2><p>Excel avanzado - UTN 2023</p><h2>Idiomas</h2><p>Portugués B1</p>`)
  const pdf = await source.pdf()
  await printer.close()

  await seed(page, savedDocument())
  await page.goto('editor')
  await page.getByRole('button', { name: 'Importar CV existente' }).click()
  await page.getByLabel(/Elegí tu CV/).setInputFiles({ name: 'cv.pdf', mimeType: 'application/pdf', buffer: pdf })
  await page.getByRole('button', { name: 'Aplicar al CV' }).click()
  await afterAutosave(page)

  await page.reload()
  await expect(page.getByRole('heading', { name: 'Camila Prueba' })).toBeVisible()
  await expect(page.getByText(/no lo pudimos leer/)).toHaveCount(0)
  await expect(page.getByLabel('Terminó (mes y año)')).toHaveValue('2019-12')
  await expect(page.getByLabel('Desde (mes y año)')).toHaveValue('2018-01')
  // Courses and languages used to be read and thrown away.
  await expect(page.getByLabel('Curso o certificación')).toHaveValue('Excel avanzado')
  await expect(page.getByLabel('Idioma', { exact: true })).toHaveValue('Portugués')
  expect((await library(page))?.cvs).toHaveLength(1)
})
