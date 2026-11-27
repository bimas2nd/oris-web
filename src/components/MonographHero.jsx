import { useLayoutEffect, useRef } from 'react'
import { house } from '../data/orrisData'
import { gsap } from '../lib/gsap'

export default function MonographHero() {
  const rootRef = useRef(null)
  const imageWrapRef = useRef(null)
  const imageRef = useRef(null)

  useLayoutEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const ctx = gsap.context(() => {
      if (reduceMotion) return

      gsap.set(imageWrapRef.current, { clipPath: 'inset(12% 8% 14% 8%)' })

      const intro = gsap.timeline({ defaults: { ease: 'power3.out' } })
      intro
        .to(
          imageWrapRef.current,
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 1.9,
            ease: 'expo.inOut',
          },
          0.1,
        )
        .from(
          '.hero-line > span',
          {
            yPercent: 118,
            duration: 1.25,
            stagger: 0.11,
            ease: 'power4.out',
          },
          0.28,
        )
        .from(
          '.hero-meta',
          {
            opacity: 0,
            duration: 1,
            stagger: 0.1,
            ease: 'power2.out',
          },
          0.95,
        )

      gsap
        .timeline({
          scrollTrigger: {
            trigger: rootRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.7,
          },
        })
        .fromTo(
          imageRef.current,
          { scale: 1.12, yPercent: 0 },
          { scale: 1, yPercent: 18, ease: 'none' },
          0,
        )
    }, rootRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      id="index"
      ref={rootRef}
      className="relative h-[100svh] min-h-[700px] w-full overflow-hidden bg-vellum"
    >
      <div className="pointer-events-none absolute inset-x-0 bottom-0 top-[52svh] overflow-hidden">
        <div ref={imageWrapRef} className="absolute inset-0 will-change-[clip-path]">
          <img
            ref={imageRef}
            src={house.heroImage}
            alt="An architectural still life with botanical shadow and amber glass."
            className="image-tone absolute -top-[32%] left-0 h-[165%] w-full object-cover will-change-transform"
            decoding="async"
            fetchPriority="high"
            draggable={false}
          />
          <div className="absolute inset-x-0 top-0 h-[22%] bg-gradient-to-b from-vellum via-vellum/55 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-[50%] bg-gradient-to-t from-moss/95 via-moss/48 to-transparent" />
          <div className="absolute inset-0 bg-[#12211B]/[0.045]" />
        </div>
        <div className="absolute inset-x-0 top-0 h-px bg-ink/25" aria-hidden="true" />
        <div className="absolute left-4 top-4 hidden items-center gap-3 md:flex lg:left-10">
          <span className="h-px w-8 bg-ink/35" />
          <span className="label-mono text-[8px] text-ink/45">PLATE I / HOUSE ARCHIVE</span>
        </div>
        <div className="absolute right-4 top-4 hidden text-right md:block lg:right-10">
          <div className="label-mono text-[8px] text-ink/45">KYOTO — GRASSE</div>
          <div className="label-mono mt-1 text-[8px] text-ink/30">SPRING / 2026</div>
        </div>
      </div>

      <div className="absolute inset-x-0 top-[84px] z-20 px-4 md:top-[100px] md:px-10">
        <div className="hero-meta flex flex-wrap items-start justify-between gap-x-8 gap-y-2">
          <div className="label-mono flex items-center gap-2 text-ink/50">
            <span className="h-1.5 w-1.5 bg-amber" />
            {house.descriptor}
          </div>
          <div className="label-mono text-right text-[9px] leading-relaxed text-ink/45">
            {house.batch}
            <br />
            {house.coordinates}
          </div>
        </div>

        <div className="mt-9 grid grid-cols-12 gap-4 md:mt-12 lg:mt-14">
          <h1
            className="col-span-12 text-[clamp(3.6rem,8.8vw,9.2rem)] font-light leading-[0.9] tracking-[-0.025em] text-ink lg:col-span-9"
            aria-label="Distilled from quiet landscapes."
          >
            <span className="hero-line block overflow-hidden pb-[0.04em]">
              <span className="block will-change-transform">Distilled</span>
            </span>
            <span className="hero-line block overflow-hidden pb-[0.04em]">
              <span className="block will-change-transform">
                from <em className="italic">quiet</em>
              </span>
            </span>
            <span className="hero-line block overflow-hidden pb-[0.04em]">
              <span className="block italic will-change-transform">
                landscapes<span className="not-italic text-amber">.</span>
              </span>
            </span>
          </h1>

          <div className="hero-meta col-span-3 hidden flex-col items-end self-start lg:flex">
            <div className="label-mono text-right text-[9px] leading-[1.8] text-ink/35">
              SERIES 048
              <br />
              EDITION OF 600
              <br />
              NO. 01 — 06
            </div>
          </div>
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 z-20 px-4 pb-5 md:px-10 md:pb-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="hero-meta max-w-lg">
            <p className="font-serif text-[17px] font-light italic leading-[1.35] text-vellum/85 md:text-[20px]">
              {house.taxonomy}
            </p>
            <p className="label-mono mt-3 text-[8px] text-vellum/50">
              WILD-HARVESTED / COPPER DISTILLED / 42-DAY COLD MACERATION
            </p>
          </div>

          <div className="hero-meta flex items-center gap-4">
            <div className="text-right">
              <div className="label-mono text-[8px] text-vellum/60">ENTER THE MONOGRAPH</div>
              <div className="label-mono mt-1 text-[8px] text-vellum/35">SCROLL / 01</div>
            </div>
            <div className="scroll-cue-line h-[58px]" aria-hidden="true" />
          </div>
        </div>
      </div>

      <div className="pointer-events-none absolute bottom-20 left-3 hidden items-center gap-3 lg:flex">
        <span className="writing-vertical label-mono text-[8px] text-vellum/40">
          FOUNDED 2009 / KYOTO
        </span>
        <span className="h-14 w-px bg-vellum/20" />
      </div>
    </section>
  )
}
