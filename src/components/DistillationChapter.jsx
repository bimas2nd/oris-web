import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowDown } from 'lucide-react'
import { chapters, house } from '../data/orrisData'
import { gsap, ScrollTrigger } from '../lib/gsap'
import { scrollToId } from '../lib/smoothScroll'

const imageLayouts = [
  { wrap: 'md:col-span-10', aspect: 'aspect-[16/10]' },
  { wrap: 'md:col-start-3 md:col-span-8', aspect: 'aspect-[4/5]' },
  { wrap: 'md:col-span-9', aspect: 'aspect-[3/2]' },
  { wrap: 'md:col-start-2 md:col-span-10', aspect: 'aspect-[16/10]' },
]

export default function DistillationChapter() {
  const rootRef = useRef(null)
  const counterRef = useRef(null)
  const chapterRefs = useRef([])
  const [active, setActive] = useState(0)

  const activeChapter = chapters[active] ?? chapters[0]

  useLayoutEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const ctx = gsap.context(() => {
      if (!reduceMotion) {
        gsap.fromTo(
          '.distill-title-line > span',
          { yPercent: 112 },
          {
            yPercent: 0,
            duration: 1.15,
            stagger: 0.1,
            ease: 'power4.out',
            scrollTrigger: {
              trigger: rootRef.current,
              start: 'top 70%',
              once: true,
            },
          },
        )

        gsap.utils.toArray('.chapter-media').forEach((media, index) => {
          gsap.fromTo(
            media,
            { clipPath: 'inset(0% 0% 100% 0%)' },
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              duration: 1.35,
              delay: (index % 2) * 0.06,
              ease: 'power3.inOut',
              scrollTrigger: {
                trigger: media,
                start: 'top 88%',
                once: true,
              },
            },
          )

          const image = media.querySelector('.chapter-image')
          if (image) {
            gsap.fromTo(
              image,
              { yPercent: -4, scale: 1.07 },
              {
                yPercent: 4,
                scale: 1.02,
                ease: 'none',
                scrollTrigger: {
                  trigger: media,
                  start: 'top bottom',
                  end: 'bottom top',
                  scrub: 0.6,
                },
              },
            )
          }
        })

        gsap.utils.toArray('.chapter-title-line').forEach((line) => {
          gsap.fromTo(
            line,
            { yPercent: 115 },
            {
              yPercent: 0,
              duration: 1,
              ease: 'power4.out',
              scrollTrigger: {
                trigger: line,
                start: 'top 90%',
                once: true,
              },
            },
          )
        })
      }

      chapters.forEach((_, index) => {
        const element = chapterRefs.current[index]
        if (!element) return
        ScrollTrigger.create({
          trigger: element,
          start: 'top 58%',
          end: 'bottom 42%',
          onEnter: () => setActive(index),
          onEnterBack: () => setActive(index),
        })
      })
    }, rootRef)

    return () => ctx.revert()
  }, [])

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (!counterRef.current) return
    gsap.fromTo(
      counterRef.current,
      { yPercent: 45, opacity: 0 },
      { yPercent: 0, opacity: 1, duration: 0.7, ease: 'power3.out' },
    )
  }, [active])

  return (
    <section
      id="distillation"
      ref={rootRef}
      className="relative border-t border-amber/35 bg-moss text-vellum"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          background:
            'radial-gradient(ellipse at 70% 10%, rgba(200,122,66,0.10), transparent 48%), radial-gradient(ellipse at 10% 80%, rgba(141,148,131,0.08), transparent 42%)',
        }}
        aria-hidden="true"
      />

      <div className="relative border-b border-vellum/12 px-4 py-3 md:px-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="label-mono flex items-center gap-2 text-[8px] text-vellum/40">
            <span className="h-1 w-1 bg-amber" />
            04 / Slow Distillation
          </span>
          <span className="label-mono hidden text-[8px] text-vellum/25 md:block">
            {house.batch}
          </span>
          <span className="label-mono text-[8px] text-vellum/25">
            {house.coordinates}
          </span>
        </div>
      </div>

      <div className="relative px-4 py-14 md:px-10 md:py-20">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-8">
          <aside className="lg:sticky lg:top-[96px] lg:col-span-5 lg:self-start xl:col-span-4">
            <div>
              <div className="flex items-center gap-3">
                <span className="h-px w-10 bg-vellum/25" />
                <span className="label-mono text-[8px] text-vellum/35">
                  House Vision / Mission
                </span>
              </div>

              <h2 className="mt-6 text-[clamp(2.8rem,5vw,5.4rem)] font-light leading-[0.89] tracking-[-0.03em] text-vellum">
                <span className="distill-title-line block overflow-hidden pb-[0.04em]">
                  <span className="block">Slow is a</span>
                </span>
                <span className="distill-title-line block overflow-hidden pb-[0.06em]">
                  <span className="block italic">duration.</span>
                </span>
              </h2>

              <div className="mt-7 max-w-sm space-y-4">
                <div className="border-t border-vellum/15 pt-3">
                  <div className="label-mono text-[7px] text-amber/80">
                    {house.vision.label}
                  </div>
                  <p className="mt-1.5 font-serif text-[18px] font-light italic leading-[1.3] text-vellum/80">
                    {house.vision.title}
                  </p>
                  <p className="mt-2 text-[10.5px] leading-[1.75] text-vellum/45">
                    {house.vision.body[0]}
                  </p>
                </div>

                <div className="border-t border-vellum/15 pt-3">
                  <div className="label-mono text-[7px] text-amber/80">
                    {house.mission.label}
                  </div>
                  <p className="mt-1.5 font-serif text-[18px] font-light italic leading-[1.3] text-vellum/80">
                    {house.mission.title}
                  </p>
                  <p className="mt-2 text-[10.5px] leading-[1.75] text-vellum/45">
                    {house.mission.body[0]}
                  </p>
                </div>
              </div>

              <div className="mt-7 border-t border-vellum/15 pt-3">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <div className="label-mono text-[7px] text-vellum/30">Ritual</div>
                    <div
                      ref={counterRef}
                      className="mt-1 font-serif text-[clamp(3.4rem,5.4vw,5.4rem)] font-light leading-[0.8] tracking-[-0.03em] text-amber"
                    >
                      {String(active + 1).padStart(2, '0')}
                    </div>
                  </div>
                  <div className="pb-1 text-right">
                    <div className="label-mono text-[8px] text-vellum/40">/ 04</div>
                    <div className="mt-1 max-w-[150px] font-serif text-[15px] italic leading-tight text-vellum/60">
                      {activeChapter.title} {activeChapter.italic}
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex gap-1.5">
                  {chapters.map((chapter, index) => {
                    const passed = index <= active
                    return (
                      <button
                        key={chapter.id}
                        type="button"
                        onClick={() => scrollToId(`ritual-0${index + 1}`, -100)}
                        aria-label={`Go to ritual ${index + 1}: ${chapter.title}`}
                        aria-current={index === active ? 'true' : undefined}
                        className="group h-6 flex-1"
                      >
                        <span
                          className={`block h-px w-full transition-colors duration-500 ${
                            passed ? 'bg-amber' : 'bg-vellum/15 group-hover:bg-vellum/35'
                          }`}
                        />
                        <span
                          className={`mt-1 block font-mono text-[6.5px] tracking-[0.1em] transition-colors ${
                            index === active ? 'text-amber/80' : 'text-vellum/20'
                          }`}
                        >
                          0{index + 1}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="mt-7 flex items-start gap-3 border-t border-vellum/15 pt-4">
                <ArrowDown size={12} strokeWidth={1.2} className="mt-1 text-amber/70" aria-hidden="true" />
                <p className="max-w-[240px] font-serif text-[15px] font-light italic leading-[1.35] text-vellum/45">
                  {house.manifesto[1]} Scroll slowly. The work does not accelerate.
                </p>
              </div>
            </div>
          </aside>

          <div className="border-vellum/12 lg:col-span-7 lg:border-l lg:pl-8 xl:col-span-8 xl:pl-10">
            {chapters.map((chapter, index) => {
              const layout = imageLayouts[index % imageLayouts.length]
              return (
                <article
                  key={chapter.id}
                  id={`ritual-0${index + 1}`}
                  ref={(node) => {
                    chapterRefs.current[index] = node
                  }}
                  className="chapter border-b border-vellum/15 pb-16 last:border-b-0 last:pb-0 md:pb-24 [&:not(:first-child)]:pt-14 md:[&:not(:first-child)]:pt-20"
                >
                  <div className="grid grid-cols-12 gap-3">
                    <div className={`col-span-12 ${layout.wrap}`}>
                      <div
                        className={`chapter-media relative overflow-hidden bg-moss-deep ${layout.aspect}`}
                      >
                        <img
                          src={chapter.image}
                          alt={chapter.imageAlt}
                          className="chapter-image absolute -top-[6%] left-0 h-[112%] w-full object-cover opacity-90"
                          loading="lazy"
                          decoding="async"
                          draggable={false}
                        />
                        <div className="absolute inset-0 bg-moss/25 mix-blend-multiply" />
                        <div className="absolute inset-0 bg-gradient-to-t from-moss/65 via-moss/5 to-transparent" />
                        <div className="absolute inset-0 border border-vellum/10" />
                        <div className="absolute left-3 top-3 flex items-center gap-2">
                          <span className="label-mono text-[7px] text-vellum/70">
                            CHAPTER 0{index + 1}
                          </span>
                          <span className="h-px w-6 bg-vellum/30" />
                          <span className="label-mono text-[7px] text-vellum/40">
                            {chapter.coordinates}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-12 gap-x-3 gap-y-5">
                    <div className="col-span-2 md:col-span-1">
                      <span className="label-mono text-[8px] text-amber/80">
                        {chapter.index}
                      </span>
                    </div>

                    <div className="col-span-10 md:col-span-6 md:col-start-3">
                      <h3 className="text-[clamp(2rem,3.8vw,3.6rem)] font-light leading-[0.92] tracking-[-0.025em] text-vellum">
                        <span className="block overflow-hidden pb-[0.03em]">
                          <span className="chapter-title-line block">
                            {chapter.title}
                          </span>
                        </span>
                        <span className="block overflow-hidden pb-[0.05em]">
                          <span className="chapter-title-line block italic">
                            {chapter.italic}
                          </span>
                        </span>
                      </h3>

                      <div className="mt-4 space-y-3">
                        {chapter.body.map((paragraph) => (
                          <p
                            key={paragraph.slice(0, 20)}
                            className="text-[11.5px] leading-[1.8] text-vellum/55"
                          >
                            {paragraph}
                          </p>
                        ))}
                      </div>
                    </div>

                    <div className="col-span-10 col-start-3 md:col-span-3 md:col-start-10">
                      <div className="label-mono text-[7px] text-vellum/25">
                        Technical notes
                      </div>
                      <div className="mt-2 border-t border-vellum/15">
                        {chapter.notes.map((note) => (
                          <div
                            key={note}
                            className="border-b border-vellum/10 py-1.5 font-mono text-[7.5px] uppercase leading-relaxed tracking-[0.08em] text-vellum/45"
                          >
                            {note}
                          </div>
                        ))}
                      </div>
                      <div className="mt-3 font-serif text-[14px] font-light italic leading-tight text-vellum/35">
                        {chapter.title} {chapter.italic}
                      </div>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      </div>

      <div className="relative border-t border-vellum/12 px-4 py-4 md:px-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="label-mono text-[7px] text-vellum/25">
            THE NEXT DISTILLATION BEGINS AT HARVEST
          </span>
          <span className="label-mono text-[7px] text-vellum/25">
            BATCH 048 / 42 DAYS / KYOTO — GRASSE
          </span>
        </div>
      </div>
    </section>
  )
}
