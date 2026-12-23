import {
  LANGUAGE_ABILITIES,
  type ExperienceItem,
  type LanguageAbility,
  type LanguageItem,
  type Resume,
} from '@/domain/resume/resumeSchema'
import { listOf } from '@/shared/utils/text'
import { LABELS, type Locale } from './labels'

/** Page geometry, shared by every template. A4 with 18 mm margins, in points. */
export const PAGE = {
  margin: 51, // 18 mm
  accent: '#1f4e79',
  ink: '#111111',
  inkSoft: '#3f3f46',
  /** The lightest grey still legible on a photocopy. */
  inkFaint: '#5b5b66',
  rule: '#c8c8d0',
} as const

/** `2024-03` becomes `mar 2024` (or `Mar 2024`). One format, used everywhere in the document. */
export function formatYearMonth(value: string | undefined | null, locale: Locale = 'es'): string {
  if (!value) return ''
  const match = /^(\d{4})-(\d{2})$/.exec(value)
  if (!match) return value
  const month = LABELS[locale].months[Number(match[2]) - 1]
  return month ? `${month} ${match[1]}` : match[1] ?? value
}

export function formatRange(item: ExperienceItem, locale: Locale = 'es'): string {
  // Without a start there is no period: "- actualidad" alone reads as a mistake.
  if (!item.startDate) return formatYearMonth(item.endDate, locale)
  const start = formatYearMonth(item.startDate, locale)
  const end = item.endDate === null ? LABELS[locale].present : formatYearMonth(item.endDate, locale)
  return end ? `${start} - ${end}` : start
}

/** Contact line, skipping whatever is not loaded. */
export function contactParts(resume: Resume): string[] {
  const { email, phone, city, province, country, linkedin, website } = resume.personal
  const place = [city, province, country].filter(Boolean).join(', ')
  return [place, phone, email, linkedin, website].filter(
    (part): part is string => Boolean(part && part.trim()),
  )
}

/** Letters, digits and hyphens: a name that survives every mail client and OS. */
function slug(text: string): string {
  return text
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9-]/g, '')
    // "Pérez & Hijos" would leave "Pérez--Hijos" behind once the "&" is gone.
    .replace(/-{2,}/g, '-')
    .replace(/^-|-$/g, '')
}

/**
 * `Ana-Gomez-CV.pdf`, or `Ana-Gomez-CV-Banco-Columbia.pdf` for a version.
 *
 * The company goes in the name because someone applying to five places ends up
 * with five files in their downloads, and five identical names is how the
 * wrong one gets attached.
 */
export function fileName(
  resume: Resume,
  company?: string,
  kind: 'CV' | 'Carta' | 'Resume' | 'Cover-Letter' = 'CV',
): string {
  const name = slug(resume.personal.fullName) || 'CV'
  const target = company ? slug(company) : ''
  return target ? `${name}-${kind}-${target}.pdf` : `${name}-${kind}.pdf`
}

/**
 * `cv-match-Laura-Perez.json`. With several resumes in one browser, every copy
 * used to download as the same `cv-match.json`, and a downloads folder with
 * three of them says nothing about whose each one is.
 */
export function copyFileName(fullName: string): string {
  const name = slug(fullName)
  return name ? `cv-match-${name}.json` : 'cv-match-copia.json'
}

/** The Spanish labels, for the editor's own screens. */
export const ABILITY_LABEL: Record<LanguageAbility, string> = LABELS.es.abilities

/**
 * `A2, lectura y comprensión oral`, or just `B2` when nothing is qualified.
 *
 * A comma and not a middle dot: react-pdf treats the dot as a break opportunity
 * and draws a stray hyphen after it at the end of a line (see the Harvard tags).
 *
 * All four abilities marked says nothing a level does not already say, so it
 * prints as the level alone rather than as a list that reads like padding.
 */
export function languageLevel(language: LanguageItem, locale: Locale = 'es'): string {
  const level = language.level.trim()
  const abilities = LANGUAGE_ABILITIES.filter((ability) => language.abilities?.includes(ability))
  const qualified = abilities.length > 0 && abilities.length < LANGUAGE_ABILITIES.length
  const labels = abilities.map((ability) => LABELS[locale].abilities[ability])
  const detail = qualified ? listOf(labels, locale) : ''
  return [level, detail].filter(Boolean).join(', ')
}

/** Past this a bullet is a paragraph, and holding it together costs more than breaking it. */
const LONG_BULLET = 600

/**
 * A job's bullets, in the blocks a page break may fall between.
 *
 * The first block travels with the job title and the last one is never a line
 * alone at the top of a page. The job as a whole is NOT one block: when it did
 * not fit on a sheet, react-pdf printed its lines on top of each other.
 */
export function bulletBlocks(bullets: string[]): { lead: string[]; rest: string[][] } {
  const written = bullets.filter((bullet) => bullet.trim())
  const short = (group: string[]) => group.every((bullet) => bullet.length <= LONG_BULLET)
  const size = short(written.slice(0, 2)) ? 2 : short(written.slice(0, 1)) ? 1 : 0
  const lead = written.slice(0, size)
  const others = written.slice(size)
  const last = others.slice(-2)
  const rest =
    last.length === 2 && short(last)
      ? [...others.slice(0, -2).map((bullet) => [bullet]), last]
      : others.map((bullet) => [bullet])
  return { lead, rest }
}

/** Whether a block has to stay in one piece: all of them, except one long bullet. */
export function staysWhole(block: string[]): boolean {
  return block.every((bullet) => bullet.length <= LONG_BULLET)
}
