/**
 * What the PDF standard fonts can draw, and what to do with the rest.
 *
 * They hold Latin-1 plus the handful of characters below (WinAnsi). Anything
 * else is not refused: it is written as a wrong glyph, so an arrow came out as
 * an apostrophe and the round bullet Google Docs uses as an "Ï" at the start of
 * every line. Accents saved in two pieces -- how a Mac writes them into a PDF --
 * lost the accent.
 */
const WIN_ANSI_EXTRA = new Set('€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ')

const REPLACEMENTS: Record<string, string> = {
  '→': '->', '⇒': '->', '➔': '->', '➜': '->', '←': '<-', '↔': '<->',
  '≥': '>=', '≤': '<=', '≈': '~', '≠': '!=',
  '−': '-', '‐': '-', '‑': '-', '‒': '-', '―': '-',
  '′': "'", 'ʼ': '’', '″': '"',
  '●': '•', '○': '•', '▪': '•', '■': '•', '◦': '•', '‣': '•', '➢': '•', '➤': '•', '►': '•',
  '\u2028': '\n', '\u2029': '\n',
}

/** Marks that only open a line. The last three are Word's own bullets, from its symbol fonts. */
const BULLET_SYMBOLS = '•·●○▪■◦‣➢➤►✓✔\uf0b7\uf0a7\uf0d8'

/** The mark a bulleted line opens with. A hyphen needs its space: "-20%" is a number. */
export const BULLET_MARK = new RegExp(String.raw`^\s*(?:[${BULLET_SYMBOLS}]\s*|[-*–—]\s+)`, 'u')

function drawable(char: string): boolean {
  const code = char.codePointAt(0) ?? 0
  return char === '\n' || char === '\t' || (code >= 0x20 && code <= 0x7e) || (code >= 0xa0 && code <= 0xff) || WIN_ANSI_EXTRA.has(char)
}

/** One character as the fonts can draw it, or null when there is no way to. */
function draw(char: string): string | null {
  if (drawable(char)) return char
  const replacement = REPLACEMENTS[char]
  if (replacement !== undefined) return replacement
  // "Ő" has no glyph; "O" is still the person's name.
  const base = [...char.normalize('NFD')][0] ?? ''
  return base !== char && drawable(base) ? base : null
}

export function toPrintable(text: string): string {
  // Almost every text is already fine, and this runs on the whole resume.
  if (/^[\n\t\x20-\x7e\xa0-\xff]*$/.test(text)) return text
  return [...text.normalize('NFC')].map((char) => draw(char) ?? '').join('')
}

/** The visible characters that would be missing from the PDF, once each. */
export function unprintable(text: string): string[] {
  const lost = [...text.normalize('NFC')].filter(
    // Joiners, variation selectors and symbol-font leftovers are invisible anyway.
    (char) => draw(char) === null && !/[\p{M}\p{C}]/u.test(char),
  )
  return [...new Set(lost)]
}

/** Applies `change` to every text inside a value, leaving its shape alone. */
export function mapTexts<T>(value: T, change: (text: string) => string): T {
  if (typeof value === 'string') return change(value) as T
  if (Array.isArray(value)) return value.map((item) => mapTexts(item, change)) as T
  if (typeof value !== 'object' || value === null) return value
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, mapTexts(item, change)])) as T
}
