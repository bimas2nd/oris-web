import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { ArrowRight, ArrowUpRight, X } from 'lucide-react'
import { editions } from '../data/orrisData'
import { useBag } from '../context/BagContext'
import { gsap } from '../lib/gsap'
import SlideOver from './SlideOver'

const FILTERS = ['ALL EDITIONS', 'WOODY', 'EARTHY', 'CITRUS']

const ROW_LAYOUTS = [
  [
    { className: 'md:col-span-6', aspect: 'aspect-[4/5]', offset: '' },
    {
      className: 'md:col-start-8 md:col-span-5',
      aspect: 'aspect-[4/3]',
      offset: 'md:mt-28',
    },
  ],
  [
    {
      className: 'md:col-start-2 md:col-span-4',
      aspect: 'aspect-[3/4]',
      offset: 'md:mt-12',
    },
    {
      className: 'md:col-start-7 md:col-span-6',
      aspect: 'aspect-[16/11]',
      offset: 'md:-mt-10',
    },
  ],
  [
    { className: 'md:col-span-5', aspect: 'aspect-[4/5]', offset: 'md:mt-6' },
    {
      className: 'md:col-start-8 md:col-span-4',
      aspect: 'aspect-[3/4]',
      offset: 'md:mt-24',
    },
  ],
]

const SCENT_LAYERS = [
  {
    id: 'top',
    label: 'Top',
    index: '01',
    point: [112, 202],
    volatility: 0.92,
    longevity: 0.16,
    caption: 'The first ten minutes. Bright, volatile, gone before the room settles.',
  },
  {
    id: 'heart',
    label: 'Heart',
    index: '02',
    point: [266, 114],
    volatility: 0.56,
    longevity: 0.54,
    caption: 'The hours that follow. The material opens and finds its temperature.',
  },
  {
    id: 'base',
    label: 'Base',
    index: '03',
    point: [412, 54],
    volatility: 0.2,
    longevity: 0.94,
    caption: 'What remains on cloth. Slow resin, root, and the memory of smoke.',
  },
]

