import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { savedDocument, seed } from './fixtures'

/** A wide picture, red on the left and blue on the right: the crop shows in its colour. */
async function openFraming(page: Page): Promise<void> {
  await seed(page, savedDocument())
  await page.goto('editor')
  const png = await page.evaluate(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 800
    canvas.height = 400
    const context = canvas.getContext('2d')
    if (!context) throw new Error('no 2d context')
    context.fillStyle = 'red'
    context.fillRect(0, 0, 400, 400)
    context.fillStyle = 'blue'
    context.fillRect(400, 0, 400, 400)
    return canvas.toDataURL('image/png').split(',')[1] ?? ''
  })
  await page
    .getByLabel('Subir foto')
    .setInputFiles({ name: 'foto.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') })
  await expect(page.getByRole('button', { name: 'Usar esta foto' })).toBeEnabled()
}

/** Red and blue, near the left and the right edge of the photo that was kept. */
async function keptColours(page: Page): Promise<string[]> {
  await page.getByRole('button', { name: 'Usar esta foto' }).click()
  const photo = page.getByAltText('Tu foto de perfil')
  await expect(photo).toBeVisible()
  return photo.evaluate(async (element) => {
    const image = element as HTMLImageElement
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = image.naturalWidth
    canvas.height = image.naturalHeight
    const context = canvas.getContext('2d')
    if (!context) throw new Error('no 2d context')
    context.drawImage(image, 0, 0)
    return [0.1, 0.9].map((at) => {
      const [r = 0, , b = 0] = context.getImageData(canvas.width * at, canvas.height / 2, 1, 1).data
      return r > b ? 'red' : 'blue'
    })
  })
}

test('the photo is framed with the arrow keys', async ({ page }) => {
  await openFraming(page)
  const frame = page.getByRole('group', { name: 'Encuadre' })
  await frame.focus()
  // More presses than there is room for: it stops at the edge of the picture.
  for (let i = 0; i < 20; i++) await page.keyboard.press('ArrowRight')
  expect(await keptColours(page)).toEqual(['red', 'red'])
})

test('the photo is framed with the buttons', async ({ page }) => {
  await openFraming(page)
  expect((await new AxeBuilder({ page }).analyze()).violations.map((rule) => rule.id)).toEqual([])
  for (let i = 0; i < 20; i++) await page.getByRole('button', { name: 'Mover la foto a la izquierda' }).click()
  expect(await keptColours(page)).toEqual(['blue', 'blue'])
})

test('without moving it, the photo keeps the centre', async ({ page }) => {
  await openFraming(page)
  expect(await keptColours(page)).toEqual(['red', 'blue'])
})
