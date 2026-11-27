import { createPortal } from 'react-dom'
import { useEffect, useRef } from 'react'
import { lockScroll, unlockScroll } from '../lib/smoothScroll'

const focusableSelector = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',')

const overlayStack = []

export default function SlideOver({
  open,
  onClose,
  children,
  variant = 'drawer',
  side = 'right',
  labelledBy,
  ariaLabel,
  widthClass = 'w-full max-w-[560px]',
  panelClass = '',
  zIndex = 120,
}) {
  const panelRef = useRef(null)
  const previousFocus = useRef(null)
  const stackId = useRef(Symbol('orris-overlay'))
  const closeRef = useRef(onClose)

  useEffect(() => {
    closeRef.current = onClose
  }, [onClose])

  useEffect(() => {
    if (!open) return undefined

    const id = stackId.current
    overlayStack.push(id)
    previousFocus.current = document.activeElement
    lockScroll()

    const onKeyDown = (event) => {
      if (overlayStack[overlayStack.length - 1] !== id) return

      if (event.key === 'Escape') {
        event.stopImmediatePropagation()
        closeRef.current?.()
        return
      }
      if (event.key !== 'Tab') return

      const panel = panelRef.current
      if (!panel) return
      const nodes = Array.from(panel.querySelectorAll(focusableSelector)).filter(
        (node) => node.offsetParent !== null || node === document.activeElement,
      )
      if (nodes.length === 0) {
        event.preventDefault()
        panel.focus()
        return
      }
      const first = nodes[0]
      const last = nodes[nodes.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown, true)
    const timer = window.setTimeout(() => panelRef.current?.focus(), 40)

    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('keydown', onKeyDown, true)
      const index = overlayStack.indexOf(id)
      if (index >= 0) overlayStack.splice(index, 1)
      unlockScroll()
      if (previousFocus.current instanceof HTMLElement) {
        previousFocus.current.focus({ preventScroll: true })
      }
    }
  }, [open])

  if (!open) return null

  const isCenter = variant === 'center'

  return createPortal(
    <div
      className={`fixed inset-0 flex ${isCenter ? 'items-center justify-center p-3 sm:p-6' : `items-stretch ${side === 'left' ? 'justify-start' : 'justify-end'}`}`}
      style={{ zIndex }}
      role="presentation"
    >
      <button
        type="button"
        aria-label="Close overlay"
        onClick={() => closeRef.current?.()}
        className="overlay-in absolute inset-0 cursor-default bg-moss/55 backdrop-blur-[2px]"
      />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel}
        aria-labelledby={labelledBy}
        tabIndex={-1}
        data-lenis-prevent
        className={[
          isCenter
            ? `modal-in relative max-h-[92dvh] w-full overflow-y-auto bg-vellum shadow-[0_50px_120px_-40px_rgba(18,33,27,0.6)] ${widthClass}`
            : `drawer-in relative h-[100dvh] overflow-y-auto bg-vellum shadow-[-30px_0_100px_-30px_rgba(18,33,27,0.5)] ${widthClass}`,
          panelClass,
        ].join(' ')}
      >
        {children}
      </div>
    </div>,
    document.body,
  )
}
