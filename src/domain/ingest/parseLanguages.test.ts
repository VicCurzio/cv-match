import { describe, expect, it } from 'vitest'
import { parseLanguages } from './parseLanguages'

describe('languages come back with their level', () => {
  it.each(['Inglés B2', 'Inglés (B2)', 'Inglés: B2', 'Inglés - B2', '- Inglés B2'])('reads %s', (line) => {
    expect(parseLanguages(line)).toEqual([{ name: 'Inglés', level: 'B2' }])
  })

  it('reads several on one row, keeping a comma inside brackets', () => {
    expect(parseLanguages('Español (Nativo) · Inglés (A2, lectura), Portugués')).toEqual([
      { name: 'Español', level: 'Nativo' },
      { name: 'Inglés', level: 'A2, lectura' },
      { name: 'Portugués', level: '' },
    ])
  })

  it('does not cut a name that has several words', () => {
    expect(parseLanguages('Lengua de señas argentina')).toEqual([{ name: 'Lengua de señas argentina', level: '' }])
  })
})
