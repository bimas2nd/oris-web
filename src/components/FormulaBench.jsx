import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowRight, RotateCcw } from 'lucide-react'
import {
  concentrations,
  formulaGroups,
  formulaNotes,
  profileByGroup,
} from '../data/orrisData'
import { useBag } from '../context/BagContext'
import { gsap } from '../lib/gsap'

function hexToRgb(hex) {
  const value = hex.replace('#', '')
  const normalized =
    value.length === 3
      ? value
          .split('')
          .map((character) => character + character)
          .join('')
      : value
  const number = parseInt(normalized, 16)
  return {
    r: (number >> 16) & 255,
    g: (number >> 8) & 255,
    b: number & 255,
  }
}

const lerp = (start, end, amount) => start + (end - start) * amount

function AuraCanvas({ blend, concentrationPercent }) {
  const canvasRef = useRef(null)
  const targetRef = useRef(blend)
  const percentRef = useRef(concentrationPercent)
  const redrawRef = useRef(null)

  useEffect(() => {
    targetRef.current = blend
    percentRef.current = concentrationPercent
    redrawRef.current?.()
  }, [blend, concentrationPercent])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined
    const ctx = canvas.getContext('2d')
    if (!ctx) return undefined

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let width = 1
    let height = 1
    let frame = 0
    let last = performance.now()
    let time = 0
    let visible = true

    const pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 }
    const states = blend.map((entry) => ({
      color: hexToRgb(entry.color),
      weight: entry.weight,
    }))

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      width = Math.max(1, rect.width)
      height = Math.max(1, rect.height)
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      if (reduceMotion) redrawStatic()
    }

    const draw = () => {
      ctx.clearRect(0, 0, width, height)

      const background = ctx.createLinearGradient(0, 0, width, height)
      background.addColorStop(0, '#0C1B14')
      background.addColorStop(0.46, '#172A21')
      background.addColorStop(1, '#0D1B15')
      ctx.fillStyle = background
      ctx.fillRect(0, 0, width, height)

      const halo = ctx.createRadialGradient(
        width * 0.5,
        height * 0.45,
        0,
        width * 0.5,
        height * 0.45,
        Math.max(width, height) * 0.62,
      )
      halo.addColorStop(0, 'rgba(200, 122, 66, 0.2)')
      halo.addColorStop(0.4, 'rgba(120, 96, 58, 0.08)')
      halo.addColorStop(1, 'rgba(10, 19, 15, 0)')
      ctx.fillStyle = halo
      ctx.fillRect(0, 0, width, height)

      ctx.globalCompositeOperation = 'lighter'
      const maxSide = Math.max(width, height)

      states.forEach((state, index) => {
        const weight = state.weight
        if (weight < 0.008) return

        const seed = index * 1.618 + 0.7
        const band = index < 4 ? 0.34 : index < 8 ? 0.47 : 0.61
        const drift = (value) => Math.sin(time * value + seed * 2.3)

        const bx =
          width *
          (0.5 +
            0.27 * Math.sin(time * 0.09 + seed * 1.7) +
            0.08 * Math.cos(time * 0.05 + index) +
            (pointer.x - 0.5) * 0.1)
        const by =
          height *
          (band +
            0.12 * Math.cos(time * 0.075 + seed * 1.3) +
            (pointer.y - 0.5) * 0.08 +
            drift(0.04) * 0.02)

        const radius = maxSide * (0.18 + Math.sqrt(weight) * 0.66)
        const color = state.color
        const gradient = ctx.createRadialGradient(bx, by, 0, bx, by, radius)
        gradient.addColorStop(0, `rgba(${color.r}, ${color.g}, ${color.b}, ${0.18 + weight * 0.34})`)
        gradient.addColorStop(0.34, `rgba(${color.r}, ${color.g}, ${color.b}, ${0.1 + weight * 0.18})`)
        gradient.addColorStop(0.7, `rgba(${color.r}, ${color.g}, ${color.b}, ${0.025 + weight * 0.055})`)
        gradient.addColorStop(1, `rgba(${color.r}, ${color.g}, ${color.b}, 0)`)

        ctx.fillStyle = gradient
        ctx.beginPath()
        ctx.arc(bx, by, radius, 0, Math.PI * 2)
        ctx.fill()

        const coreRadius = radius * 0.4
        const core = ctx.createRadialGradient(bx, by, 0, bx, by, coreRadius)
        core.addColorStop(0, `rgba(${color.r}, ${color.g}, ${color.b}, ${0.05 + weight * 0.14})`)
        core.addColorStop(1, `rgba(${color.r}, ${color.g}, ${color.b}, 0)`)
        ctx.fillStyle = core
        ctx.beginPath()
        ctx.arc(bx, by, coreRadius, 0, Math.PI * 2)
        ctx.fill()
      })

      ctx.globalCompositeOperation = 'source-over'

      const smoke = ctx.createLinearGradient(0, height * 0.56, 0, height)
      smoke.addColorStop(0, 'rgba(18, 33, 27, 0)')
      smoke.addColorStop(1, 'rgba(8, 15, 12, 0.58)')
      ctx.fillStyle = smoke
      ctx.fillRect(0, 0, width, height)

      const vignette = ctx.createRadialGradient(
        width * 0.5,
        height * 0.46,
        maxSide * 0.16,
        width * 0.5,
        height * 0.46,
        maxSide * 0.8,
      )
      vignette.addColorStop(0, 'rgba(8, 15, 12, 0)')
      vignette.addColorStop(0.68, 'rgba(8, 15, 12, 0.1)')
      vignette.addColorStop(1, 'rgba(8, 15, 12, 0.58)')
      ctx.fillStyle = vignette
      ctx.fillRect(0, 0, width, height)

      for (let i = 0; i < 28; i += 1) {
        const seed = i * 7.13
        const x = ((Math.sin(time * 0.035 + seed) * 0.5 + 0.5) * width + seed * 7) % width
        const y = ((Math.cos(time * 0.026 + seed * 0.7) * 0.5 + 0.5) * height + seed * 3) % height
        const alpha = 0.04 + (Math.sin(time * 0.4 + seed) * 0.5 + 0.5) * 0.09
        ctx.fillStyle = `rgba(244, 240, 230, ${alpha})`
        ctx.beginPath()
        ctx.arc(x, y, 0.5 + (i % 3) * 0.4, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    const redrawStatic = () => {
      targetRef.current.forEach((target, index) => {
        if (!states[index]) return
        states[index].color = hexToRgb(target.color)
        states[index].weight = target.weight
      })
      draw()
    }

    const loop = (now) => {
      if (!visible) {
        frame = 0
        return
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000))
      last = now
      time += dt * (0.65 + percentRef.current / 72)
      pointer.x = lerp(pointer.x, pointer.tx, 0.04)
      pointer.y = lerp(pointer.y, pointer.ty, 0.04)

      targetRef.current.forEach((target, index) => {
        const state = states[index]
        if (!state) return
        const targetColor = hexToRgb(target.color)
        state.color = {
          r: lerp(state.color.r, targetColor.r, 0.025),
          g: lerp(state.color.g, targetColor.g, 0.025),
          b: lerp(state.color.b, targetColor.b, 0.025),
        }
        state.weight = lerp(state.weight, target.weight, 0.04)
      })

      draw()
      frame = window.requestAnimationFrame(loop)
    }

    const onPointerMove = (event) => {
      const rect = canvas.getBoundingClientRect()
      pointer.tx = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width))
      pointer.ty = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height))
    }

    const onPointerLeave = () => {
      pointer.tx = 0.5
      pointer.ty = 0.5
    }

    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(canvas)
    resize()
    canvas.addEventListener('pointermove', onPointerMove)
    canvas.addEventListener('pointerleave', onPointerLeave)

    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        if (visible && !reduceMotion && !frame) {
          last = performance.now()
          frame = window.requestAnimationFrame(loop)
        }
        if (!visible && frame) {
          window.cancelAnimationFrame(frame)
          frame = 0
        }
      },
      { threshold: 0.01 },
    )
    intersectionObserver.observe(canvas)

    if (reduceMotion) {
      redrawStatic()
    } else {
      frame = window.requestAnimationFrame(loop)
    }

    redrawRef.current = () => {
      if (reduceMotion) redrawStatic()
    }

    return () => {
      redrawRef.current = null
      window.cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerleave', onPointerLeave)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 h-full w-full"
      aria-hidden="true"
    />
  )
}

