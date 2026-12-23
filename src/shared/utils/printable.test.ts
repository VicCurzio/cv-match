import { describe, expect, it } from 'vitest'
import { BULLET_MARK, toPrintable, unprintable } from './printable'

describe('text is written with what the PDF fonts can draw', () => {
  it('leaves Spanish and typographic punctuation alone', () => {
    const text = 'Ñandú, ¿éxito? “bien” – 20 € • línea…'
    expect(toPrintable(text)).toBe(text)
    expect(unprintable(text)).toEqual([])
  })

  it('joins accents that arrived in two pieces', () => {
    expect(toPrintable('Gestio\u0301n')).toBe('Gestión')
  })

  it('writes symbols without a glyph as something readable', () => {
    expect(toPrintable('A → B, ≥ 3, ● uno, Ő')).toBe('A -> B, >= 3, • uno, O')
  })

  it('drops what it cannot draw, and says which', () => {
    expect(toPrintable('Hola 😀')).toBe('Hola ')
    expect(unprintable('Hola 😀 😀 Привет')).toEqual(['😀', 'П', 'р', 'и', 'в', 'е', 'т'])
  })

  it('knows a bullet from a negative number', () => {
    expect('● Atendí'.replace(BULLET_MARK, '')).toBe('Atendí')
    expect('- Atendí'.replace(BULLET_MARK, '')).toBe('Atendí')
    expect('-20% de mora'.replace(BULLET_MARK, '')).toBe('-20% de mora')
  })
})
