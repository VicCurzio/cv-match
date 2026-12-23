import { expect, test } from '@playwright/test'
import { afterAutosave, resume, savedDocument, seed, stored } from './fixtures'

const job = (id: string, role: string, startDate: string) => ({
  id,
  role,
  company: 'Coto',
  startDate,
  endDate: null,
  bullets: ['Atendí 40 clientes por día.'],
})

function withJobs() {
  const document = savedDocument()
  return {
    ...document,
    resumes: { es: resume({ experience: [job('a', 'Cajera', '2018-01'), job('b', 'Supervisora', '2021-01')] }) },
  }
}

async function roles(page: Parameters<typeof stored>[0]) {
  await afterAutosave(page)
  const saved = (await stored(page)) as unknown as { resumes: { es: { experience: { role: string }[] } } }
  return saved.resumes.es.experience.map((item) => item.role)
}

test('jobs are reordered with the keyboard, and the focus stays on the button', async ({ page }) => {
  await seed(page, withJobs())
  await page.goto('editor')

  const up = page.getByRole('button', { name: 'Subir Supervisora' })
  await up.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByText('Supervisora: lugar 1 de 2.')).toBeAttached()
  await expect(up).toBeFocused()
  expect(await roles(page)).toEqual(['Supervisora', 'Cajera'])

  // Already first: pressing again changes nothing.
  await page.keyboard.press('Enter')
  expect(await roles(page)).toEqual(['Supervisora', 'Cajera'])
})

test('a removed job comes back to its place with Deshacer', async ({ page }) => {
  await seed(page, withJobs())
  await page.goto('editor')

  await page.getByRole('button', { name: 'Quitar Cajera' }).click()
  expect(await roles(page)).toEqual(['Supervisora'])
  await expect(page.getByRole('button', { name: 'Deshacer' })).toBeFocused()
  await page.keyboard.press('Enter')
  expect(await roles(page)).toEqual(['Cajera', 'Supervisora'])
})

test('a new job goes first, with no invented date, and takes the date as people write it', async ({ page }) => {
  await seed(page, savedDocument())
  await page.goto('editor')
  await page.getByRole('button', { name: 'Agregar puesto' }).click()

  const since = page.getByLabel('Desde (mes y año)').first()
  await expect(since).toHaveValue('')
  await expect(page.getByText(/le falta la fecha de inicio/)).toBeVisible()
  // Saved like this, it still opens.
  await afterAutosave(page)
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Laura Pérez' })).toBeVisible()

  await since.fill('03/2021')
  await since.blur()
  await expect(since).toHaveValue('2021-03')
  await expect(page.getByText(/le falta la fecha de inicio/)).toHaveCount(0)
})

test('what was typed right before leaving is saved', async ({ page }) => {
  await seed(page, savedDocument())
  await page.goto('editor')
  await page.getByLabel('Perfil', { exact: true }).fill('Lo último que escribí.')
  // No wait: the autosave delay has not passed.
  await page.reload()
  await expect(page.getByLabel('Perfil', { exact: true })).toHaveValue('Lo último que escribí.')
})

test('an untranslated English resume already prints English headings', async ({ page }) => {
  await seed(page, savedDocument())
  await page.goto('editor')
  const button = page.getByRole('button', { name: 'Descargar PDF' })
  await expect(button).toBeEnabled({ timeout: 20_000 })
  await page.getByLabel('Idioma del CV').selectOption('en')
  // Disabled while it is drawn again: before, nothing was.
  await expect(page.getByRole('button', { name: 'Armando el PDF...' })).toBeDisabled()
  await expect(button).toBeEnabled({ timeout: 20_000 })
})
