import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowRight, ArrowUp, ArrowUpRight, Check, X } from 'lucide-react'
import { house, ateliers, navLinks } from '../data/orrisData'
import { gsap } from '../lib/gsap'
import { scrollToId } from '../lib/smoothScroll'
import SlideOver from './SlideOver'

const DIRECTIONS = ['WOODY', 'CITRUS', 'EARTHY', 'FLORAL']

const fieldClass =
  'mt-1.5 w-full border-b border-ink/25 bg-transparent pb-2 font-serif text-[19px] font-light text-ink placeholder:text-ink/25 focus:border-ink focus:outline-none'

function formatClock(timezone, date, withSeconds = true) {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: timezone,
      hour: '2-digit',
      minute: '2-digit',
      ...(withSeconds ? { second: '2-digit' } : {}),
      hourCycle: 'h23',
    }).format(date)
  } catch {
    return withSeconds ? '--:--:--' : '--:--'
  }
}

function isOpenNow(atelier, date) {
  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: atelier.timezone,
      weekday: 'short',
      hour: '2-digit',
      hourCycle: 'h23',
    }).formatToParts(date)
    const weekday = parts.find((part) => part.type === 'weekday')?.value ?? ''
    const hour = Number(parts.find((part) => part.type === 'hour')?.value ?? -1)
    return (
      !atelier.closedDays.includes(weekday) &&
      hour >= atelier.openHour &&
      hour < atelier.closeHour
    )
  } catch {
    return false
  }
}