function NoteRow({ note, index, onToggle, onWeight }) {
  return (
    <div
      className={`border-b border-ink/8 py-2.5 transition-opacity duration-300 ${
        note.selected ? 'opacity-100' : 'opacity-55'
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onToggle(note.id)}
          aria-pressed={note.selected}
          className="group flex flex-1 items-center gap-2.5 text-left"
          title={note.character}
        >
          <span
            className="grid h-3 w-3 shrink-0 place-items-center border transition-colors"
            style={{ borderColor: note.color }}
            aria-hidden="true"
          >
            <span
              className="h-1.5 w-1.5 transition-opacity"
              style={{
                backgroundColor: note.color,
                opacity: note.selected ? 1 : 0,
              }}
            />
          </span>
          <span className="font-mono text-[8px] tabular-nums text-ink/30">
            {String(index + 1).padStart(2, '0')}
          </span>
          <span
            className={`font-serif text-[19px] leading-none tracking-[-0.01em] transition-colors ${
              note.selected ? 'text-ink' : 'text-ink/45 group-hover:text-ink/70'
            }`}
          >
            {note.name}
          </span>
        </button>
        <span className="w-9 shrink-0 text-right font-mono text-[9px] tabular-nums text-ink/55">
          {note.selected ? `${note.pct.toFixed(0)}%` : '—'}
        </span>
      </div>

      <div className="mt-2 flex items-center gap-3 pl-[22px]">
        <span className="label-mono w-9 shrink-0 text-[7px] text-ink/25">WEIGHT</span>
        <input
          type="range"
          min="0"
          max="100"
          step="1"
          value={note.weight}
          disabled={!note.selected}
          onChange={(event) => onWeight(note.id, Number(event.target.value))}
          className="orris-range w-full"
          style={{ '--fill': note.selected ? `${note.weight}%` : '0%' }}
          aria-label={`${note.name} weight`}
        />
        <span className="w-6 shrink-0 text-right font-mono text-[8px] tabular-nums text-ink/35">
          {note.selected ? note.weight : 0}
        </span>
      </div>
    </div>
  )
}

function ScentBottle({ label }) {
  return (
    <div
      className="relative w-[250px] sm:w-[285px] xl:w-[320px]"
      style={{ aspectRatio: '260 / 430' }}
      aria-label="Personalized amber apothecary bottle with live label"
      role="img"
    >
      <svg viewBox="0 0 260 430" className="h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id="ob-glass" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#2A1005" />
            <stop offset="0.1" stopColor="#773A12" />
            <stop offset="0.26" stopColor="#C57A3D" />
            <stop offset="0.4" stopColor="#EFC088" />
            <stop offset="0.54" stopColor="#B56731" />
            <stop offset="0.76" stopColor="#6A3111" />
            <stop offset="0.91" stopColor="#3B1808" />
            <stop offset="1" stopColor="#220D05" />
          </linearGradient>
          <linearGradient id="ob-neck" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#3D1A08" />
            <stop offset="0.28" stopColor="#C1763B" />
            <stop offset="0.5" stopColor="#E6B175" />
            <stop offset="0.74" stopColor="#8E481C" />
            <stop offset="1" stopColor="#2C1106" />
          </linearGradient>
          <linearGradient id="ob-cap" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#151513" />
            <stop offset="0.12" stopColor="#3E3D39" />
            <stop offset="0.3" stopColor="#252522" />
            <stop offset="0.5" stopColor="#4A4843" />
            <stop offset="0.7" stopColor="#211F1D" />
            <stop offset="0.9" stopColor="#383632" />
            <stop offset="1" stopColor="#111110" />
          </linearGradient>
          <linearGradient id="ob-shoulder" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1E0902" stopOpacity="0.82" />
            <stop offset="0.55" stopColor="#642C0D" stopOpacity="0.28" />
            <stop offset="1" stopColor="#642C0D" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="ob-highlight" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FFF6E4" stopOpacity="0.05" />
            <stop offset="0.18" stopColor="#FFF6E4" stopOpacity="0.62" />
            <stop offset="0.72" stopColor="#FFF6E4" stopOpacity="0.42" />
            <stop offset="1" stopColor="#FFF6E4" stopOpacity="0.08" />
          </linearGradient>
          <radialGradient id="ob-shadow">
            <stop offset="0" stopColor="#08110D" stopOpacity="0.72" />
            <stop offset="1" stopColor="#08110D" stopOpacity="0" />
          </radialGradient>
          <filter id="ob-blur">
            <feGaussianBlur stdDeviation="7" />
          </filter>
        </defs>

        <ellipse cx="132" cy="410" rx="104" ry="16" fill="url(#ob-shadow)" filter="url(#ob-blur)" />

        <path
          d="M96 57h68v21c0 10 7 16 17 23 21 15 33 38 33 64v214c0 17-13 30-30 30H76c-17 0-30-13-30-30V165c0-26 12-49 33-64 10-7 17-13 17-23Z"
          fill="url(#ob-glass)"
          stroke="#2B1206"
          strokeWidth="1.4"
        />
        <path
          d="M97 88c17 13 50 13 67 0 20 15 31 37 31 62H66c0-25 11-47 31-62Z"
          fill="url(#ob-shoulder)"
        />
        <path
          d="M198 122c10 18 15 36 15 54v198c0 13-7 23-18 27V122Z"
          fill="#2B1005"
          opacity="0.42"
        />
        <rect x="69" y="151" width="9" height="220" rx="4.5" fill="url(#ob-highlight)" />
        <rect x="83" y="163" width="2.5" height="190" rx="1.2" fill="#FFF6E4" opacity="0.24" />
        <path
          d="M96 58c8 7 8 16 2 24M164 58c-8 7-8 16-2 24"
          fill="none"
          stroke="#FFE6BE"
          strokeWidth="0.8"
          opacity="0.28"
        />

        <rect x="103" y="26" width="54" height="40" rx="3" fill="url(#ob-neck)" stroke="#2B1206" strokeWidth="0.8" />
        <rect x="100" y="53" width="60" height="5" rx="1" fill="#1A0903" opacity="0.55" />

        <rect x="91" y="2" width="78" height="34" rx="4" fill="url(#ob-cap)" stroke="#0B0B0A" strokeWidth="1" />
        <g stroke="#0B0B0A" strokeWidth="0.55" opacity="0.42">
          {Array.from({ length: 9 }).map((_, index) => (
            <line key={index} x1={98 + index * 8} y1="4" x2={98 + index * 8} y2="32" />
          ))}
        </g>
        <g stroke="#7A7770" strokeWidth="0.35" opacity="0.22">
          {Array.from({ length: 8 }).map((_, index) => (
            <line key={index} x1={102 + index * 8} y1="5" x2={102 + index * 8} y2="31" />
          ))}
        </g>
        <rect x="93" y="3" width="74" height="3" rx="1.5" fill="#77736A" opacity="0.35" />
        <rect x="97" y="6" width="16" height="26" rx="2" fill="#F4F0E6" opacity="0.05" />

        <path
          d="M64 182c-3 22-4 46-4 74v126c0 11 6 20 16 24"
          fill="none"
          stroke="#FFDFAE"
          strokeWidth="1.1"
          opacity="0.2"
        />
        <path
          d="M196 166c9 17 13 38 13 58v168"
          fill="none"
          stroke="#1E0902"
          strokeWidth="3"
          opacity="0.2"
        />
      </svg>

      <div className="label-paper absolute left-[23%] top-[34%] h-[42%] w-[54%] -rotate-[1.3deg] px-[7.5%] py-[6.5%]">
        <div className="flex items-start justify-between gap-1">
          <span className="font-serif text-[8px] uppercase leading-none tracking-[0.13em] text-ink">
            Orris Botanica
          </span>
          <span className="font-mono text-[4.6px] uppercase leading-none tracking-[0.06em] text-ink/55">
            {label.concentration.short}
          </span>
        </div>
        <div className="mt-1.5 h-px w-full bg-ink/30" />
        <div className="mt-1.5 line-clamp-2 font-serif text-[13.5px] font-light italic leading-[0.92] tracking-[-0.015em] text-ink">
          {label.name}
        </div>
        <div className="mt-1.5 space-y-[2px] font-mono text-[5.1px] uppercase leading-[1.45] tracking-[0.04em] text-ink/65">
          <div>TOP / {label.top}</div>
          <div>HEART / {label.heart}</div>
          <div>BASE / {label.base}</div>
          <div className="pt-0.5 text-ink/45">PROFILE / {label.profile}</div>
        </div>
        <div className="absolute inset-x-[7.5%] bottom-[6.5%]">
          <div className="h-px w-full bg-ink/25" />
          <div className="mt-1 flex items-end justify-between gap-1 font-mono text-[4.5px] uppercase leading-[1.4] tracking-[0.03em] text-ink/55">
            <span>
              50 ML
              <br />
              {label.concentration.percent}% / {label.ratio}
            </span>
            <span className="text-right">
              {label.batch}
              <br />
              {label.date}
            </span>
          </div>
          <span className="absolute -right-0.5 -top-3 grid h-3 w-3 place-items-center rounded-full border border-amber/60 font-mono text-[3.5px] text-amber/80">
            OB
          </span>
        </div>
      </div>
    </div>
  )
}

export default function FormulaBench() {
  const [notes, setNotes] = useState(() => formulaNotes.map((note) => ({ ...note })))
  const [concentrationId, setConcentrationId] = useState('edp')
  const [labelName, setLabelName] = useState('The Quiet Hours')
  const { addItem, openBag } = useBag()

  const rightPaneRef = useRef(null)
  const bottleRef = useRef(null)

  const dateStamp = useMemo(() => {
    const now = new Date()
    return `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(
      now.getDate(),
    ).padStart(2, '0')}`
  }, [])

  const computed = useMemo(() => {
    const total = notes.reduce((sum, note) => sum + (note.selected ? note.weight : 0), 0)
    const withPct = notes.map((note) => ({
      ...note,
      pct: total > 0 && note.selected ? (note.weight / total) * 100 : 0,
    }))
    const groups = formulaGroups.map((group) => {
      const items = withPct.filter((note) => note.group === group.id)
      return {
        ...group,
        notes: items,
        pct: items.reduce((sum, note) => sum + note.pct, 0),
        selectedCount: items.filter((note) => note.selected).length,
      }
    })
    const selected = withPct.filter((note) => note.selected)
    const dominantGroup = groups.reduce(
      (winner, group) => (group.pct > winner.pct ? group : winner),
      groups[0],
    )
    const palette = withPct.map((note) => ({
      id: note.id,
      color: note.color,
      weight: total > 0 ? note.pct / 100 : 0,
    }))
    return { total, withPct, groups, selected, dominantGroup, palette }
  }, [notes])

  const concentration =
    concentrations.find((item) => item.id === concentrationId) ?? concentrations[0]
  const profile = profileByGroup[computed.dominantGroup.id]

  const groupLine = (groupId) =>
    computed.withPct
      .filter((note) => note.group === groupId && note.selected)
      .sort((a, b) => b.pct - a.pct)
      .slice(0, 2)
      .map((note) => note.short)
      .join(' · ') || '—'

  const ratioLine = computed.groups
    .map((group) => Math.round(group.pct))
    .join(' / ')

  const label = {
    name: labelName.trim() || 'Untitled Composition',
    concentration,
    top: groupLine('top'),
    heart: groupLine('heart'),
    base: groupLine('base'),
    profile,
    ratio: ratioLine,
    batch: `OB-048 / ${concentration.short}`,
    date: dateStamp,
  }

  const toggleNote = (id) => {
    setNotes((previous) =>
      previous.map((note) =>
        note.id === id ? { ...note, selected: !note.selected } : note,
      ),
    )
  }

  const setNoteWeight = (id, weight) => {
    setNotes((previous) =>
      previous.map((note) => (note.id === id ? { ...note, weight } : note)),
    )
  }

  const resetBench = () => {
    setNotes(formulaNotes.map((note) => ({ ...note })))
    setConcentrationId('edp')
    setLabelName('The Quiet Hours')
  }

  const compound = () => {
    if (computed.selected.length === 0) return
    addItem({
      id: `custom-${Date.now()}`,
      merge: false,
      name: labelName.trim() || 'Untitled Composition',
      meta: `50 ML / ${concentration.label} ${concentration.percent}%`,
      price: concentration.price,
      custom: true,
      formula: computed.selected
        .map((note) => `${note.short} ${Math.round(note.pct)}%`)
        .join(' · '),
      profile,
      color: computed.selected[0]?.color ?? '#C87A42',
    })
    openBag()
  }

  useEffect(() => {
    const pane = rightPaneRef.current
    const bottle = bottleRef.current
    if (!pane || !bottle) return undefined
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    gsap.set(bottle, { transformPerspective: 1200, transformStyle: 'preserve-3d' })
    const rotateX = gsap.quickTo(bottle, 'rotationX', { duration: 1, ease: 'power3.out' })
    const rotateY = gsap.quickTo(bottle, 'rotationY', { duration: 1, ease: 'power3.out' })

    const onMove = (event) => {
      const rect = pane.getBoundingClientRect()
      const x = (event.clientX - rect.left) / rect.width - 0.5
      const y = (event.clientY - rect.top) / rect.height - 0.5
      rotateY(x * 8)
      rotateX(-y * 6)
    }
    const onLeave = () => {
      rotateX(0)
      rotateY(0)
    }

    pane.addEventListener('pointermove', onMove)
    pane.addEventListener('pointerleave', onLeave)

    return () => {
      pane.removeEventListener('pointermove', onMove)
      pane.removeEventListener('pointerleave', onLeave)
      gsap.killTweensOf(bottle)
    }
  }, [])

  return (
    <section id="formula" className="relative bg-vellum">
      <div className="grid grid-cols-12 items-end gap-x-4 gap-y-7 border-b border-ink/12 px-4 pb-10 pt-20 md:px-10 md:pb-14 md:pt-28">
        <div className="col-span-12 flex items-center gap-3 md:col-span-2 md:block">
          <div className="label-mono text-[8px] text-ink/40">02 / Formula Lab</div>
          <div className="mt-0 h-px w-8 bg-ink/20 md:mt-4" />
          <div className="label-mono mt-0 text-[8px] text-ink/30 md:mt-2">048 / Bench</div>
        </div>

        <div className="col-span-12 md:col-span-7 md:col-start-4">
          <h2 className="text-[clamp(2.8rem,6vw,6.6rem)] font-light leading-[0.89] tracking-[-0.03em] text-ink">
            Compose a <em className="italic">quiet</em>
            <br />
            formula.
          </h2>
        </div>

        <div className="col-span-12 md:col-span-7 md:col-start-4 md:pb-1 lg:col-span-2 lg:col-start-11">
          <p className="max-w-xs text-[12px] leading-[1.75] text-ink/55 md:text-right">
            Twelve botanicals, one bench. Adjust the weights and the bottle, aura, and label
            recompose around you.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 border-b border-ink/12 lg:grid-cols-12">
        <div className="px-4 py-10 md:px-10 md:py-14 lg:col-span-5">
          <div className="flex items-start justify-between gap-4 border-b border-ink/12 pb-4">
            <div>
              <div className="label-mono text-[8px] text-ink/40">Compounding / Live</div>
              <p className="mt-2 max-w-xs font-serif text-[17px] font-light italic leading-[1.3] text-ink/65">
                Select a botanical to include it. The percentages balance themselves.
              </p>
            </div>
            <button
              type="button"
              onClick={resetBench}
              className="label-mono flex shrink-0 items-center gap-1.5 pt-0.5 text-[7px] text-ink/35 transition-colors hover:text-ink"
            >
              <RotateCcw size={10} strokeWidth={1.3} aria-hidden="true" />
              Reset
            </button>
          </div>

          <div className="mt-5 border border-ink/15 bg-linen/35 p-3.5">
            <div className="flex items-baseline justify-between gap-3">
              <span className="label-mono text-[8px] text-ink/45">Live Composition</span>
              <span className="font-mono text-[10px] tabular-nums text-ink">
                {computed.selected.length ? '100.0%' : '0.0%'}
              </span>
            </div>

            <div className="mt-2 flex h-[3px] w-full overflow-hidden bg-ink/10">
              {computed.selected.map((note) => (
                <span
                  key={note.id}
                  className="block h-full transition-[width] duration-500"
                  style={{ width: `${note.pct}%`, backgroundColor: note.color }}
                />
              ))}
            </div>

            <div className="mt-3 flex">
              {computed.groups.map((group) => (
                <div
                  key={group.id}
                  className="flex-1 border-r border-ink/10 pr-2 last:border-r-0 last:pr-0"
                >
                  <div className="label-mono text-[6.5px] text-ink/35">
                    {group.label.replace(' Notes', '')}
                  </div>
                  <div className="mt-1 font-serif text-[18px] leading-none text-ink">
                    {group.pct.toFixed(0)}
                    <span className="text-[10px]">%</span>
                  </div>
                  <div className="label-mono mt-1 text-[6px] text-ink/30">
                    {String(group.selectedCount).padStart(2, '0')} SELECTED
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-7 space-y-6">
            {computed.groups.map((group) => (
              <div key={group.id} className="border-t border-ink/15 pt-3.5">
                <div className="flex items-baseline justify-between">
                  <div className="flex items-baseline gap-2.5">
                    <span className="label-mono text-[8px] text-ink/35">{group.index}</span>
                    <h3 className="font-serif text-[22px] font-light leading-none tracking-[-0.01em] text-ink">
                      {group.label}
                    </h3>
                  </div>
                  <span className="label-mono text-[7px] text-ink/30">{group.description}</span>
                </div>

                <div className="mt-2">
                  {group.notes.map((note, index) => (
                    <NoteRow
                      key={note.id}
                      note={note}
                      index={index}
                      onToggle={toggleNote}
                      onWeight={setNoteWeight}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 border-t border-ink/15 pt-5">
            <div className="label-mono text-[8px] text-ink/40">Concentration</div>
            <div className="mt-2 grid grid-cols-2 border border-ink/15">
              {concentrations.map((option, index) => {
                const active = option.id === concentrationId
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setConcentrationId(option.id)}
                    aria-pressed={active}
                    className={`px-3 py-3 text-left transition-colors ${
                      index === 0 ? 'border-r border-ink/15' : ''
                    } ${active ? 'bg-ink text-vellum' : 'bg-transparent text-ink hover:bg-linen/60'}`}
                  >
                    <span className={`label-mono text-[7px] ${active ? 'text-vellum/55' : 'text-ink/35'}`}>
                      {option.short}
                    </span>
                    <span className="mt-1 block font-serif text-[20px] font-light leading-none">
                      {option.percent}%
                    </span>
                    <span className={`mt-1 block text-[9px] ${active ? 'text-vellum/55' : 'text-ink/45'}`}>
                      {option.label}
                    </span>
                  </button>
                )
              })}
            </div>
            <p className="mt-2 text-[10.5px] leading-relaxed text-ink/45 italic">
              {concentration.note}
            </p>
          </div>

          <div className="mt-6 border-t border-ink/15 pt-4">
            <div className="flex items-baseline justify-between">
              <label
                htmlFor="formula-label"
                className="label-mono text-[8px] text-ink/40"
              >
                Personalize label
              </label>
              <span className="font-mono text-[7px] tabular-nums text-ink/25">
                {labelName.length}/22
              </span>
            </div>
            <input
              id="formula-label"
              type="text"
              value={labelName}
              onChange={(event) => setLabelName(event.target.value)}
              maxLength={22}
              placeholder="The Quiet Hours"
              className="mt-2 w-full border-b border-ink/25 bg-transparent pb-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-ink placeholder:text-ink/25 focus:border-ink focus:outline-none"
            />
            <p className="mt-2 text-[10px] leading-relaxed text-ink/40">
              Typeset in Kyoto and printed on unbleached cotton paper. Two lines maximum.
            </p>
          </div>

          <button
            type="button"
            onClick={compound}
            disabled={computed.selected.length === 0}
            className="group mt-6 flex w-full items-center justify-between gap-4 border border-ink bg-ink px-4 py-3.5 text-left text-vellum transition-colors hover:bg-moss disabled:cursor-not-allowed disabled:opacity-40 lg:hidden"
          >
            <span className="label-mono text-[9px]">Compound &amp; add 50ml to bag</span>
            <span className="flex items-center gap-4 font-mono text-[11px]">
              ${concentration.price}
              <ArrowRight
                size={14}
                strokeWidth={1.3}
                className="transition-transform duration-300 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </span>
          </button>

          <div className="mt-8 flex items-center justify-between border-t border-ink/12 pt-3">
            <span className="label-mono text-[7px] text-ink/30">Batch 048 / Rev 4.8</span>
            <span className="label-mono text-[7px] text-ink/30">
              {computed.selected.length} / 12 botanicals
            </span>
          </div>
        </div>

        <div
          ref={rightPaneRef}
          className="relative order-first h-[640px] overflow-hidden bg-moss sm:h-[720px] lg:order-none lg:col-span-7 lg:sticky lg:top-[68px] lg:h-[calc(100svh-68px)]"
        >
          <AuraCanvas blend={computed.palette} concentrationPercent={concentration.percent} />

          <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-b from-moss/25 via-transparent to-moss/55" />

          <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between p-4 md:p-7">
            <div className="label-mono text-[8px] text-vellum/45">
              LIVE COMPOSITION / 050 ML
            </div>
            <div className="text-right label-mono text-[8px] leading-[1.7] text-vellum/40">
              BATCH OB-048
              <br />
              COMPOUNDED TO ORDER
            </div>
          </div>

          <div className="pointer-events-none absolute left-4 top-1/2 z-20 hidden -translate-y-1/2 md:block">
            <span className="writing-vertical label-mono text-[7px] text-vellum/25">
              AURA / REACTIVE BOTANICAL FIELD
            </span>
          </div>

          <div className="absolute inset-0 z-20 flex items-center justify-center px-8 pb-24 pt-16 sm:pb-28 sm:pt-20">
            <div className="bottle-float pointer-events-none">
              <div ref={bottleRef} className="bottle-tilt">
                <ScentBottle label={label} />
              </div>
            </div>
          </div>

          <div className="absolute inset-x-0 bottom-0 z-30 bg-gradient-to-t from-moss via-moss/88 to-transparent px-4 pb-5 pt-16 md:px-7 md:pb-7">
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-vellum/15 pb-3">
              <div>
                <div className="label-mono text-[7px] text-vellum/40">Dominant profile</div>
                <div className="mt-1 font-serif text-[20px] font-light italic leading-none text-vellum/90">
                  {profile}
                </div>
              </div>
              <div className="text-right">
                <div className="label-mono text-[7px] text-vellum/40">Formula / T·H·B</div>
                <div className="mt-1 font-mono text-[10px] tabular-nums tracking-[0.08em] text-vellum/75">
                  {ratioLine}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={compound}
              disabled={computed.selected.length === 0}
              className="compound-button group mt-3 hidden w-full items-center justify-between gap-4 border border-vellum/30 px-4 py-3.5 text-left disabled:cursor-not-allowed disabled:opacity-40 md:px-5 lg:flex"
            >
              <span className="label-mono text-[9px] text-vellum/85">
                Compound &amp; add 50ml to bag
              </span>
              <span className="flex items-center gap-4 font-mono text-[11px] text-vellum">
                ${concentration.price}
                <ArrowRight
                  size={14}
                  strokeWidth={1.3}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </span>
            </button>

            <div className="mt-2 hidden flex-wrap items-center justify-between gap-2 lg:flex">
              <span className="label-mono text-[6.5px] text-vellum/30">
                Made to order / ships in 3–5 days
              </span>
              <span className="label-mono text-[6.5px] text-vellum/30">
                {concentration.label} / {concentration.percent}% / 50 ML
              </span>
            </div>

            <div className="mt-2 flex items-center justify-between gap-2 lg:hidden">
              <span className="label-mono text-[6.5px] text-vellum/30">
                CONTROLS BELOW / 12 BOTANICALS
              </span>
              <span className="label-mono text-[6.5px] text-vellum/30">
                {concentration.label} / {concentration.percent}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