function ScentArchitecture({ edition }) {
  const [activeLayer, setActiveLayer] = useState('heart')
  const active = SCENT_LAYERS.find((layer) => layer.id === activeLayer) ?? SCENT_LAYERS[1]

  const notesFor = (id) =>
    id === 'top' ? edition.top : id === 'heart' ? edition.heart : edition.base

  return (
    <div className="mt-7 border-t border-ink/15 pt-4">
      <div className="flex items-baseline justify-between gap-4">
        <div>
          <div className="label-mono text-[8px] text-ink/40">Scent architecture</div>
          <p className="mt-1 max-w-md text-[10.5px] leading-relaxed text-ink/45">
            Volatility against longevity. Select a layer to read the material.
          </p>
        </div>
        <span className="label-mono text-[7px] text-ink/25">FIG. 01 / OB-{edition.no}</span>
      </div>

      <svg
        viewBox="0 0 500 260"
        className="mt-4 w-full overflow-visible"
        role="img"
        aria-label={`Scent architecture for ${edition.name} ${edition.italic}`}
      >
        <g fill="none" stroke="#1A1917" strokeWidth="0.5" opacity="0.25">
          <path d="M52 24v204h414" />
          <path d="M52 228h414" opacity="0" />
        </g>
        <g fill="none" stroke="#1A1917" strokeWidth="0.5" opacity="0.12">
          {[64, 104, 144, 184].map((y) => (
            <path key={y} d={`M52 ${y}h414`} strokeDasharray="2 6" />
          ))}
          {[140, 228, 316, 404].map((x) => (
            <path key={x} d={`M${x} 24v204`} strokeDasharray="2 6" />
          ))}
        </g>

        <g
          fill="#6E6A5E"
          fontFamily="'IBM Plex Mono', monospace"
          fontSize="6.5"
          letterSpacing="0.8"
        >
          <text x="52" y="16">VOLATILITY</text>
          <text x="52" y="248">1 H</text>
          <text x="160" y="248" textAnchor="middle">4 H</text>
          <text x="276" y="248" textAnchor="middle">8 H</text>
          <text x="392" y="248" textAnchor="middle">12 H+</text>
          <text x="450" y="248" textAnchor="end">LONGEVITY</text>
        </g>

        <path
          d="M82 218 C 156 208, 194 146, 266 114 S 380 70, 448 38"
          fill="none"
          stroke="#1A1917"
          strokeWidth="1.1"
          pathLength="1"
          className="scent-curve"
        />

        {active && (
          <g stroke="#C87A42" strokeWidth="0.5" strokeDasharray="2 4" opacity="0.65">
            <line x1={active.point[0]} y1={active.point[1]} x2={active.point[0]} y2="228" />
            <line x1="52" y1={active.point[1]} x2={active.point[0]} y2={active.point[1]} />
          </g>
        )}

        {SCENT_LAYERS.map((layer) => {
          const isActive = layer.id === activeLayer
          return (
            <g
              key={layer.id}
              role="button"
              tabIndex={0}
              aria-label={`Select ${layer.label} notes`}
              onClick={() => setActiveLayer(layer.id)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  setActiveLayer(layer.id)
                }
              }}
              className="cursor-pointer outline-none"
            >
              <circle
                cx={layer.point[0]}
                cy={layer.point[1]}
                r={isActive ? 7 : 4.5}
                fill={isActive ? '#C87A42' : '#F4F0E6'}
                stroke={isActive ? '#8A4A24' : '#1A1917'}
                strokeWidth="1"
                className="transition-all duration-300"
              />
              <circle
                cx={layer.point[0]}
                cy={layer.point[1]}
                r="12"
                fill="transparent"
              />
              <text
                x={layer.point[0]}
                y={layer.point[1] - 14}
                fill={isActive ? '#1A1917' : '#6E6A5E'}
                fontFamily="'IBM Plex Mono', monospace"
                fontSize="6.5"
                letterSpacing="0.7"
                textAnchor="middle"
              >
                {layer.index} / {layer.label.toUpperCase()}
              </text>
            </g>
          )
        })}
      </svg>

      <div className="mt-2 border-t border-ink/12">
        {SCENT_LAYERS.map((layer) => {
          const isActive = layer.id === activeLayer
          return (
            <button
              key={layer.id}
              type="button"
              onClick={() => setActiveLayer(layer.id)}
              aria-pressed={isActive}
              className={`w-full border-b border-ink/10 py-2.5 text-left transition-colors ${
                isActive ? 'bg-linen/55' : 'hover:bg-linen/25'
              }`}
            >
              <div className="flex items-baseline justify-between gap-3">
                <span className="label-mono text-[7.5px] text-ink/40">
                  {layer.index} / {layer.label} notes
                </span>
                <span className="font-mono text-[7px] tabular-nums text-ink/30">
                  VOL {layer.volatility.toFixed(2)} / LON {layer.longevity.toFixed(2)}
                </span>
              </div>
              <div className="mt-1 flex items-baseline justify-between gap-4">
                <span
                  className={`font-serif text-[17px] font-light leading-tight ${
                    isActive ? 'text-ink' : 'text-ink/60'
                  }`}
                >
                  {notesFor(layer.id).join(' · ')}
                </span>
                <ArrowRight
                  size={11}
                  strokeWidth={1.2}
                  className={`shrink-0 transition-transform ${
                    isActive ? 'translate-x-0.5 text-amber' : 'text-ink/25'
                  }`}
                  aria-hidden="true"
                />
              </div>
            </button>
          )
        })}
      </div>
      <p className="mt-2 text-[10px] italic leading-relaxed text-ink/45">{active.caption}</p>
    </div>
  )
}

