import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { savedDocument, seed, version } from './fixtures'

/** Every violation as one readable line, so a failure says what and where. */
async function violations(page: Page): Promise<string[]> {
  const { violations: found } = await new AxeBuilder({ page }).analyze()
  return found.flatMap((rule) => rule.nodes.map((node) => `${rule.id}: ${node.target.join(' ')}`))
}

for (const colorScheme of ['light', 'dark'] as const) {
  test(`no screen has accessibility violations (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' })
    await seed(page, savedDocument({ versions: [version('ver-a', 'Banco Columbia', { posting: 'Manejo de Excel y SAP' })] }))

    await page.goto('./')
    await expect(page.getByRole('heading', { name: 'Armemos tu CV' })).toBeVisible()
    expect(await violations(page)).toEqual([])

    await page.goto('editor/versions/ver-a')
    await expect(page.getByRole('heading', { name: 'Laura Pérez' })).toBeVisible()
    expect(await violations(page)).toEqual([])

    await page.goto('editor')
    await expect(page.getByRole('button', { name: 'Descargar PDF' })).toBeEnabled({ timeout: 20_000 })
    expect(await violations(page)).toEqual([])

    await page.getByRole('button', { name: 'Quitar Auxiliar administrativa' }).click()
    expect(await violations(page)).toEqual([])

    for (const name of ['Importar CV existente', 'Carta de presentación', 'Nueva versión para un aviso']) {
      await page.getByRole('button', { name }).click()
      await expect(page.getByRole('dialog')).toBeVisible()
      expect(await violations(page)).toEqual([])
      await page.keyboard.press('Escape')
    }
  })
}

/** Contrast of a field's edge, which axe does not measure. */
for (const colorScheme of ['light', 'dark'] as const) {
  test(`the edge of a field can be seen (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme })
    await seed(page, savedDocument())
    await page.goto('editor')
    const field = page.getByLabel('Nombre y apellido')
    const { ratio, luminance } = await field.evaluate((element) => {
      const level = (color: string) => {
        const [r = 0, g = 0, b = 0] = (color.match(/[\d.]+/g) ?? []).map((n) => {
          const value = Number(n) / 255
          return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
        })
        return 0.2126 * r + 0.7152 * g + 0.0722 * b
      }
      const style = getComputedStyle(element)
      const [low = 0, high = 0] = [level(style.borderTopColor), level(style.backgroundColor)].sort((a, b) => a - b)
      return { ratio: (high + 0.05) / (low + 0.05), luminance: level(style.backgroundColor) }
    })
    expect(ratio).toBeGreaterThanOrEqual(3)
    // And each theme is the one that was asked for: the dark one used to be the only one.
    expect(luminance > 0.5).toBe(colorScheme === 'light')
  })
}

test('the skip link takes focus to the form, and shows while it has it', async ({ page }) => {
  await seed(page, savedDocument())
  await page.goto('editor')
  const link = page.getByRole('link', { name: 'Saltar al formulario' })
  await expect(link).toHaveCSS('width', '1px')
  await link.focus()
  await expect(link).toHaveCSS('position', 'fixed')
  await expect(link).toHaveCSS('padding-left', '12px')
  await link.press('Enter')
  await expect(page.locator('#cv-form')).toBeFocused()
  expect(page.url()).not.toContain('#')
})

test("a field's hint and its error are read with the field", async ({ page }) => {
  await seed(page, savedDocument())
  await page.goto('editor')
  await expect(page.getByLabel('Habilidades (una por línea)')).toHaveAccessibleDescription(/Sumá herramientas/)
  const since = page.getByLabel('Desde (mes y año)')
  await since.fill('ayer')
  await expect(since).toHaveAccessibleDescription(/03\/2021/)
})

test('a notice appears inside a region that was already in the page', async ({ page }) => {
  await seed(page, savedDocument())
  await page.goto('editor')
  await expect(page.getByLabel('Filtro automático')).toBeVisible()
  await page.evaluate(() => {
    for (const region of document.querySelectorAll('[role="status"]')) region.setAttribute('data-before', '')
  })
  await page.getByLabel('Filtro automático').check()
  await expect(page.locator('[data-before]').getByText('ningún lector la procesa')).toBeVisible()
})

test('the page behind an open dialog does not scroll', async ({ page }) => {
  await seed(page, savedDocument())
  await page.goto('editor')
  const overflow = () => page.evaluate(() => document.body.style.overflow)
  await page.getByRole('button', { name: 'Importar CV existente' }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  expect(await overflow()).toBe('hidden')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  expect(await overflow()).toBe('')
})
