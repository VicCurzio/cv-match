import { ArrowDown, ArrowUp } from 'lucide-react'
import { useRef } from 'react'
import { Button } from '@/shared/ui/Button'
import { copy } from '@/shared/config/copy'

/**
 * Up and down, for any list whose order is the order of the page.
 *
 * Buttons and not dragging: they work the same with a finger, a mouse and a
 * keyboard. Focus stays on the button that was pressed -- moving the row in the
 * document drops it -- so pressing Enter twice moves an entry two places. At the
 * ends the button is `aria-disabled` rather than `disabled` for the same
 * reason: a disabled button cannot keep the focus.
 */
export function MoveButtons({
  name,
  index,
  count,
  onMove,
}: {
  name: string
  index: number
  count: number
  onMove: (by: -1 | 1) => void
}) {
  const up = useRef<HTMLButtonElement>(null)
  const down = useRef<HTMLButtonElement>(null)

  function move(by: -1 | 1) {
    if (index + by < 0 || index + by >= count) return
    onMove(by)
    requestAnimationFrame(() => (by === -1 ? up : down).current?.focus())
  }

  if (count < 2) return null
  return (
    <>
      <Button
        ref={up}
        type="button"
        variant="ghost"
        size="icon"
        aria-label={copy.versions.moveUp(name)}
        aria-disabled={index === 0}
        onClick={() => move(-1)}
      >
        <ArrowUp />
      </Button>
      <Button
        ref={down}
        type="button"
        variant="ghost"
        size="icon"
        aria-label={copy.versions.moveDown(name)}
        aria-disabled={index === count - 1}
        onClick={() => move(1)}
      >
        <ArrowDown />
      </Button>
    </>
  )
}
