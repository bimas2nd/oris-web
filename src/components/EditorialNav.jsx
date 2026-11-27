import { useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { useBag } from '../context/BagContext'
import { scrollToId } from '../lib/smoothScroll'

const leftLinks = [
  { id: 'index', label: 'INDEX' },
  { id: 'formula', label: 'FORMULA LAB' },
  { id: 'editions', label: 'EDITIONS' },
]

export default function EditorialNav() {
  const { count, openBag } = useBag()
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  const go = (id) => {
    setMenuOpen(false)
    scrollToId(id)
  }

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 h-[68px] border-b border-ink/12 bg-vellum/85 backdrop-blur-md transition-colors duration-500 ${
        scrolled ? 'bg-vellum/92' : ''
      }`}
    >
      <div className="grid h-full w-full grid-cols-[1fr_auto_1fr] items-center px-4 md:px-8 lg:px-10">
        <div className="flex items-center gap-6">
          <button
            type="button"
            className="label-mono flex items-center gap-2 text-ink/70 transition-colors hover:text-ink md:hidden"
            onClick={() => setMenuOpen((value) => !value)}
            aria-expanded={menuOpen}
            aria-controls="mobile-index"
            aria-label={menuOpen ? 'Close index' : 'Open index'}
          >
            {menuOpen ? <X size={13} strokeWidth={1.4} /> : <Menu size={13} strokeWidth={1.4} />}
            INDEX
          </button>

          <nav className="hidden items-center gap-7 md:flex" aria-label="Primary">
            {leftLinks.map((link, index) => (
              <button
                key={link.id}
                type="button"
                onClick={() => go(link.id)}
                className="label-mono group relative py-2 text-ink/65 transition-colors hover:text-ink"
              >
                <span className="mr-1.5 text-[8px] text-ink/30">0{index + 1}</span>
                {link.label}
                <span className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-ink/50 transition-transform duration-500 group-hover:scale-x-100" />
              </button>
            ))}
          </nav>
        </div>

        <button
          type="button"
          onClick={() => go('index')}
          className="justify-self-center whitespace-nowrap px-2 text-center font-serif text-[12px] font-normal uppercase tracking-[0.3em] text-ink sm:text-[14px] md:px-4 md:text-[16px] md:tracking-[0.36em]"
          aria-label="ORRIS BOTANICA — return to index"
        >
          ORRIS BOTANICA
        </button>

        <div className="flex items-center justify-end gap-4 md:gap-6">
          <button
            type="button"
            onClick={() => go('ateliers')}
            className="label-mono hidden text-ink/65 transition-colors hover:text-ink md:block"
          >
            ATELIERS
          </button>
          <button
            type="button"
            onClick={openBag}
            aria-haspopup="dialog"
            className="label-mono group relative py-2 text-ink transition-colors"
          >
            BAG <span className="tabular-nums">({count})</span>
            <span className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-100 bg-ink/30 transition-colors group-hover:bg-amber" />
          </button>
        </div>
      </div>

      {menuOpen && (
        <div
          id="mobile-index"
          className="absolute inset-x-0 top-full border-b border-ink/12 bg-vellum md:hidden"
        >
          <nav className="flex flex-col px-4" aria-label="Mobile index">
            {[...leftLinks, { id: 'ateliers', label: 'ATELIERS' }].map((link, index) => (
              <button
                key={link.id}
                type="button"
                onClick={() => go(link.id)}
                className="flex items-baseline justify-between border-b border-ink/10 py-4 text-left last:border-b-0"
              >
                <span className="font-serif text-[26px] font-light tracking-[-0.02em] text-ink">
                  {link.label.charAt(0)}
                  {link.label.slice(1).toLowerCase()}
                </span>
                <span className="label-mono text-ink/35">0{index + 1}</span>
              </button>
            ))}
          </nav>
          <div className="label-mono flex items-center justify-between px-4 py-3 text-[8px] text-ink/40">
            <span>KYOTO / GRASSE</span>
            <span>EST. 2009</span>
          </div>
        </div>
      )}
    </header>
  )
}
