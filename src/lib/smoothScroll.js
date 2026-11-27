let lenisInstance = null
let lockCount = 0

export function setLenis(instance) {
  lenisInstance = instance
}

export function getLenis() {
  return lenisInstance
}

function applyLockState() {
  const locked = lockCount > 0
  if (lenisInstance) {
    if (locked) lenisInstance.stop()
    else lenisInstance.start()
  }
  document.documentElement.style.overflow = locked ? 'hidden' : ''
  document.body.style.overflow = locked ? 'hidden' : ''
}

export function lockScroll() {
  lockCount += 1
  applyLockState()
}

export function unlockScroll() {
  lockCount = Math.max(0, lockCount - 1)
  applyLockState()
}

export function scrollToId(id, offset = -64) {
  const target = typeof id === 'string' ? document.getElementById(id) : id
  if (!target) return
  if (lenisInstance) {
    lenisInstance.scrollTo(target, {
      offset,
      duration: 1.35,
      easing: (t) => 1 - Math.pow(1 - t, 4),
    })
    return
  }
  const top = target.getBoundingClientRect().top + window.scrollY + offset
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top, behavior: reduceMotion ? 'auto' : 'smooth' })
}
