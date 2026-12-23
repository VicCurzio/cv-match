export interface ParsedLanguage {
  name: string
  level: string
}

/** `Inglés B2` splits only before a word that names a level: "Lengua de señas" is one name. */
const LEVEL =
  /^(?:nivel\b|[abc][12]\b|nativ|biling|b[aá]sic|elemental|intermedi|medio\b|avanzad|alto\b|fluid|native|fluent|basic|beginner|intermediate|advanced|upper|proficient)/i

/** `Inglés (B2)`, `Inglés: intermedio`, `Inglés - B2` or `Inglés B2`, one per line or in a row. */
export function parseLanguages(text: string): ParsedLanguage[] {
  return text
    .split('\n')
    // A comma inside brackets belongs to the level: "Inglés (A2, lectura)".
    .flatMap((line) => line.split(/[·•|;]|,(?![^()]*\))/))
    .map((part) => part.replace(/^[\s*–—-]+/, '').trim())
    .filter(Boolean)
    .map((part) => {
      const marked = /^([^(:]+?)\s*(?:\(([^)]*)\)|:\s*(.+)|\s[-–—]\s+(.+))$/.exec(part)
      if (marked) return { name: marked[1] ?? part, level: (marked[2] ?? marked[3] ?? marked[4] ?? '').trim() }

      const words = part.split(/\s+/)
      const at = words.findIndex((word, index) => index > 0 && LEVEL.test(word))
      return at === -1
        ? { name: part, level: '' }
        : { name: words.slice(0, at).join(' '), level: words.slice(at).join(' ') }
    })
}
