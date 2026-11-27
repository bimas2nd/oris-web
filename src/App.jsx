import { useEffect } from 'react'
import Lenis from 'lenis'
import { ScrollTrigger } from './lib/gsap'
import { setLenis } from './lib/smoothScroll'
import { BagProvider } from './context/BagContext'
import PaperOverlay from './components/PaperOverlay'
import EditorialNav from './components/EditorialNav'
import MonographHero from './components/MonographHero'
import FormulaBench from './components/FormulaBench'
import EditionsSpread from './components/EditionsSpread'
import DistillationChapter from './components/DistillationChapter'
import AtelierFooter from './components/AtelierFooter'
import ApothecaryBagDrawer from './components/ApothecaryBagDrawer'

export default function App() {
  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion) {
      setLenis(null)
      return undefined
    }

    const lenis = new Lenis({
      lerp: 0.055,
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.2,
    })
    setLenis(lenis)

    const onScroll = () => ScrollTrigger.update()
    lenis.on('scroll', onScroll)

    let frame = 0
    const raf = (time) => {
      lenis.raf(time)
      frame = window.requestAnimationFrame(raf)
    }
    frame = window.requestAnimationFrame(raf)

    const refresh = () => ScrollTrigger.refresh()
    const refreshTimer = window.setTimeout(refresh, 600)
    window.addEventListener('load', refresh)
    if (document.fonts?.ready) {
      document.fonts.ready.then(refresh).catch(() => {})
    }

    return () => {
      window.cancelAnimationFrame(frame)
      window.clearTimeout(refreshTimer)
      window.removeEventListener('load', refresh)
      lenis.off('scroll', onScroll)
      lenis.destroy()
      setLenis(null)
    }
  }, [])

  return (
    <BagProvider>
      <PaperOverlay />
      <a href="#editions" className="skip-link">
        Skip to the editions
      </a>
      <EditorialNav />
      <main className="relative overflow-x-clip">
        <MonographHero />
        <FormulaBench />
        <EditionsSpread />
        <DistillationChapter />
      </main>
      <AtelierFooter />
      <ApothecaryBagDrawer />
    </BagProvider>
  )
}