function CommissionForm({ initialAtelier, onClose }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    atelier: initialAtelier,
    direction: 'WOODY',
    volume: '50 ML',
    notes: '',
  })
  const [error, setError] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [reference, setReference] = useState('')

  const update = (key) => (event) => {
    setForm((previous) => ({ ...previous, [key]: event.target.value }))
  }

  const selectedAtelier =
    ateliers.find((atelier) => atelier.slug === form.atelier) ?? ateliers[0]

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!form.name.trim() || !form.email.trim()) {
      setError('Add your name and email so the perfumer can reply.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError('Enter a valid email address.')
      return
    }
    if (!form.notes.trim()) {
      setError('Tell us a little about the scent you are looking for.')
      return
    }
    setError('')
    setReference(`BSP-048-${Math.floor(1000 + Math.random() * 9000)}`)
    setSubmitted(true)
  }

  return (
    <div>
      <div className="h-[3px] w-full bg-amber" aria-hidden="true" />
      <div className="flex items-start justify-between gap-4 border-b border-ink/12 px-5 py-4 md:px-7">
        <div>
          <div className="label-mono text-[8px] text-ink/40">
            Bespoke / Commission
          </div>
          <h3
            id="commission-title"
            className="mt-1 font-serif text-[clamp(2rem,4vw,3.2rem)] font-light leading-[0.9] tracking-[-0.03em] text-ink"
          >
            A formula of <em className="italic">your own</em>.
          </h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="mt-1 flex items-center gap-2 label-mono text-[8px] text-ink/55 transition-colors hover:text-ink"
          aria-label="Close commission form"
        >
          CLOSE
          <X size={15} strokeWidth={1.2} aria-hidden="true" />
        </button>
      </div>

      {submitted ? (
        <div className="px-5 py-8 md:px-7 md:py-10">
          <div className="flex h-12 w-12 items-center justify-center border border-ink bg-ink text-vellum">
            <Check size={24} strokeWidth={1.6} aria-hidden="true" />
          </div>
          <h4 className="mt-5 font-serif text-[clamp(2.2rem,4vw,3.4rem)] font-light leading-[0.92] tracking-[-0.03em] text-ink">
            Commission <em className="italic">received</em>.
          </h4>
          <p className="mt-3 max-w-lg text-[12.5px] leading-[1.8] text-ink/60">
            A perfumer will write within five working days to arrange the first
            consultation at {selectedAtelier.city}. Nothing is charged until the formula
            study begins.
          </p>

          <div className="mt-6 border border-ink/15 bg-linen/40 p-4">
            <div className="flex items-center justify-between border-b border-ink/12 pb-2">
              <span className="label-mono text-[7px] text-ink/35">Reference</span>
              <span className="label-mono text-[8px] text-amber">{reference}</span>
            </div>
            <dl className="mt-2 space-y-2 font-mono text-[8.5px] text-ink/65">
              <div className="flex justify-between gap-3">
                <dt className="text-ink/35">ATELIER</dt>
                <dd>{selectedAtelier.name}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink/35">DIRECTION</dt>
                <dd>{form.direction}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink/35">VOLUME</dt>
                <dd>{form.volume} / FROM €480</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink/35">REPLY TO</dt>
                <dd>{form.email}</dd>
              </div>
            </dl>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-ink/12 pt-3">
            <span className="label-mono text-[6.5px] text-ink/30">
              6–10 WEEKS / FORMULA STUDY INCLUDED
            </span>
            <span className="label-mono text-[6.5px] text-ink/30">
              BATCH 048 / REV 4.8
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="mt-5 flex w-full items-center justify-between gap-4 border border-ink bg-ink px-4 py-3 text-vellum transition-colors hover:bg-moss"
          >
            <span className="label-mono text-[9px]">Return to ateliers</span>
            <ArrowUpRight size={14} strokeWidth={1.2} aria-hidden="true" />
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate>
          <div className="grid grid-cols-1 md:grid-cols-12">
            <div className="space-y-5 px-5 py-6 md:col-span-7 md:px-7">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="commission-name"
                    className="label-mono text-[7px] text-ink/35"
                  >
                    Full name
                  </label>
                  <input
                    id="commission-name"
                    className={fieldClass}
                    value={form.name}
                    onChange={update('name')}
                    placeholder="Ingrid Lindqvist"
                    autoComplete="name"
                  />
                </div>
                <div>
                  <label
                    htmlFor="commission-email"
                    className="label-mono text-[7px] text-ink/35"
                  >
                    Email
                  </label>
                  <input
                    id="commission-email"
                    type="email"
                    className={fieldClass}
                    value={form.email}
                    onChange={update('email')}
                    placeholder="you@studio.com"
                    autoComplete="email"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="commission-atelier"
                    className="label-mono text-[7px] text-ink/35"
                  >
                    Preferred atelier
                  </label>
                  <select
                    id="commission-atelier"
                    className={fieldClass}
                    value={form.atelier}
                    onChange={update('atelier')}
                  >
                    {ateliers.map((atelier) => (
                      <option key={atelier.slug} value={atelier.slug}>
                        {atelier.city} — {atelier.district}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="commission-volume"
                    className="label-mono text-[7px] text-ink/35"
                  >
                    Volume
                  </label>
                  <select
                    id="commission-volume"
                    className={fieldClass}
                    value={form.volume}
                    onChange={update('volume')}
                  >
                    <option value="50 ML">50 ML</option>
                    <option value="100 ML">100 ML</option>
                  </select>
                </div>
              </div>

              <div>
                <div className="label-mono text-[7px] text-ink/35">Olfactory direction</div>
                <div className="mt-2 grid grid-cols-2 gap-px border border-ink/15 bg-ink/15 sm:grid-cols-4">
                  {DIRECTIONS.map((direction) => {
                    const selected = form.direction === direction
                    return (
                      <button
                        key={direction}
                        type="button"
                        onClick={() =>
                          setForm((previous) => ({ ...previous, direction }))
                        }
                        aria-pressed={selected}
                        className={`px-2 py-3 font-mono text-[8px] uppercase tracking-[0.12em] transition-colors ${
                          selected
                            ? 'bg-ink text-vellum'
                            : 'bg-vellum text-ink/55 hover:bg-linen/60'
                        }`}
                      >
                        {direction}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="commission-notes"
                  className="label-mono text-[7px] text-ink/35"
                >
                  The scent you are looking for
                </label>
                <textarea
                  id="commission-notes"
                  className={`${fieldClass} min-h-[88px] resize-none`}
                  value={form.notes}
                  onChange={update('notes')}
                  placeholder="A room, a memory, a material. A few lines are enough."
                />
              </div>

              {error && (
                <p
                  role="alert"
                  className="border border-amber/40 bg-amber/[0.06] px-3 py-2 font-mono text-[8px] uppercase leading-relaxed tracking-[0.08em] text-amber"
                >
                  {error}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-ink/12 pt-3">
                <span className="label-mono text-[6.5px] text-ink/30">
                  FROM €480 / 6–10 WEEKS
                </span>
                <span className="label-mono text-[6.5px] text-ink/30">
                  NO DEPOSIT UNTIL THE STUDY
                </span>
              </div>

              <button
                type="submit"
                className="group flex w-full items-center justify-between gap-4 border border-ink bg-ink px-4 py-3.5 text-vellum transition-colors hover:bg-moss"
              >
                <span className="label-mono text-[9px]">Send commission request</span>
                <span className="flex items-center gap-4 font-mono text-[10px]">
                  INQUIRE
                  <ArrowRight
                    size={14}
                    strokeWidth={1.2}
                    className="transition-transform duration-300 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </span>
              </button>
            </div>

            <div className="border-t border-ink/15 bg-linen/35 px-5 py-6 md:col-span-5 md:border-l md:border-t-0 md:px-6">
              <div className="label-mono text-[7px] text-ink/35">The commission</div>
              <div className="mt-2">
                {[
                  ['01', 'Consultation', 'A conversation, a set of references, and a material brief at the atelier.'],
                  ['02', 'Formula study', 'Two directions are composed and macerated in small samples.'],
                  ['03', '42-day maceration', 'The chosen direction rests in dark glass at cellar temperature.'],
                  ['04', 'Bottling', 'Compounded to order and hand-labelled with your formula and batch.'],
                ].map(([index, title, body]) => (
                  <div
                    key={index}
                    className="border-t border-ink/12 py-3 last:border-b last:border-ink/12"
                  >
                    <div className="flex items-baseline gap-2.5">
                      <span className="label-mono text-[7px] text-amber">{index}</span>
                      <span className="font-serif text-[18px] font-light leading-none text-ink">
                        {title}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[10px] leading-relaxed text-ink/45">{body}</p>
                  </div>
                ))}
              </div>

              <div className="mt-5 border border-ink/15 p-3">
                <div className="label-mono text-[6.5px] text-ink/35">Includes</div>
                <ul className="mt-2 space-y-1.5">
                  {[
                    'One 50ml bottle of the final formula',
                    'Formula card and batch record',
                    'One follow-up adjustment within 90 days',
                    'Refills at cost, for life',
                  ].map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 font-mono text-[7.5px] uppercase leading-relaxed tracking-[0.06em] text-ink/55"
                    >
                      <span className="mt-[4px] h-1 w-1 shrink-0 bg-amber" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </form>
      )}
    </div>
  )
}

function DispatchForm() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  const submit = (event) => {
    event.preventDefault()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Enter a valid email address.')
      return
    }
    setError('')
    setDone(true)
  }

  if (done) {
    return (
      <div className="flex items-start gap-3 py-3" aria-live="polite">
        <Check size={16} strokeWidth={1.4} className="mt-0.5 shrink-0 text-amber" aria-hidden="true" />
        <div>
          <div className="font-serif text-[19px] font-light italic text-vellum/85">
            The dispatch is open.
          </div>
          <p className="mt-1 label-mono text-[7px] leading-relaxed text-vellum/35">
            Four letters a year. Harvest notes, failures, and what changed.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div>
      <form onSubmit={submit} noValidate className="flex items-end gap-4 border-b border-vellum/30 pb-2">
        <input
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="Your email address"
          aria-label="Email address for the Orris dispatch"
          className="min-w-0 flex-1 bg-transparent py-2 font-serif text-[20px] font-light italic text-vellum placeholder:text-vellum/25 focus:outline-none"
        />
        <button
          type="submit"
          className="label-mono shrink-0 pb-2 text-[8px] text-vellum/65 transition-colors hover:text-amber"
        >
          SUBSCRIBE
        </button>
      </form>
      {error && (
        <p role="alert" className="mt-1.5 font-mono text-[7px] uppercase tracking-[0.08em] text-amber">
          {error}
        </p>
      )}
    </div>
  )
}

export default function AtelierFooter() {
  const [now, setNow] = useState(() => new Date())
  const [activeSlug, setActiveSlug] = useState(ateliers[0].slug)
  const [commissionOpen, setCommissionOpen] = useState(false)
  const sectionRef = useRef(null)
  const detailImageRef = useRef(null)

  const active = ateliers.find((atelier) => atelier.slug === activeSlug) ?? ateliers[0]
  const openNow = isOpenNow(active, now)

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.atelier-title-line > span',
        { yPercent: 112 },
        {
          yPercent: 0,
          duration: 1.1,
          stagger: 0.1,
          ease: 'power4.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 72%',
            once: true,
          },
        },
      )

      gsap.fromTo(
        '.atelier-city-line > span',
        { yPercent: 112 },
        {
          yPercent: 0,
          duration: 0.9,
          stagger: 0.07,
          ease: 'power4.out',
          scrollTrigger: {
            trigger: '.atelier-directory',
            start: 'top 82%',
            once: true,
          },
        },
      )

      gsap.fromTo(
        '.atelier-detail-media',
        { clipPath: 'inset(0% 0% 100% 0%)' },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 1.3,
          ease: 'power3.inOut',
          scrollTrigger: {
            trigger: '.atelier-detail',
            start: 'top 84%',
            once: true,
          },
        },
      )
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (!detailImageRef.current) return
    gsap.fromTo(
      detailImageRef.current,
      { opacity: 0, scale: 1.035 },
      { opacity: 1, scale: 1, duration: 0.9, ease: 'power3.out', overwrite: true },
    )
  }, [activeSlug])

  return (
    <>
      <section
        id="ateliers"
        ref={sectionRef}
        className="relative border-t border-ink/12 bg-vellum py-20 md:py-28"
      >
        <div className="px-4 md:px-10 xl:px-14">
          <div className="grid grid-cols-12 items-end gap-x-4 gap-y-7">
            <div className="col-span-12 md:col-span-7">
              <div className="flex items-center gap-3">
                <span className="label-mono text-[8px] text-ink/40">05 / Ateliers</span>
                <span className="h-px w-10 bg-ink/20" />
                <span className="label-mono text-[8px] text-ink/30">04 CITIES</span>
              </div>
              <h2 className="mt-5 text-[clamp(2.8rem,6vw,6.8rem)] font-light leading-[0.89] tracking-[-0.03em] text-ink">
                <span className="atelier-title-line block overflow-hidden pb-[0.04em]">
                  <span className="block">Four rooms.</span>
                </span>
                <span className="atelier-title-line block overflow-hidden pb-[0.06em]">
                  <span className="block">
                    One <em className="italic">house</em>.
                  </span>
                </span>
              </h2>
            </div>

            <div className="col-span-12 md:col-span-4 md:col-start-9">
              <p className="max-w-sm text-[12.5px] leading-[1.75] text-ink/60">
                The doors are open for consultation, refills, and the simple act of
                smelling before deciding. No appointment is needed to stand at the counter;
                the rooms behind it are by request.
              </p>
              <div className="mt-4 grid grid-cols-2 border-t border-ink/15">
                <div className="border-r border-ink/15 pr-3 pt-2">
                  <div className="label-mono text-[6.5px] text-ink/30">ROOMS</div>
                  <div className="mt-1 font-serif text-[20px] font-light leading-none text-ink">04</div>
                </div>
                <div className="pl-3 pt-2">
                  <div className="label-mono text-[6.5px] text-ink/30">LOCAL TIME</div>
                  <div className="mt-1 font-serif text-[20px] font-light leading-none text-ink">Live</div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-12 grid grid-cols-12 gap-8 lg:gap-10">
            <div className="col-span-12 lg:col-span-7">
              <div className="flex items-center justify-between border-b border-ink/15 pb-2">
                <span className="label-mono text-[7px] text-ink/35">Directory / 04</span>
                <span className="label-mono text-[7px] text-ink/25">LOCAL TIME</span>
              </div>

              <div className="atelier-directory border-t border-ink/12">
                {ateliers.map((atelier, index) => {
                  const selected = atelier.slug === activeSlug
                  const open = isOpenNow(atelier, now)
                  return (
                    <button
                      key={atelier.slug}
                      type="button"
                      onClick={() => setActiveSlug(atelier.slug)}
                      aria-pressed={selected}
                      className={`group relative flex w-full items-center gap-4 border-b border-ink/12 py-5 text-left transition-colors ${
                        selected ? 'bg-linen/55' : 'hover:bg-linen/25'
                      }`}
                    >
                      <span
                        className={`absolute left-0 top-0 h-full w-[2px] transition-colors ${
                          selected ? 'bg-amber' : 'bg-transparent'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="w-8 shrink-0 pl-3 label-mono text-[7px] text-ink/30">
                        0{index + 1}
                      </span>

                      <span className="min-w-0 flex-1">
                        <span className="label-mono text-[7px] text-ink/35">
                          {atelier.city} / {atelier.district}
                        </span>
                        <span className="mt-1 block overflow-hidden">
                          <span
                            className={`atelier-city-line block font-serif text-[clamp(1.8rem,3.6vw,3.4rem)] font-light leading-[0.9] tracking-[-0.02em] transition-colors ${
                              selected ? 'text-ink' : 'text-ink/70 group-hover:text-ink'
                            }`}
                          >
                            {atelier.city}
                          </span>
                        </span>
                      </span>

                      <span className="hidden shrink-0 xl:block">
                        <span className="label-mono text-[6.5px] leading-[1.7] text-ink/30">
                          {atelier.label}
                        </span>
                      </span>

                      <span className="shrink-0 pl-3 text-right">
                        <span className="block font-mono text-[11px] tabular-nums tracking-[0.02em] text-ink/70">
                          {formatClock(atelier.timezone, now)}
                        </span>
                        <span className="mt-1 flex items-center justify-end gap-1.5 label-mono text-[6px] text-ink/35">
                          <span
                            className={`h-1 w-1 rounded-full ${open ? 'bg-[#6F8C5D]' : 'bg-amber'}`}
                          />
                          {open ? 'OPEN' : 'CLOSED'}
                        </span>
                      </span>

                      <ArrowUpRight
                        size={14}
                        strokeWidth={1.1}
                        className={`shrink-0 transition-all ${
                          selected
                            ? 'translate-x-0 text-amber'
                            : '-translate-x-1 text-ink/25 group-hover:translate-x-0 group-hover:text-ink/50'
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  )
                })}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                <span className="label-mono text-[7px] text-ink/30">
                  REFILLS / CONSULTATIONS / ARCHIVE
                </span>
                <span className="label-mono text-[7px] text-ink/30">
                  BY APPOINTMENT BEHIND THE COUNTER
                </span>
              </div>

              <div className="mt-10 grid grid-cols-12 gap-x-4 gap-y-5 border-t border-ink/15 pt-5">
                <div className="col-span-12 sm:col-span-7">
                  <div className="label-mono text-[6.5px] text-ink/30">HOUSE NOTE / 048</div>
                  <p className="mt-2 max-w-md font-serif text-[22px] font-light italic leading-[1.25] text-ink/65">
                    A room is a material too. It should smell of the work, not the
                    marketing.
                  </p>
                </div>
                <div className="col-span-12 sm:col-span-4 sm:col-start-9">
                  <p className="text-[10.5px] leading-[1.8] text-ink/45">
                    Each atelier keeps its own material shelf and a small archive of failed
                    formulas. Visits are unhurried by design. The bench is always visible,
                    and the person behind it will tell you what did not work.
                  </p>
                  <div className="mt-3 flex items-center gap-2 label-mono text-[6.5px] text-ink/30">
                    <span className="h-1 w-1 rounded-full bg-[#6F8C5D]" />
                    FOUR ROOMS / ONE HOUSE
                  </div>
                </div>
              </div>
            </div>

            <aside className="col-span-12 lg:col-span-4 lg:col-start-9">
              <div className="lg:sticky lg:top-[100px]">
                <div className="atelier-detail">
                  <div className="relative aspect-[4/5] overflow-hidden bg-linen atelier-detail-media">
                    <img
                      key={active.slug}
                      ref={detailImageRef}
                      src={active.image}
                      alt={`Interior of the ${active.name} atelier`}
                      className="image-tone h-full w-full object-cover"
                      loading="lazy"
                      decoding="async"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-moss/80 via-moss/5 to-transparent" />
                    <div className="pointer-events-none absolute inset-x-0 top-0 h-[30%] bg-gradient-to-b from-moss/55 via-moss/10 to-transparent" />
                    <div className="absolute inset-0 border border-ink/10" />
                    <div className="absolute left-3 top-3 label-mono text-[7px] text-vellum/75">
                      {active.city} / {active.district}
                    </div>
                    <div className="absolute inset-x-0 bottom-0 p-4">
                      <div className="label-mono text-[7px] text-vellum/55">
                        {active.coordinates}
                      </div>
                      <div className="mt-1 flex items-end justify-between gap-3">
                        <div className="font-serif text-[28px] font-light leading-none tracking-[-0.02em] text-vellum">
                          {active.name}
                        </div>
                        <div
                          className={`flex items-center gap-1.5 pb-1 label-mono text-[6.5px] ${
                            openNow ? 'text-vellum/70' : 'text-amber/90'
                          }`}
                        >
                          <span
                            className={`h-1 w-1 rounded-full ${
                              openNow ? 'bg-[#8FB08A]' : 'bg-amber'
                            }`}
                          />
                          {openNow ? 'OPEN NOW' : 'CLOSED NOW'}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 border-t border-ink/15">
                    {[
                      ['ADDRESS', active.address],
                      ['HOURS', active.hours],
                      ['DIRECTOR', active.director],
                      ['SINCE', String(active.since)],
                    ].map(([label, value]) => (
                      <div
                        key={label}
                        className="flex justify-between gap-4 border-b border-ink/10 py-2"
                      >
                        <span className="label-mono shrink-0 text-[6.5px] text-ink/30">
                          {label}
                        </span>
                        <span className="text-right font-mono text-[8px] leading-relaxed text-ink/60">
                          {value}
                        </span>
                      </div>
                    ))}
                    <div className="flex justify-between gap-4 border-b border-ink/10 py-2">
                      <span className="label-mono shrink-0 text-[6.5px] text-ink/30">CONTACT</span>
                      <span className="text-right font-mono text-[8px] leading-relaxed text-ink/60">
                        <a
                          href={`mailto:${active.email}`}
                          className="underline decoration-ink/20 underline-offset-2 hover:text-ink"
                        >
                          {active.email}
                        </a>
                        <br />
                        <a
                          href={`tel:${active.phone.replace(/\s/g, '')}`}
                          className="underline decoration-ink/20 underline-offset-2 hover:text-ink"
                        >
                          {active.phone}
                        </a>
                      </span>
                    </div>
                  </div>

                  <p className="mt-4 font-serif text-[16px] font-light italic leading-[1.4] text-ink/55">
                    {active.note}
                  </p>

                  <button
                    type="button"
                    onClick={() => setCommissionOpen(true)}
                    className="group mt-5 flex w-full items-center justify-between gap-4 border border-ink px-4 py-3 text-ink transition-colors hover:bg-ink hover:text-vellum"
                  >
                    <span className="label-mono text-[8px]">Commission bespoke formula</span>
                    <ArrowUpRight
                      size={14}
                      strokeWidth={1.2}
                      className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <footer className="relative overflow-hidden border-t border-vellum/10 bg-moss text-vellum">
        <div
          className="pointer-events-none absolute inset-0 opacity-50"
          style={{
            background:
              'radial-gradient(ellipse at 80% 0%, rgba(200,122,66,0.10), transparent 50%)',
          }}
          aria-hidden="true"
        />
        <div className="relative px-4 md:px-10 xl:px-14">
          <div className="grid grid-cols-12 gap-x-4 gap-y-10 py-14 md:py-20">
            <div className="col-span-12 md:col-span-7">
              <div className="label-mono flex items-center gap-2 text-[7px] text-vellum/35">
                <span className="h-1 w-1 bg-amber" />
                {house.descriptor}
              </div>
              <div className="mt-5 font-serif text-[clamp(3.2rem,10vw,10rem)] font-light leading-[0.8] tracking-[-0.04em] text-vellum">
                ORRIS
                <br />
                <em className="italic">BOTANICA</em>
              </div>
              <p className="mt-6 max-w-sm text-[11px] leading-[1.8] text-vellum/45">
                Independent botanical perfumery between Kyoto and Grasse. Slow
                distillation, small batches, and a formula archive kept for five years.
              </p>
              <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 label-mono text-[8px] text-vellum/40">
                <span>{house.batch}</span>
                <span>{house.coordinates}</span>
              </div>
            </div>

            <div className="col-span-12 flex flex-col justify-between gap-8 md:col-span-4 md:col-start-9">
              <div>
                <div className="label-mono text-[7px] text-vellum/30">Index</div>
                <div className="mt-2 grid grid-cols-2 gap-x-6">
                  {navLinks.map((link) => (
                    <button
                      key={link.id}
                      type="button"
                      onClick={() => scrollToId(link.id)}
                      className="border-b border-vellum/10 py-2 text-left label-mono text-[8px] text-vellum/55 transition-colors hover:text-amber"
                    >
                      {link.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="label-mono text-[7px] text-vellum/30">Contact</div>
                <div className="mt-2 space-y-1.5 font-mono text-[8px] text-vellum/55">
                  <a
                    href="mailto:house@orrisbotanica.com"
                    className="block underline decoration-vellum/20 underline-offset-2 transition-colors hover:text-amber"
                  >
                    house@orrisbotanica.com
                  </a>
                  <a
                    href="tel:+81752310480"
                    className="block underline decoration-vellum/20 underline-offset-2 transition-colors hover:text-amber"
                  >
                    +81 75 231 0480
                  </a>
                  <p className="pt-1 text-[7px] uppercase leading-relaxed tracking-[0.1em] text-vellum/30">
                    Kyoto Nakagyo / Grasse Provence
                    <br />
                    Copenhagen Indre By / Seoul Hannam
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setCommissionOpen(true)}
                className="group flex items-center justify-between gap-4 border border-vellum/25 px-4 py-3 text-vellum/80 transition-colors hover:border-vellum hover:bg-vellum hover:text-moss"
              >
                <span className="label-mono text-[8px]">Commission a formula</span>
                <ArrowUpRight
                  size={14}
                  strokeWidth={1.2}
                  className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>

          <div className="border-t border-vellum/12 py-6">
            <div className="grid grid-cols-12 items-end gap-4">
              <div className="col-span-12 md:col-span-3">
                <div className="label-mono text-[7px] text-vellum/30">
                  Engineering Dispatch
                </div>
                <p className="mt-1 font-serif text-[15px] font-light italic text-vellum/55">
                  Four letters a year.
                </p>
              </div>
              <div className="col-span-12 md:col-span-7">
                <DispatchForm />
              </div>
              <div className="hidden md:col-span-2 md:block">
                <div className="label-mono pb-2 text-right text-[6.5px] text-vellum/25">
                  NO NOISE
                  <br />
                  UNSUBSCRIBE ANYTIME
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2 border-t border-vellum/12 py-4 label-mono text-[7px] text-vellum/30">
            <span>© 2026 ORRIS BOTANICA</span>
            <span className="hidden sm:block">KYOTO / GRASSE / COPENHAGEN / SEOUL</span>
            <span className="hidden md:block">BATCH 048 / REV 4.8</span>
            <button
              type="button"
              onClick={() => scrollToId('index')}
              className="flex items-center gap-1.5 text-vellum/50 transition-colors hover:text-amber"
            >
              BACK TO TOP
              <ArrowUp size={11} strokeWidth={1.2} aria-hidden="true" />
            </button>
          </div>
        </div>
      </footer>

      <SlideOver
        open={commissionOpen}
        onClose={() => setCommissionOpen(false)}
        variant="center"
        labelledBy="commission-title"
        widthClass="w-full max-w-4xl"
        zIndex={160}
      >
        <CommissionForm
          key={active.slug}
          initialAtelier={active.slug}
          onClose={() => setCommissionOpen(false)}
        />
      </SlideOver>
    </>
  )
}