function Dossier({ edition, onClose }) {
  const [size, setSize] = useState(50)
  const { addItem, openBag } = useBag()
  const price = edition.prices[size]

  const addToBag = () => {
    addItem({
      id: `edition-${edition.id}-${size}`,
      name: `No. ${edition.no} — ${edition.name} ${edition.italic}`,
      meta: `${size} ML / Eau de Parfum 18%`,
      price,
      image: edition.image,
      profile: edition.profile,
      notes: edition.notesLine,
    })
    onClose()
    openBag()
  }

  return (
    <div className="pb-8">
      <div className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-ink/12 bg-vellum/95 px-5 py-4 backdrop-blur-md">
        <div className="label-mono text-[8px] text-ink/45">
          Olfactory Dossier / No. {edition.no}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="flex items-center gap-2 label-mono text-[8px] text-ink/60 transition-colors hover:text-ink"
          aria-label="Close olfactory dossier"
        >
          CLOSE
          <X size={14} strokeWidth={1.3} aria-hidden="true" />
        </button>
      </div>

      <div className="relative aspect-[16/9] overflow-hidden bg-linen">
        <img
          src={edition.image}
          alt={edition.imageAlt}
          className="h-full w-full object-cover image-tone"
          style={{ objectPosition: edition.objectPosition }}
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-moss/70 via-moss/10 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[32%] bg-gradient-to-b from-moss/50 via-moss/15 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-5 p-5 md:p-6">
          <div>
            <div className="label-mono text-[8px] text-vellum/60">EDITION {edition.no} / {edition.family}</div>
            <div className="mt-1 font-serif text-[clamp(1.8rem,4vw,3rem)] font-light leading-[0.92] tracking-[-0.02em] text-vellum">
              {edition.name} <em className="italic">{edition.italic}</em>
            </div>
          </div>
          <div className="label-mono hidden text-right text-[7px] leading-[1.8] text-vellum/55 sm:block">
            {edition.batch}
            <br />
            {edition.coordinates}
          </div>
        </div>
      </div>

      <div className="px-5 pt-6 md:px-7">
        <div className="flex items-start justify-between gap-5 border-b border-ink/12 pb-4">
          <div>
            <div className="label-mono text-[8px] text-ink/35">{edition.origin}</div>
            <h3
              id="dossier-title"
              className="mt-2 font-serif text-[clamp(2rem,4.6vw,3.4rem)] font-light leading-[0.9] tracking-[-0.025em] text-ink"
            >
              No. {edition.no} — {edition.name} <em className="italic">{edition.italic}</em>
            </h3>
            <p className="mt-3 max-w-xl text-[12.5px] leading-[1.7] text-ink/60">{edition.tagline}</p>
          </div>
          <div className="shrink-0 text-right">
            <div className="label-mono text-[7px] text-ink/30">50 ML</div>
            <div className="mt-1 font-mono text-[14px] text-ink">${edition.prices[50]}</div>
          </div>
        </div>

        <p className="mt-5 max-w-xl font-serif text-[20px] font-light italic leading-[1.35] text-ink/75">
          {edition.profile}
        </p>

        <div className="mt-5 space-y-3">
          {edition.essay.map((paragraph) => (
            <p key={paragraph.slice(0, 24)} className="text-[12.5px] leading-[1.8] text-ink/65">
              {paragraph}
            </p>
          ))}
        </div>

        <div className="mt-6 grid grid-cols-2 gap-x-6 gap-y-3 border-y border-ink/12 py-3">
          {[
            ['TAXONOMY', edition.taxonomy],
            ['ORIGIN', edition.origin],
            ['BATCH', edition.batch],
            ['COORDINATES', edition.coordinates],
          ].map(([label, value]) => (
            <div key={label}>
              <div className="label-mono text-[6.5px] text-ink/30">{label}</div>
              <div className="mt-1 font-mono text-[8px] leading-relaxed text-ink/60">{value}</div>
            </div>
          ))}
        </div>

        <ScentArchitecture edition={edition} />

        <div className="mt-6 border-t border-ink/15 pt-4">
          <div className="label-mono text-[8px] text-ink/40">Longevity / intensity</div>
          <div className="mt-3 space-y-2.5">
            {[
              ['INTENSITY', edition.intensity, 5, `${edition.intensity.toFixed(1)} / 5`],
              ['LONGEVITY', edition.longevity, 14, `${edition.longevity} H`],
              ['SILLAGE', edition.sillage, 5, `${edition.sillage.toFixed(1)} / 5`],
            ].map(([label, value, max, display]) => (
              <div key={label}>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="label-mono text-[7px] text-ink/35">{label}</span>
                  <span className="font-mono text-[8px] text-ink/55">{display}</span>
                </div>
                <div className="mt-1 h-px w-full bg-ink/12">
                  <div
                    className="h-full bg-ink/70 transition-[width] duration-500"
                    style={{ width: `${Math.min(100, (value / max) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-7">
          <div className="flex items-baseline justify-between">
            <div className="label-mono text-[8px] text-ink/40">Select volume</div>
            <span className="label-mono text-[7px] text-ink/25">EAU DE PARFUM / 18%</span>
          </div>
          <div className="mt-2 grid grid-cols-2 border border-ink/15">
            {[50, 100].map((option, index) => {
              const selected = option === size
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => setSize(option)}
                  aria-pressed={selected}
                  className={`flex items-center justify-between px-3 py-3 text-left transition-colors ${
                    index === 0 ? 'border-r border-ink/15' : ''
                  } ${selected ? 'bg-ink text-vellum' : 'text-ink hover:bg-linen/50'}`}
                >
                  <span className="font-serif text-[19px] font-light leading-none">
                    {option} ML
                  </span>
                  <span className={`font-mono text-[9px] ${selected ? 'text-vellum/65' : 'text-ink/45'}`}>
                    ${edition.prices[option]}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={addToBag}
          className="add-button group mt-3 flex w-full items-center justify-between gap-4 border border-ink bg-ink px-4 py-3.5 text-left text-vellum transition-colors hover:bg-moss"
        >
          <span className="label-mono text-[9px]">Add {size}ml to apothecary bag</span>
          <span className="flex items-center gap-4 font-mono text-[11px]">
            ${price}
            <ArrowRight
              size={14}
              strokeWidth={1.2}
              className="transition-transform duration-300 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </span>
        </button>

        <div className="mt-2 flex flex-wrap justify-between gap-2">
          <span className="label-mono text-[6.5px] text-ink/30">
            Refillable / hand-labelled in Kyoto or Grasse
          </span>
          <span className="label-mono text-[6.5px] text-ink/30">
            Ships in 3–5 working days
          </span>
        </div>
      </div>
    </div>
  )
}

function EditionCard({ edition, slot, onOpen }) {
  return (
    <button
      type="button"
      onClick={() => onOpen(edition)}
      className={`edition-card group block text-left ${slot.className} ${slot.offset}`}
      aria-label={`View olfactory dossier for ${edition.name} ${edition.italic}`}
    >
      <div className={`edition-frame relative overflow-hidden bg-linen ${slot.aspect}`}>
        <img
          src={edition.image}
          alt={edition.imageAlt}
          className="edition-image h-full w-full object-cover transition-transform duration-[1400ms] ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:scale-[1.035]"
          style={{ objectPosition: edition.objectPosition }}
          loading="lazy"
          decoding="async"
          draggable={false}
        />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[30%] bg-gradient-to-b from-moss/55 via-moss/15 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-moss/60 via-transparent to-transparent opacity-0 transition-opacity duration-700 group-hover:opacity-100" />
        <div className="absolute inset-0 border border-ink/10" aria-hidden="true" />

        <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-3.5">
          <span className="label-mono text-[8px] text-vellum drop-shadow-[0_1px_2px_rgba(18,33,27,0.5)]">
            NO. {edition.no}
          </span>
          <span className="label-mono text-[7px] text-vellum/80 drop-shadow-[0_1px_2px_rgba(18,33,27,0.5)]">
            {edition.family}
          </span>
        </div>

        <div className="absolute inset-x-0 bottom-0 translate-y-4 opacity-0 transition-all duration-700 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:translate-y-0 group-hover:opacity-100">
          <div className="bg-gradient-to-t from-moss/90 via-moss/55 to-transparent p-4 pt-16">
            <div className="label-mono text-[7px] text-vellum/50">TOP / HEART / BASE</div>
            <div className="mt-1 font-mono text-[8px] uppercase tracking-[0.08em] text-vellum/90">
              {edition.notesLine}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-start justify-between gap-5 border-b border-ink/12 pb-4">
        <div>
          <h3 className="font-serif text-[clamp(1.8rem,2.8vw,3rem)] font-light leading-[0.94] tracking-[-0.025em] text-ink">
            No. {edition.no} — {edition.name}{' '}
            <em className="italic">{edition.italic}</em>
          </h3>
          <p className="mt-2 max-w-md text-[12px] leading-[1.65] text-ink/55">
            {edition.tagline}
          </p>
          <div className="label-mono mt-2 text-[7px] text-ink/35 md:hidden">
            {edition.notesLine}
          </div>
        </div>
        <div className="shrink-0 text-right">
          <div className="label-mono text-[7px] leading-[1.8] text-ink/30">
            {edition.batch}
            <br />
            ${edition.prices[50]} / 50 ML
          </div>
          <div className="mt-3 flex items-center justify-end gap-1.5 label-mono text-[8px] text-ink/50 transition-colors group-hover:text-ink">
            VIEW DOSSIER
            <ArrowUpRight
              size={12}
              strokeWidth={1.3}
              className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>
    </button>
  )
}

export default function EditionsSpread() {
  const [filter, setFilter] = useState('ALL EDITIONS')
  const [activeEdition, setActiveEdition] = useState(null)
  const sectionRef = useRef(null)
  const galleryRef = useRef(null)
  const firstFilterRun = useRef(true)

  const filtered = useMemo(
    () =>
      filter === 'ALL EDITIONS'
        ? editions
        : editions.filter((edition) => edition.family === filter),
    [filter],
  )

  const rows = useMemo(() => {
    const paired = []
    for (let index = 0; index < filtered.length; index += 2) {
      paired.push(filtered.slice(index, index + 2))
    }
    return paired
  }, [filtered])

  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.editions-title-line > span',
        { yPercent: 112 },
        {
          yPercent: 0,
          duration: 1.15,
          stagger: 0.1,
          ease: 'power4.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 74%',
            once: true,
          },
        },
      )

      gsap.utils.toArray('.edition-frame').forEach((frame, index) => {
        gsap.fromTo(
          frame,
          { clipPath: 'inset(0% 0% 100% 0%)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 1.35,
            delay: (index % 2) * 0.08,
            ease: 'power3.inOut',
            scrollTrigger: {
              trigger: frame,
              start: 'top 88%',
              once: true,
            },
          },
        )
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  useEffect(() => {
    if (firstFilterRun.current) {
      firstFilterRun.current = false
      return
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const gallery = galleryRef.current
    if (!gallery) return
    const cards = gallery.querySelectorAll('.edition-card')
    if (cards.length === 0) return
    gsap.fromTo(
      cards,
      { opacity: 0, y: 24 },
      {
        opacity: 1,
        y: 0,
        duration: 0.85,
        stagger: 0.08,
        ease: 'power3.out',
        overwrite: true,
      },
    )
  }, [filter])

  return (
    <section
      id="editions"
      ref={sectionRef}
      className="relative border-t border-ink/12 bg-linen py-20 md:py-28"
    >
      <div className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-px bg-ink/[0.035] lg:block" />

      <div className="px-4 md:px-10 xl:px-14">
        <div className="grid grid-cols-12 items-end gap-x-4 gap-y-7">
          <div className="col-span-12 md:col-span-7">
            <div className="flex items-center gap-3">
              <span className="label-mono text-[8px] text-ink/40">03 / Editions</span>
              <span className="h-px w-10 bg-ink/20" />
              <span className="label-mono text-[8px] text-ink/30">01 — 06</span>
            </div>

            <h2 className="mt-5 text-[clamp(2.8rem,6vw,6.8rem)] font-light leading-[0.89] tracking-[-0.03em] text-ink">
              <span className="editions-title-line block overflow-hidden pb-[0.04em]">
                <span className="block">Six botanical</span>
              </span>
              <span className="editions-title-line block overflow-hidden pb-[0.06em]">
                <span className="block">
                  <em className="italic">weathers</em>.
                </span>
              </span>
            </h2>
          </div>

          <div className="col-span-12 md:col-span-4 md:col-start-9">
            <p className="max-w-sm text-[12.5px] leading-[1.75] text-ink/60">
              Each edition is a single-season study: wild material, one alembic, forty-two
              days of cold maceration. The gallery is arranged as the archive is arranged —
              by weight, not by grid.
            </p>
            <div className="mt-4 flex items-center justify-between border-t border-ink/15 pt-2">
              <span className="label-mono text-[7px] text-ink/35">ARCHIVE / 2026</span>
              <span className="label-mono text-[7px] text-ink/35">{filtered.length} OF 06</span>
            </div>
          </div>
        </div>

        <div className="mt-9 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-y border-ink/15 py-3">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {FILTERS.map((option) => {
              const active = filter === option
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => setFilter(option)}
                  aria-pressed={active}
                  className={`label-mono relative py-0.5 transition-colors ${
                    active ? 'text-ink' : 'text-ink/35 hover:text-ink/70'
                  }`}
                >
                  {option}
                  <span
                    className={`absolute inset-x-0 -bottom-0.5 h-px origin-left bg-ink transition-transform duration-500 ${
                      active ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </button>
              )
            })}
          </div>
          <span className="label-mono hidden text-[7px] text-ink/30 sm:block">
            HOVER TO READ THE NOTE LINE / CLICK FOR THE DOSSIER
          </span>
        </div>

        <div ref={galleryRef} className="mt-14 space-y-16 md:mt-24 md:space-y-28">
          {rows.map((row, rowIndex) => {
            const layouts = ROW_LAYOUTS[rowIndex % ROW_LAYOUTS.length]
            return (
              <div
                key={`row-${rowIndex}`}
                className={`grid grid-cols-1 gap-y-12 md:grid-cols-12 md:gap-x-6 ${
                  rowIndex === 1 ? 'md:mt-16' : rowIndex === 2 ? 'md:mt-12' : ''
                }`}
              >
                {row.map((edition, itemIndex) => (
                  <EditionCard
                    key={edition.id}
                    edition={edition}
                    slot={layouts[itemIndex]}
                    onOpen={setActiveEdition}
                  />
                ))}
              </div>
            )
          })}
        </div>

        <div className="mt-16 flex flex-wrap items-center justify-between gap-3 border-t border-ink/12 pt-3 md:mt-20">
          <span className="label-mono text-[7px] text-ink/30">
            EVERY EDITION IS REFILLABLE / BATCH NOTES HELD FOR FIVE YEARS
          </span>
          <span className="label-mono text-[7px] text-ink/30">
            KYOTO 35.0116° N — GRASSE 43.6591° N
          </span>
        </div>
      </div>

      <SlideOver
        open={Boolean(activeEdition)}
        onClose={() => setActiveEdition(null)}
        labelledBy="dossier-title"
        widthClass="w-full max-w-[680px]"
        zIndex={140}
      >
        {activeEdition && (
          <Dossier
            key={activeEdition.id}
            edition={activeEdition}
            onClose={() => setActiveEdition(null)}
          />
        )}
      </SlideOver>
    </section>
  )
}
