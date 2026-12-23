import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs'

/**
 * Pairs of texts printed on top of each other.
 *
 * Squeezed lines are invisible to every other check: they are inside the page,
 * the page count is reasonable and the text is all in the file. Only the boxes
 * say that nobody can read it.
 */
export async function overlaps(file: Uint8Array): Promise<string[]> {
  const task = getDocument({ data: file.slice(), useSystemFonts: true })
  const pdf = await task.promise
  const found: string[] = []
  for (let number = 1; number <= pdf.numPages; number++) {
    const { items } = await (await pdf.getPage(number)).getTextContent()
    const boxes = items.flatMap((item) => {
      if (!('str' in item) || !item.str.trim()) return []
      const [, , , , x = 0, y = 0] = item.transform as number[]
      // Six tenths of the size is about a capital letter: what touches there is on top, not just close.
      return [{ text: item.str, x, y, right: x + item.width, top: y + item.height * 0.6 }]
    })
    for (const [index, a] of boxes.entries()) {
      for (const b of boxes.slice(index + 1)) {
        if (a.x < b.right - 1 && b.x < a.right - 1 && a.y < b.top && b.y < a.top) {
          found.push(`page ${number}: "${a.text}" / "${b.text}"`)
        }
      }
    }
  }
  await task.destroy()
  return found
}
