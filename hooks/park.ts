// The skate scene: an endless street run as an animated SVG. Each run is a
// random line of urban spots (kickers, rails, ledges, stairs, fences, bins,
// manual pads, gaps) ridden left to right; a run ends exactly as the next one
// starts, so runs chain without a seam.

export type Board = { id: string; name: string; deck: string; accent: string; wheels: string; style: 'plain' | 'flame' | 'stripe' | 'dots' }
export type Cap = { id: string; name: string; color: string; color2: string }
export type Air = { name: string; flip?: number; shove?: number; sp?: number; turn?: number }
export type Grind = { name: string; yaw: number; tilt: number }
export type Feature =
  | { kind: 'kicker' | 'funbox' | 'stairs' | 'fence' | 'bin' | 'gap'; air: Air }
  | { kind: 'rail' | 'ledge' | 'handrail'; grind: Grind; out: Air }
  | { kind: 'manual'; nose: boolean; out: Air }
  | { kind: 'barrier' }
export type Combo = { features: Feature[] }

export const BOARDS: Board[] = [
  { id: 'classic', name: 'Классика', deck: '#2C2C2A', accent: '#5F5E5A', wheels: '#FAC775', style: 'plain' },
  { id: 'fire', name: 'Огонь', deck: '#A32D2D', accent: '#EF9F27', wheels: '#FAC775', style: 'flame' },
  { id: 'neon', name: 'Неон', deck: '#0F6E56', accent: '#5DCAA5', wheels: '#ED93B1', style: 'stripe' },
  { id: 'space', name: 'Космос', deck: '#26215C', accent: '#AFA9EC', wheels: '#85B7EB', style: 'dots' },
  { id: 'gold', name: 'Золото', deck: '#BA7517', accent: '#FAC775', wheels: '#F1EFE8', style: 'stripe' },
]

export const CAPS: Cap[] = [
  { id: 'cap', name: 'Кепка', color: '#534AB7', color2: '#3C3489' },
  { id: 'back', name: 'Кепка задом наперёд', color: '#E24B4A', color2: '#A32D2D' },
  { id: 'beanie', name: 'Бини с помпоном', color: '#1D9E75', color2: '#F1EFE8' },
  { id: 'helmet', name: 'Шлем', color: '#378ADD', color2: '#F1EFE8' },
  { id: 'crown', name: 'Корона', color: '#EF9F27', color2: '#E24B4A' },
  { id: 'none', name: 'Без всего', color: '#000000', color2: '#000000' },
]

const FLAT_AIRS: Air[] = [
  { name: 'OLLIE' },
  { name: 'KICKFLIP', flip: 1 },
  { name: 'HEELFLIP', flip: -1 },
  { name: 'POP SHOVE-IT', shove: 1 },
  { name: 'VARIAL FLIP', flip: 1, shove: 1 },
  { name: '360 FLIP', flip: 1, shove: 2 },
]
const KICKER_AIRS: Air[] = [
  ...FLAT_AIRS.slice(1),
  { name: 'DOUBLE KICKFLIP', flip: 2 },
  { name: 'FS 360', turn: 1 },
  { name: 'BIGSPIN', turn: 1, shove: 2 },
]
const BIG_AIRS: Air[] = [
  { name: 'BACKFLIP', sp: -360 },
  { name: 'FRONTFLIP', sp: 360 },
  { name: 'BACKFLIP KICKFLIP', sp: -360, flip: 1 },
  { name: '540', turn: 1.5 },
  { name: 'FS 360 KICKFLIP', turn: 1, flip: 1 },
]
const RAIL_GRINDS: Grind[] = [
  { name: '50-50', yaw: 1, tilt: 0 },
  { name: 'BOARDSLIDE', yaw: 0.3, tilt: 0 },
  { name: 'NOSEGRIND', yaw: 1, tilt: 12 },
  { name: '5-0 GRIND', yaw: 1, tilt: -10 },
  { name: 'FEEBLE GRIND', yaw: 0.8, tilt: 6 },
  { name: 'LIPSLIDE', yaw: 0.3, tilt: -6 },
]
const LEDGE_GRINDS: Grind[] = [
  { name: '5-0 GRIND', yaw: 1, tilt: -10 },
  { name: 'NOSESLIDE', yaw: 0.3, tilt: 8 },
  { name: 'TAILSLIDE', yaw: 0.3, tilt: -8 },
  { name: 'CROOKED GRIND', yaw: 0.6, tilt: 9 },
  { name: 'SMITH GRIND', yaw: 1, tilt: -6 },
]
const OUTS: Air[] = [{ name: '' }, { name: '' }, { name: 'SHOVE-IT OUT', shove: 1 }, { name: 'KICKFLIP OUT', flip: 1 }]

const pick = <T>(list: T[]): T => list[Math.floor(Math.random() * list.length)] as T
const KINDS: Feature['kind'][] = ['kicker', 'funbox', 'rail', 'ledge', 'stairs', 'handrail', 'fence', 'bin', 'manual', 'barrier', 'gap']

function randomFeature(kind: Feature['kind']): Feature {
  switch (kind) {
    case 'kicker':
    case 'funbox':
      return { kind, air: pick(KICKER_AIRS) }
    case 'gap':
      return { kind, air: pick(BIG_AIRS) }
    case 'stairs':
      return { kind, air: pick([...FLAT_AIRS, ...BIG_AIRS.slice(3)]) }
    case 'fence':
    case 'bin':
      return { kind, air: pick(FLAT_AIRS) }
    case 'rail':
    case 'handrail':
      return { kind, grind: pick(RAIL_GRINDS), out: pick(OUTS) }
    case 'ledge':
      return { kind, grind: pick(LEDGE_GRINDS), out: pick(OUTS) }
    case 'manual':
      return { kind, nose: Math.random() < 0.4, out: pick(OUTS) }
    case 'barrier':
      return { kind }
  }
}

export function randomCombo(): Combo {
  const features: Feature[] = []
  let last = ''

  while (features.length < 6) {
    const kind = pick(KINDS.filter(k => k !== last))
    features.push(randomFeature(kind))
    last = kind
  }

  return { features }
}

function featureName(f: Feature): string {
  switch (f.kind) {
    case 'stairs':
      return `${f.air.name} 5-STAIR`
    case 'fence':
      return `${f.air.name} НАД ЗАБОРОМ`
    case 'bin':
      return `${f.air.name} НАД БАКОМ`
    case 'kicker':
    case 'funbox':
    case 'gap':
      return f.air.name
    case 'handrail':
      return `${f.grind.name} ПО ПЕРИЛАМ`
    case 'rail':
    case 'ledge':
      return f.grind.name
    case 'manual':
      return f.nose ? 'NOSE MANUAL' : 'MANUAL'
    case 'barrier':
      return 'HIPPIE JUMP'
  }
}

export function comboNames(c: Combo): string[] {
  return c.features.flatMap(f => ('out' in f && f.out.name !== '' ? [featureName(f), f.out.name] : [featureName(f)]))
}

const P = Math.PI
const GY = 340
const RS = 1.9
const CEN = 42
const V = 360
const LAMP = 400

type Pose = {
  x: number; y: number; r: number; s: number
  sp?: number; sy?: number; dy?: number; bx?: number; by?: number
  spark?: boolean; ghost?: boolean; speed?: boolean
}
type Seg = { d: number; f: (u: number) => Pose }

const lerp = (a: number, b: number, u: number) => a + (b - a) * u
const turnScale = (c: number) => (c < 0 ? -1 : 1) * Math.max(0.12, Math.abs(c))
const ease = (u: number) => u * u * (3 - 2 * u)

function trick(t: Air, u: number): Partial<Pose> {
  const h = Math.sin(P * u)
  const boardMoves = (t.flip ?? 0) !== 0 || (t.shove ?? 0) !== 0

  return {
    sp: (t.sp ?? 0) * ease(u),
    s: t.turn ? turnScale(Math.cos(2 * P * t.turn * u)) : 1,
    by: t.flip ? Math.cos(2 * P * Math.abs(t.flip) * u) : 1,
    bx: t.shove ? turnScale(Math.cos(P * t.shove * u)) : 1,
    dy: boardMoves ? 9 * h : 0,
  }
}

type Ev = { kind: 'popup' | 'big' | 'puff' | 'token' | 'confetti'; x: number; y: number; t: number; text?: string }

// Lays a run down piece by piece: where the rider is, at what time, what
// the street looks like there, and what pops up when.
class Run {
  segs: Seg[] = []
  geo: string[] = []
  ev: Ev[] = []
  spans: Array<[number, number]> = []
  t = 0
  x = 0
  y = GY
  r = 0
  yaw = 1

  seg(d: number, f: (u: number) => Pose): void {
    this.segs.push({ d, f })
    this.t += d
  }

  // Rolls in a straight line to (x2, y2), turning to the slope early on.
  ride(x2: number, y2: number, extra: Partial<Pose> = {}): void {
    const { x: x1, y: y1, r: r0 } = this
    const slope = Math.atan2(y2 - y1, x2 - x1)
    const d = Math.hypot(x2 - x1, y2 - y1) / V
    this.seg(d, u => ({ x: lerp(x1, x2, u), y: lerp(y1, y2, u), r: lerp(r0, slope, ease(Math.min(1, u * 3))), s: 1, speed: y1 === GY && y2 === GY, ...extra }))
    Object.assign(this, { x: x2, y: y2, r: slope })
  }

  flat(len: number): void {
    this.ride(this.x + len, this.y)
  }

  air(x2: number, y2: number, h: number, r2: number, t: Air, name = ''): void {
    const { x: x1, y: y1, r: r1, yaw } = this
    const d = Math.max(0.5, (x2 - x1) / (V * 0.85)) + h / 900

    if (name !== '') {
      this.ev.push({ kind: 'popup', x: (x1 + x2) / 2, y: Math.min(y1, y2) - h - 80, t: this.t + 0.12, text: name })
    }

    if (h > 60) {
      this.ev.push({ kind: 'token', x: (x1 + x2) / 2, y: Math.min(y1, y2) - h - 20, t: this.t + d / 2 })
    }
    this.seg(d, u => {
      const tp = trick(t, u)

      return {
        x: lerp(x1, x2, u), y: lerp(y1, y2, u) - h * Math.sin(P * u), r: lerp(r1, r2, ease(u)), ghost: h > 50,
        ...tp, s: tp.s ?? 1, bx: lerp(yaw, 1, Math.min(1, u * 3)) * (tp.bx ?? 1),
      }
    })
    Object.assign(this, { x: x2, y: y2, r: r2, yaw: 1 })
  }

  // Touches down: on the flat it levels out, on a ramp it keeps the slope.
  land(): void {
    const { x: a, y: b, r } = this
    const surf = b >= GY - 0.5 ? 0 : r
    const len = V * 0.12
    this.ev.push({ kind: 'puff', x: a, y: b, t: this.t })
    this.seg(0.12, u => ({ x: a + len * Math.cos(surf) * u, y: b + len * Math.sin(surf) * u, r: lerp(r, surf, ease(Math.min(1, u * 2))), s: 1, sy: 1 - 0.2 * Math.sin(P * u) }))
    Object.assign(this, { x: a + len * Math.cos(surf), y: b + len * Math.sin(surf), r: surf })
  }

  grind(x2: number, y2: number, g: Grind, name: string): void {
    const { x: x1, y: y1 } = this
    const slope = Math.atan2(y2 - y1, x2 - x1)
    const tilt = (g.tilt * P) / 180
    const d = Math.max(0.6, Math.hypot(x2 - x1, y2 - y1) / (V * 0.85))
    this.ev.push({ kind: 'popup', x: (x1 + x2) / 2, y: Math.min(y1, y2) - 100, t: this.t + 0.05, text: name })
    this.seg(d, u => ({ x: lerp(x1, x2, u), y: lerp(y1, y2, u), r: slope + tilt, s: 1, bx: g.yaw, spark: true }))
    Object.assign(this, { x: x2, y: y2, r: slope + tilt, yaw: g.yaw })
  }

  // Turns the rider level again on the flat (after a landing on a slope).
  level(): void {
    const { x: a, r: r0 } = this
    const len = V * 0.1
    this.seg(0.1, u => ({ x: a + len * u, y: GY, r: r0 * (1 - ease(u)), s: 1 }))
    Object.assign(this, { x: a + len, y: GY, r: 0 })
  }
}

const wedge = (a: number, b: number, h: number, up: boolean) =>
  `<path class="wood" d="M${a} ${GY}L${up ? b : a} ${GY - h}L${b} ${GY}Z"/>` +
  `<path class="metal" d="M${up ? b - 2 : a + 2} ${GY - h}V${GY}" stroke-width="3"/>`

function stairsGeo(a: number): string {
  // a bank up to a plaza, a flat top, five steps down
  return (
    `<path class="conc" d="M${a} ${GY}L${a + 90} ${GY - 60}H${a + 200}V${GY - 48}H${a + 224}V${GY - 36}H${a + 248}V${GY - 24}H${a + 272}V${GY - 12}H${a + 296}V${GY}Z"/>` +
    `<path class="edge" d="M${a + 200} ${GY - 48}H${a + 224}M${a + 224} ${GY - 36}H${a + 248}M${a + 248} ${GY - 24}H${a + 272}M${a + 272} ${GY - 12}H${a + 296}" stroke-width="2"/>`
  )
}

// One spot of the street, ridden from the run's current place.
function ride(run: Run, f: Feature): void {
  const a = run.x

  switch (f.kind) {
    case 'kicker': {
      run.geo.push(wedge(a, a + 90, 40, true))
      run.ride(a + 90, GY - 40)
      run.air(a + 330, GY, 125, 0.25, f.air, featureName(f))
      run.land()
      run.level()
      break
    }
    case 'funbox': {
      run.geo.push(`<path class="wood" d="M${a} ${GY}L${a + 80} ${GY - 44}H${a + 200}L${a + 280} ${GY}Z"/><path class="metal" d="M${a + 80} ${GY - 44}H${a + 200}" stroke-width="3"/>`)
      run.ride(a + 80, GY - 44)
      run.air(a + 240, GY - 22, 95, Math.atan2(44, 80), f.air, featureName(f))
      run.land()
      run.ride(a + 280, GY)
      run.level()
      break
    }
    case 'gap': {
      run.geo.push(wedge(a, a + 90, 40, true), wedge(a + 240, a + 320, 40, false))
      for (const cx of [a + 135, a + 165, a + 195]) {
        run.geo.push(`<path d="M${cx - 10} ${GY}L${cx} ${GY - 28}L${cx + 10} ${GY}Z" fill="#D85A30"/><path d="M${cx - 5} ${GY - 14}H${cx + 5}" stroke="#F1EFE8" stroke-width="3"/>`)
      }
      run.ride(a + 90, GY - 40)
      run.air(a + 262, GY - 29, 140, Math.atan2(40, 80), f.air, featureName(f))
      run.land()
      run.ride(a + 320, GY)
      run.level()
      break
    }
    case 'rail':
    case 'ledge': {
      const top = f.kind === 'rail' ? GY - 36 : GY - 28
      const from = a + 70
      const to = a + 300

      if (f.kind === 'rail') {
        run.geo.push(`<path class="metal" d="M${from + 20} ${top}V${GY}M${to - 20} ${top}V${GY}" stroke-width="4"/><path class="metal" d="M${from} ${top}H${to}" stroke-width="6" stroke-linecap="round"/>`)
      } else {
        run.geo.push(`<rect class="conc" x="${from}" y="${top}" width="${to - from}" height="${GY - top}"/><path class="edge" d="M${from} ${top}H${to}" stroke-width="3"/>`)
      }
      run.flat(10)
      run.air(from, top - 3, 42, 0, { name: '' })
      run.grind(to, top - 3, f.grind, featureName(f))
      run.air(to + 75, GY, 30, 0, f.out, f.out.name)
      run.land()
      break
    }
    case 'stairs':
    case 'handrail': {
      run.geo.push(stairsGeo(a))

      if (f.kind === 'handrail') {
        run.geo.push(
          `<path class="metal" d="M${a + 214} ${GY - 48}V${GY - 85}M${a + 286} ${GY - 12}V${GY - 42}" stroke-width="3"/>` +
            `<path class="metal" d="M${a + 196} ${GY - 92}L${a + 302} ${GY - 34}" stroke-width="5" stroke-linecap="round"/>`,
        )
      }
      run.ride(a + 90, GY - 60)
      run.ride(a + 130, GY - 60)

      if ('air' in f) {
        run.ride(a + 190, GY - 60)
        run.air(a + 390, GY, 60, 0.2, f.air, featureName(f))
        run.land()
        run.level()
      } else {
        run.air(a + 198, GY - 94, 40, Math.atan2(58, 104), { name: '' })
        run.grind(a + 300, GY - 37, f.grind, featureName(f))
        run.air(a + 370, GY, 28, 0, f.out, f.out.name)
        run.land()
      }
      break
    }
    case 'fence':
    case 'bin': {
      if (f.kind === 'fence') {
        const pickets = [0, 1, 2, 3, 4].map(i => `<path class="fence" d="M${a + 148 + i * 11} ${GY}V${GY - 34}l4 -5l4 5V${GY}Z"/>`).join('')
        run.geo.push(`${pickets}<path class="fence" d="M${a + 144} ${GY - 26}h62v4h-62zM${a + 144} ${GY - 10}h62v4h-62z"/>`)
      } else {
        run.geo.push(`<rect class="bin" x="${a + 162}" y="${GY - 42}" width="30" height="42" rx="3"/><rect class="binlid" x="${a + 158}" y="${GY - 46}" width="38" height="6" rx="2"/>`)
      }
      run.flat(60)
      run.air(a + 300, GY, 100, 0, f.air, featureName(f))
      run.land()
      break
    }
    case 'manual': {
      run.geo.push(`<rect class="conc" x="${a + 50}" y="${GY - 14}" width="210" height="14"/><path class="edge" d="M${a + 50} ${GY - 14}H${a + 260}" stroke-width="2"/>`)
      run.air(a + 58, GY - 15, 24, 0, { name: '' })
      const lean = f.nose ? 0.2 : -0.2
      const x1 = run.x
      run.ev.push({ kind: 'popup', x: x1 + 100, y: GY - 120, t: run.t + 0.05, text: featureName(f) })
      run.seg(0.75, u => ({ x: lerp(x1, a + 260, u), y: GY - 15, r: lean * Math.min(1, u * 5, (1 - u) * 6 + 0.2), s: 1 }))
      Object.assign(run, { x: a + 260, y: GY - 15, r: 0 })
      run.air(a + 330, GY, 30, 0, f.out, f.out.name)
      run.land()
      break
    }
    case 'barrier': {
      // the board rolls under the bar, the rider hops over it
      run.geo.push(
        `<path class="metal" d="M${a + 150} ${GY}L${a + 158} ${GY - 38}L${a + 166} ${GY}M${a + 220} ${GY}L${a + 228} ${GY - 38}L${a + 236} ${GY}" stroke-width="3"/>` +
          `<rect x="${a + 140}" y="${GY - 44}" width="106" height="8" fill="#E24B4A"/>` +
          [0, 1, 2, 3, 4].map(i => `<path d="M${a + 146 + i * 20} ${GY - 36}l8 -8h8l-8 8z" fill="#F1EFE8"/>`).join(''),
      )
      run.flat(60)
      const x1 = run.x
      run.ev.push({ kind: 'popup', x: x1 + 110, y: GY - 170, t: run.t + 0.1, text: featureName(f) })
      run.seg(0.8, u => {
        const lift = 62 * Math.sin(P * u)
        return { x: lerp(x1, x1 + 230, u), y: GY - lift, r: 0, s: 1, dy: lift / RS, ghost: true }
      })
      Object.assign(run, { x: x1 + 230, y: GY, r: 0 })
      run.land()
      break
    }
  }
}
const n1 = (v: number) => String(Math.round(v * 10) / 10)
const pctOf = (t: number, total: number) => ((Math.min(total, Math.max(0, t)) / total) * 100).toFixed(3).replace(/\.?0+$/, '')

type Sample = { t: number; p: Pose; cam: number }
const FPS = 60

function simplify(samples: Sample[], values: (s: Sample) => number[], tol: number[]): number[] {
  const vals = samples.map(values)
  const keep = [0]
  let a = 0
  const fits = (from: number, to: number) => {
    const ta = (samples[from] as Sample).t
    const tb = (samples[to] as Sample).t
    const va = vals[from] as number[]
    const vb = vals[to] as number[]

    for (let i = from + 1; i < to; i++) {
      const u = ((samples[i] as Sample).t - ta) / (tb - ta)
      const vi = vals[i] as number[]

      for (let d = 0; d < tol.length; d++) {
        const expected = (va[d] as number) + ((vb[d] as number) - (va[d] as number)) * u

        if (Math.abs((vi[d] as number) - expected) > (tol[d] as number)) {
          return false
        }
      }
    }

    return true
  }

  while (a < samples.length - 1) {
    let b = a + 1

    while (b + 1 < samples.length && fits(a, b + 1)) {
      b++
    }
    keep.push(b)
    a = b
  }

  return keep
}

function channel(name: string, samples: Sample[], total: number, values: (s: Sample) => number[], tol: number[], css: (v: number[]) => string): string {
  const frames = simplify(samples, values, tol).map(i => {
    const sm = samples[i] as Sample

    return `${pctOf(sm.t, total)}%{${css(values(sm))}}`
  })

  return `@keyframes ${name}{${frames.join('')}}`
}

function flagKeyframes(name: string, samples: Sample[], total: number, flag: (p: Pose) => boolean, on: string): string {
  const out: string[] = []
  let prev = false

  for (const sm of samples) {
    const now = flag(sm.p)

    if (now !== prev) {
      out.push(`${pctOf(sm.t - 0.04, total)}%{opacity:${prev ? on : 0}}`, `${pctOf(sm.t, total)}%{opacity:${now ? on : 0}}`)
      prev = now
    }
  }

  return `@keyframes ${name}{0%{opacity:0}${out.join('')}100%{opacity:${prev ? on : 0}}}`
}

function timeline(name: string, total: number, steps: Array<[number, string]>): string {
  const first = (steps[0] as [number, string])[1]
  const last = (steps[steps.length - 1] as [number, string])[1]
  const body = steps.map(([t, css]) => `${pctOf(t, total)}%{${css}}`).join('')

  return `@keyframes ${name}{0%{${first}}${body}100%{${last}}}`
}

function boardArt(b: Board, cls: string): string {
  const accent =
    b.style === 'flame'
      ? `<path d="M-14 -4L-10 -6L-8 -4L-4 -7L-1 -4L3 -6L5 -4Z" fill="${b.accent}"/>`
      : b.style === 'stripe'
        ? `<rect x="-12" y="-5.2" width="24" height="1.6" fill="${b.accent}"/>`
        : b.style === 'dots'
          ? `<circle cx="-10" cy="-4.5" r="1" fill="${b.accent}"/><circle cx="-2" cy="-5" r="0.8" fill="${b.accent}"/><circle cx="7" cy="-4.4" r="1.1" fill="${b.accent}"/><circle cx="14" cy="-5" r="0.7" fill="${b.accent}"/>`
          : `<rect x="-22" y="-6" width="44" height="1.2" fill="${b.accent}"/>`

  return (
    `<g transform="translate(0,-4)"><g class="${cls}">` +
    `<path d="M-25 -8L-21 -6H21L25 -8L25 -6.4L22 -3H-22L-25 -6.4Z" fill="${b.deck}"/>` +
    accent +
    `<rect x="-17" y="-3" width="6" height="2" fill="#444441"/><rect x="11" y="-3" width="6" height="2" fill="#444441"/>` +
    `<circle cx="-14" cy="1.5" r="3.5" fill="${b.wheels}"/><circle cx="14" cy="1.5" r="3.5" fill="${b.wheels}"/>` +
    `</g></g>`
  )
}

const px = (x: number, y: number, w: number, h: number, fill: string) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`

function capArt(c: Cap): string {
  switch (c.id) {
    case 'cap':
      return px(-12, -37, 24, 3, c.color) + px(12, -37, 7, 3, c.color2) + px(-2, -38, 4, 1, c.color2)
    case 'back':
      return px(-12, -37, 24, 3, c.color) + px(-19, -37, 7, 3, c.color2) + px(-2, -38, 4, 1, c.color2)
    case 'beanie':
      return px(-12, -40, 24, 6, c.color) + px(-12, -35, 24, 2, c.color2) + `<circle cx="0" cy="-42" r="3.2" fill="${c.color2}"/>`
    case 'helmet':
      return `<path d="M-14 -31A14 11 0 0 1 14 -31Z" fill="${c.color}"/>` + px(-1.5, -42, 3, 11, c.color2)
    case 'crown':
      return `<path d="M-11 -34V-42L-6 -37L0 -45L6 -37L11 -42V-34Z" fill="${c.color}"/><circle cx="0" cy="-38" r="1.6" fill="${c.color2}"/>`
    default:
      return ''
  }
}

function spiderArt(c: Cap): string {
  const o = '#D97757'
  const d = '#1F1E1D'

  return [
    px(-10, -14, 3, 4, o), px(-4, -14, 3, 4, o), px(1, -14, 3, 4, o), px(7, -14, 3, 4, o),
    px(-15, -25, 3, 3, o), px(-18, -25, 3, 3, o), px(-21, -22, 3, 8, o),
    px(-15, -19, 3, 3, o), px(-18, -17, 3, 7, o),
    px(12, -25, 3, 3, o), px(15, -25, 3, 3, o), px(18, -22, 3, 8, o),
    px(12, -19, 3, 3, o), px(15, -17, 3, 7, o),
    px(-12, -34, 24, 20, o),
    px(1, -30, 3, 6, d), px(7, -30, 3, 6, d),
    capArt(c),
  ].join('')
}

function seeded(seed: number): () => number {
  let s = seed

  return () => {
    s = (s * 9301 + 49297) % 233280

    return s / 233280
  }
}

function windowPatterns(): string {
  const rnd = seeded(5)

  return [0, 1, 2]
    .map(i => {
      const cells: string[] = []

      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          cells.push(`<rect class="${rnd() < 0.4 ? 'wl' : 'wd'}" x="${3 + c * 16}" y="${6 + r * 22}" width="7" height="9"/>`)
        }
      }

      return `<pattern id="win${i}" width="64" height="88" patternUnits="userSpaceOnUse" x="${i * 16}" y="${i * 22}">${cells.join('')}</pattern>`
    })
    .join('')
}

function lamps(xs: number[]): string {
  return xs
    .map(
      x =>
        `<path class="glow" d="M${x + 14} ${GY - 146}L${x - 34} ${GY}H${x + 62}Z"/>` +
        `<path d="M${x} ${GY}V${GY - 150}H${x + 16}" stroke="#5F5E5A" stroke-width="4" fill="none"/>` +
        `<rect class="bulb" x="${x + 8}" y="${GY - 150}" width="13" height="6" rx="2"/>`,
    )
    .join('')
}

const CITY_CSS = [
  `.bld{fill:#DDE6EC}.wl,.wd{fill:#B9CFDF}`,
  `.wf{animation:wf 11s steps(1) infinite}`,
  `@keyframes wf{0%{opacity:1}40%{opacity:0.15}70%{opacity:1}}`,
  `@media (prefers-color-scheme: dark){.bld{fill:#0E1018}.wl{fill:#F5C66B}.wd{fill:#1A1C26}}`,
]

function sample(segs: Seg[]): { samples: Sample[]; total: number } {
  const starts: number[] = []
  let t0 = 0

  for (const seg of segs) {
    starts.push(t0)
    t0 += seg.d
  }
  const total = t0
  let i = 0
  const samples: Sample[] = []
  const n = Math.ceil(total * FPS)

  for (let k = 0; k <= n; k++) {
    const t = Math.min(total, k / FPS)

    while (i < segs.length - 1 && (starts[i + 1] as number) <= t) {
      i++
    }
    const seg = segs[i] as Seg
    samples.push({ t, p: seg.f(Math.min(1, Math.max(0, (t - (starts[i] as number)) / seg.d))), cam: 0 })
  }

  let prevR = 0
  let prevSp = 0

  for (const sm of samples) {
    let r = (sm.p.r * 180) / P
    r += 360 * Math.round((prevR - r) / 360)
    prevR = r
    sm.p.r = r
    let sp = sm.p.sp ?? 0
    sp += 360 * Math.round((prevSp - sp) / 360)
    prevSp = sp
    sm.p.sp = sp
  }

  // The camera trails the rider smoothly. Past either end the rider is on
  // the lead flat at full speed, so the average there runs on in a line and
  // the camera stands the same at the end of a run as at the next start.
  const xs = samples.map(sm => sm.p.x)
  const first = xs[0] as number
  const last = xs[xs.length - 1] as number
  const ext = (j: number) => (j < 0 ? first + (V * j) / FPS : j >= xs.length ? last + (V * (j - xs.length + 1)) / FPS : (xs[j] as number))
  const half = Math.round(0.45 * FPS)

  samples.forEach((sm, k) => {
    let sum = 0

    for (let j = k - half; j <= k + half; j++) {
      sum += ext(j)
    }
    sm.cam = sum / (2 * half + 1)
  })

  return { samples, total }
}

type Area = { x: number; y: number; w: number; h: number; horizon: number }

// Sky by day and by night, switched by the app's own mode: sun and pale glass
// by day; stars, the moon, a shooting star and lit windows by night.
function sky(a: Area, sunX: number, sunY: number, sunScale: number, T: string): { back: string; sun: string; css: string[] } {
  const rnd = seeded(11)
  const stars: string[] = []
  const count = Math.min(100, Math.round((a.w * (a.horizon - a.y)) / 9000))

  for (let i = 0; i < count; i++) {
    const x = a.x + rnd() * a.w
    const y = a.y + rnd() * (a.horizon - a.y) * 0.75
    const r = 0.7 + rnd() * 1.3
    const tw = i % 3 === 0 ? ` tw${1 + (i % 4)}` : ''
    stars.push(`<circle class="star${tw}" cx="${Math.round(x)}" cy="${Math.round(y)}" r="${n1(r)}"/>`)
  }
  const rays = Array.from({ length: 12 }, (_, i) => {
    const ang = (i / 12) * 2 * P
    return `M${n1(Math.cos(ang) * 62)} ${n1(Math.sin(ang) * 62)}L${n1(Math.cos(ang) * 84)} ${n1(Math.sin(ang) * 84)}`
  }).join('')

  const css = [
    `.sk1{stop-color:#A9D3F2}.sk2{stop-color:#E8F3FA}.star,.night{display:none}`,
    `.star{fill:#F1EFE8}.tw1{animation:tw 3.1s ease-in-out infinite alternate}.tw2{animation:tw 4.3s ease-in-out 1s infinite alternate}.tw3{animation:tw 5.7s ease-in-out 2s infinite alternate}.tw4{animation:tw 3.7s ease-in-out 0.5s infinite alternate}`,
    `@keyframes tw{from{opacity:1}to{opacity:0.25}}`,
    `.cl{fill:#FFFFFF;opacity:0.85}`,
    // a twelfth of a turn per run: the rays stand the same at every seam
    `.rays{animation:spin ${T} linear infinite}@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(30deg)}}`,
    `.shoot{opacity:0;animation:shoot ${T} linear infinite}`,
    `@keyframes shoot{0%,55%{opacity:0;transform:translate(0px,0px)}57%{opacity:0.9}64%{opacity:0;transform:translate(-260px,120px)}100%{opacity:0;transform:translate(-260px,120px)}}`,
    `@media (prefers-color-scheme: dark){.sk1{stop-color:#03050C}.sk2{stop-color:#141B33}.star,.night{display:inline}.day,.cl{display:none}}`,
  ]

  const back =
    `<rect x="${a.x}" y="${a.y}" width="${a.w}" height="${a.h}" fill="url(#sky)"/>` + stars.join('')
  const sun =
    `<g transform="translate(${sunX},${sunY}) scale(${sunScale})">` +
    `<g class="day"><circle r="96" fill="#FFF1C9" opacity="0.55"/><path class="rays" d="${rays}" stroke="#EF9F27" stroke-width="5" stroke-linecap="round"/><circle r="50" fill="#FAC775"/></g>` +
    `<g class="night"><circle r="95" fill="#F1EFE8" opacity="0.035"/><circle r="40" fill="#E9E6DC"/>` +
    `<circle cx="-12" cy="-8" r="7" fill="#D3D1C7"/><circle cx="10" cy="12" r="9" fill="#D3D1C7"/><circle cx="14" cy="-14" r="4" fill="#D3D1C7"/></g></g>` +
    `<path class="shoot night" d="M${n1(a.x + a.w * 0.6)} ${n1(a.y + 60)}l-60 28" stroke="#F1EFE8" stroke-width="2" stroke-linecap="round"/>`

  return { back, sun, css }
}

// One tile of skyline, `w` wide, standing on `base`; tiles repeat seamlessly.
function cityTile(w: number, base: number): string {
  const rnd = seeded(7)
  const parts: string[] = []
  let x = 4
  let n = 0

  while (true) {
    const bw = 48 + 16 * Math.floor(rnd() * 5)
    const h = 70 + Math.floor(rnd() * 150)

    if (x + bw > w - 4) {
      break
    }
    parts.push(`<rect class="bld" x="${x}" y="${base - h}" width="${bw}" height="${h}"/>`)
    parts.push(`<rect x="${x + 6}" y="${base - h + 10}" width="${bw - 12}" height="${h - 26}" fill="url(#win${n % 3})"/>`)

    if (n % 4 === 1) {
      parts.push(`<rect class="wl wf" x="${x + 9}" y="${base - h + 16}" width="7" height="9"/>`)
    }
    x += bw + 6 + Math.floor(rnd() * 14)
    n++
  }

  return parts.join('')
}

function cloudTile(w: number, top: number, spread: number): string {
  const rnd = seeded(3)

  return [0, 1, 2]
    .map(i => {
      const x = (i / 3) * w + rnd() * w * 0.15
      const y = top + rnd() * spread
      const s = 0.6 + rnd() * 0.7

      return `<g class="cl" transform="translate(${n1(x)},${n1(y)}) scale(${s.toFixed(2)})"><circle cx="40" cy="30" r="26"/><circle cx="75" cy="20" r="32"/><circle cx="112" cy="32" r="24"/><rect x="40" y="30" width="72" height="26" rx="13"/></g>`
    })
    .join('')
}

const tiles = (tile: string, w: number, from: number, to: number) => {
  const out: string[] = []

  for (let x = from; x < to; x += w) {
    out.push(`<g transform="translate(${x},0)">${tile}</g>`)
  }

  return out.join('')
}

// Things along the sidewalk behind the spots: trees, benches, hydrants,
// walls with graffiti. Kept out of the stretch seen at a run's two ends.
function decor(from: number, to: number, seed: number, spans: Array<[number, number]>): string {
  const rnd = seeded(seed)
  const out: string[] = []
  let x = from

  while (x < to) {
    const kind = Math.floor(rnd() * 5)
    const width = kind === 3 ? 220 : 60

    if (spans.some(([a, b]) => x + width > a && x < b)) {
      x += 40
      continue
    }

    if (kind === 0) {
      out.push(`<rect class="trunk" x="${x + 16}" y="${GY - 70}" width="8" height="70"/><circle class="tree" cx="${x + 20}" cy="${GY - 92}" r="30"/><circle class="tree" cx="${x + 4}" cy="${GY - 74}" r="18"/><circle class="tree" cx="${x + 38}" cy="${GY - 76}" r="20"/>`)
    } else if (kind === 1) {
      out.push(`<rect class="bench" x="${x}" y="${GY - 24}" width="60" height="6"/><rect class="bench" x="${x}" y="${GY - 40}" width="60" height="5"/><path class="metal" d="M${x + 6} ${GY - 18}V${GY}M${x + 54} ${GY - 18}V${GY}" stroke-width="3"/>`)
    } else if (kind === 2) {
      out.push(`<rect x="${x}" y="${GY - 26}" width="16" height="26" rx="4" fill="#C0392B"/><rect x="${x - 3}" y="${GY - 18}" width="22" height="5" fill="#A32D2D"/><circle cx="${x + 8}" cy="${GY - 28}" r="6" fill="#A32D2D"/>`)
    } else if (kind === 3) {
      const word = ['ЛИМИТОЕД', 'SKATE', 'CLAUDE', 'ОЛЛИ!', 'ТОКЕНЫ'][Math.floor(rnd() * 5)] as string
      out.push(`<rect class="wall" x="${x}" y="${GY - 80}" width="220" height="80"/><text x="${x + 110}" y="${GY - 28}" text-anchor="middle" class="graf">${word}</text>`)
      x += 160
    }
    x += 140 + Math.floor(rnd() * 140)
  }

  return out.join('')
}

const STREET_CSS = [
  `.ground{fill:#CFC8BA}.curb{stroke:#B4B2A9}.wall{fill:#E2DCD2}.wood{fill:#C9A46B;stroke:#854F0B;stroke-width:1.5px}`,
  `.conc{fill:#BDB8AD}.edge{stroke:#8F8A80;fill:none}.metal{stroke:#888780;fill:none}.fence{fill:#E6DFD1;stroke:#A39C8E;stroke-width:1px}`,
  `.bin{fill:#5F7F5A}.binlid{fill:#4A6646}.trunk{fill:#8A6A48}.tree{fill:#8FBF7A}.bench{fill:#A9774A}`,
  `.graf{font:800 34px sans-serif;fill:#D97757;opacity:0.55}.glow{fill:#FAC775;opacity:0}.bulb{fill:#B4B2A9}`,
  `@media (prefers-color-scheme: dark){.ground{fill:#1C1B19}.curb{stroke:#2C2B28}.wall{fill:#191816}.wood{fill:#8C6E45;stroke:#5A3D10}` +
    `.conc{fill:#3A3936}.edge{stroke:#55534E}.fence{fill:#4A4740;stroke:#2C2A26}.bin{fill:#2F4A2C}.binlid{fill:#243A22}.trunk{fill:#3B2E22}.tree{fill:#1F3A22}.bench{fill:#5A3F26}` +
    `.glow{opacity:0.16}.bulb{fill:#FAC775}.graf{opacity:0.4}}`,
]

type Frame = { viewW: number; rs: number }

function buildRun(c: Combo, fr: Frame): { run: Run; L: number } {
  const run = new Run()
  // nothing ahead of the rider at the start but the lead flat
  run.flat(fr.viewW - fr.rs + 60)

  c.features.forEach((f, i) => {
    const from = run.x
    ride(run, f)
    run.spans.push([from - 40, run.x + 20])
    run.flat(i === c.features.length - 1 ? 40 : 110 + ((i * 37) % 90))
  })
  run.ev.push({ kind: 'big', x: run.x + 40, y: GY - 230, t: run.t + 0.05, text: `КОМБО ×${comboNames(c).length}` })
  run.ev.push({ kind: 'confetti', x: run.x + 60, y: GY - 210, t: run.t })
  // the rider rolls on until the last spot is out of sight, to a lamp's step
  const end = Math.ceil((run.x + Math.max(fr.rs + 120, 1.9 * V)) / LAMP) * LAMP
  run.flat(end - run.x)

  return { run, L: end }
}

export function sceneSvg(combo: Combo, board: Board, cap: Cap, frame: 'pane' | 'backdrop'): { svg: string; total: number } {
  const isPane = frame === 'pane'
  const fr: Frame = isPane ? { viewW: 760, rs: 270 } : { viewW: 1920, rs: 440 }
  const { run, L } = buildRun(combo, fr)
  const { samples, total } = sample(run.segs)
  const T = `${total.toFixed(3)}s`
  const css: string[] = []
  const CT = 640
  const cityK = Math.max(1, Math.round((0.3 * L) / CT))
  const cityPar = (cityK * CT) / L
  const cloudW = fr.viewW
  const cloudPar = cloudW / L

  const camFrames = simplify(samples, s => [s.cam], [0.3])
  const parFrames = (name: string, k: number) =>
    `@keyframes ${name}{${camFrames.map(i => `${pctOf((samples[i] as Sample).t, total)}%{transform:translate(${n1(-((samples[i] as Sample).cam - (samples[0] as Sample).cam) * k)}px,0px)}`).join('')}}`

  css.push(
    channel('pos', samples, total, s => [s.p.x, s.p.y], [0.25, 0.25], ([x, y]) => `transform:translate(${n1(x as number)}px,${n1(y as number)}px)`),
    channel('rot', samples, total, s => [s.p.r], [0.5], ([r]) => `transform:rotate(${n1(r as number)}deg)`),
    channel('flip', samples, total, s => [s.p.sp ?? 0], [0.8], ([sp]) => `transform:rotate(${n1(sp as number)}deg)`),
    channel('scl', samples, total, s => [s.p.s, s.p.sy ?? 1], [0.015, 0.015], ([sx, sy]) => `transform:scale(${(sx as number).toFixed(3)},${(sy as number).toFixed(3)})`),
    channel('board', samples, total, s => [s.p.dy ?? 0, s.p.bx ?? 1, s.p.by ?? 1], [0.2, 0.015, 0.015], ([dy, bx, by]) => `transform:translate(0px,${n1(dy as number)}px) scale(${(bx as number).toFixed(3)},${(by as number).toFixed(3)})`),
    flagKeyframes('spark', samples, total, p => p.spark === true, '1'),
    flagKeyframes('ghost', samples, total, p => p.ghost === true, '0.22'),
    flagKeyframes('speed', samples, total, p => p.speed === true, '0.5'),
    `@keyframes cam{${camFrames.map(i => `${pctOf((samples[i] as Sample).t, total)}%{transform:translate(${n1(-(samples[i] as Sample).cam)}px,0px)}`).join('')}}`,
    parFrames('par', cityPar),
    parFrames('par2', cloudPar),
    `.cam{animation:cam ${T} linear infinite}.par{animation:par ${T} linear infinite}.par2{animation:par2 ${T} linear infinite}`,
    `.pos{animation:pos ${T} linear infinite}.rot{animation:rot ${T} linear infinite}.flip{animation:flip ${T} linear infinite}.scl{animation:scl ${T} linear infinite}.bd{animation:board ${T} linear infinite}`,
    `.g1,.g2{opacity:0}.g1{animation:ghost ${T} linear 0.07s infinite}.g2{animation:ghost ${T} linear 0.14s infinite}`,
    `.g1 .pos,.g1 .rot,.g1 .flip,.g1 .scl,.g1 .bd{animation-delay:0.07s}.g2 .pos,.g2 .rot,.g2 .flip,.g2 .scl,.g2 .bd{animation-delay:0.14s}`,
    `.sp{opacity:0;animation:spark ${T} linear infinite}.spd{opacity:0;animation:speed ${T} linear infinite}`,
    `.fl{animation:fl 0.45s ease-in-out infinite alternate}.fl2{animation:fl 0.45s ease-in-out 0.22s infinite alternate}@keyframes fl{from{opacity:1}to{opacity:0.4}}`,
    `.pp{font:800 24px sans-serif;fill:#D97757;stroke:#2C2C2A;stroke-width:5px;paint-order:stroke;transform-box:fill-box;transform-origin:center;opacity:0}`,
    `.pp.big{font-size:38px;fill:#FAC775}.pp.small{font-size:17px;fill:#FAC775;stroke-width:4px}`,
    `.fx{transform-box:fill-box;transform-origin:center;opacity:0}`,
    `.tk{animation:bob 1.2s ease-in-out infinite alternate}@keyframes bob{from{transform:translate(0px,0px)}to{transform:translate(0px,-6px)}}`,
    ...STREET_CSS,
    ...CITY_CSS,
  )

  if (!isPane) {
    css.push(`.dim{opacity:0.75}@media (prefers-color-scheme: dark){.dim{opacity:0.6}}`)
  }

  const fx: string[] = []
  let fxId = 0
  const popup = (text: string, x: number, y: number, t0: number, cls = '') => {
    const id = `p${fxId++}`
    const long = cls === 'big'
    css.push(
      timeline(id, total, [
        [t0 - 0.02, 'opacity:0;transform:translate(0px,0px) scale(0.4)'],
        [t0, 'opacity:1;transform:translate(0px,0px) scale(1.2)'],
        [t0 + 0.15, 'opacity:1;transform:translate(0px,-6px) scale(1)'],
        [t0 + (long ? 1.4 : 0.9), 'opacity:1;transform:translate(0px,-22px) scale(1)'],
        [t0 + (long ? 1.7 : 1.2), 'opacity:0;transform:translate(0px,-30px) scale(1)'],
      ]),
      `.${id}{animation:${id} ${T} ease-out infinite}`,
    )
    fx.push(`<text class="pp ${cls} ${id}" x="${n1(x)}" y="${n1(Math.max(-40, y))}" text-anchor="middle">${text}</text>`)
  }
  const puff = (x: number, y: number, t0: number) => {
    for (const dx of [-16, 0, 16]) {
      const id = `f${fxId++}`
      css.push(
        timeline(id, total, [
          [t0 - 0.02, 'opacity:0;transform:translate(0px,0px) scale(0.3)'],
          [t0, 'opacity:0.7;transform:translate(0px,0px) scale(0.6)'],
          [t0 + 0.55, `opacity:0;transform:translate(${dx * 1.6}px,-10px) scale(1.9)`],
        ]),
        `.${id}{animation:${id} ${T} ease-out infinite}`,
      )
      fx.push(`<circle class="fx ${id}" cx="${n1(x + dx * 0.4)}" cy="${n1(y - 4)}" r="8" fill="#B4B2A9"/>`)
    }
  }
  const token = (x: number, y: number, t0: number) => {
    const id = `t${fxId++}`
    css.push(
      timeline(id, total, [
        [t0 - 0.02, 'opacity:1;transform:scale(1)'],
        [t0 + 0.06, 'opacity:1;transform:scale(1.7)'],
        [t0 + 0.28, 'opacity:0;transform:scale(0)'],
      ]),
      `.${id}{opacity:1;animation:${id} ${T} ease-out infinite}`,
    )
    fx.push(
      `<g class="tk"><g class="fx ${id}"><circle cx="${n1(x)}" cy="${n1(y)}" r="10" fill="#FAC775" stroke="#BA7517" stroke-width="2"/>` +
        `<path d="M${n1(x)} ${n1(y - 6)}L${n1(x + 5)} ${n1(y)}L${n1(x)} ${n1(y + 6)}L${n1(x - 5)} ${n1(y)}Z" fill="#BA7517"/></g></g>`,
    )

    if (isPane) {
      popup('+1 лимит', x, y - 26, t0 + 0.05, 'small')
    }
  }
  const confetti = (x: number, y: number, t0: number) => {
    const colors = ['#D97757', '#FAC775', '#5DCAA5', '#AFA9EC', '#ED93B1', '#85B7EB']
    const pieces = isPane ? 18 : 10

    for (let i = 0; i < pieces; i++) {
      const id = `c${fxId++}`
      const a = (i / pieces) * 2 * P
      const dist = 70 + (i % 4) * 22
      css.push(
        timeline(id, total, [
          [t0 - 0.02, 'opacity:0;transform:translate(0px,0px) rotate(0deg)'],
          [t0, 'opacity:1;transform:translate(0px,0px) rotate(0deg)'],
          [t0 + 0.5, `opacity:1;transform:translate(${n1(Math.cos(a) * dist)}px,${n1(Math.sin(a) * dist - 30)}px) rotate(${i * 40}deg)`],
          [t0 + 1.3, `opacity:0;transform:translate(${n1(Math.cos(a) * dist * 1.2)}px,${n1(Math.sin(a) * dist + 70)}px) rotate(${i * 40 + 300}deg)`],
        ]),
        `.${id}{animation:${id} ${T} ease-out infinite}`,
      )
      fx.push(`<rect class="fx ${id}" x="${n1(x - 4)}" y="${n1(y - 2)}" width="8" height="4" fill="${colors[i % colors.length]}"/>`)
    }
  }

  for (const e of run.ev) {
    if (e.kind === 'popup') {
      popup(e.text ?? '', e.x, e.y, e.t)
    } else if (e.kind === 'big') {
      popup(e.text ?? '', e.x, e.y, e.t, 'big')
    } else if (e.kind === 'puff') {
      puff(e.x, e.y, e.t)
    } else if (e.kind === 'token') {
      token(e.x, e.y, e.t)
    } else {
      confetti(e.x, e.y, e.t)
    }
  }

  const rider = (extra: string) =>
    `<g class="pos"><g class="rot"><g transform="translate(0,-${CEN})"><g class="flip"><g transform="translate(0,${CEN})"><g class="scl">${extra}</g></g></g></g></g></g>`
  const art = (bcls: string) => `<g transform="scale(${RS})" shape-rendering="crispEdges">${boardArt(board, bcls)}${spiderArt(cap)}</g>`
  const actors =
    `<g class="g2">${rider(art('bd'))}</g><g class="g1">${rider(art('bd'))}</g>` +
    rider(
      `<g class="spd"><path d="M-70 -30H-40M-80 -50H-46M-66 -70H-42" stroke="#B4B2A9" stroke-width="3" stroke-linecap="round"/></g>` +
        `<g class="sp"><path class="fl" d="M-30 -2L-56 -14M-36 0L-66 4M-24 -4L-40 -24M-44 -6L-70 -20" stroke="#EF9F27" stroke-width="3.5" stroke-linecap="round" fill="none"/>` +
        `<path class="fl2" d="M-46 -6L-72 -18M-34 2L-54 10M-28 -6L-50 -30" stroke="#FAC775" stroke-width="3.5" stroke-linecap="round" fill="none"/></g>` +
        art('bd'),
    )

  // the street, in world coordinates
  const left = -fr.rs - LAMP
  const right = L + fr.viewW + LAMP
  const lampXs: number[] = []

  for (let x = Math.floor(left / LAMP) * LAMP + 200; x < right; x += LAMP) {
    lampXs.push(x)
  }
  const joints: string[] = []

  for (let x = Math.floor(left / 80) * 80; x < right; x += 80) {
    joints.push(`M${x} ${GY + 2}v10`)
  }
  const street =
    `<rect class="ground" x="${left}" y="${GY}" width="${right - left}" height="420"/>` +
    `<path class="curb" d="M${left} ${GY + 1}H${right}${joints.join('')}" stroke-width="2"/>` +
    decor(fr.viewW - fr.rs + 140, L - fr.rs - 160, Math.round(L) % 997, run.spans) +
    lamps(lampXs) +
    run.geo.join('')
  const world = `<g class="cam">${street}<g class="dim">${actors}${fx.join('')}</g></g>`
  const defs = `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop class="sk1" offset="0"/><stop class="sk2" offset="1"/></linearGradient>${windowPatterns()}</defs>`

  if (isPane) {
    const { back, sun, css: skyCss } = sky({ x: 0, y: -70, w: 760, h: 450, horizon: GY }, 670, -10, 0.5, T)
    const scene =
      `<style>${[...skyCss, ...css].join('')}</style>${defs}${back}` +
      `<g class="par2">${tiles(cloudTile(cloudW, -50, 90), cloudW, -cloudW, 2 * cloudW + 1)}</g>${sun}` +
      `<g class="par">${tiles(cityTile(CT, GY), CT, -CT, fr.viewW + (cityK + 1) * CT)}</g>` +
      `<g transform="translate(${fr.rs},0)">${world}</g>`

    return { svg: `<svg xmlns="http://www.w3.org/2000/svg" width="760" height="450" viewBox="0 -70 760 450" preserveAspectRatio="xMidYMid meet">${scene}</svg>`, total }
  }

  const { back, sun, css: skyCss } = sky({ x: -400, y: -200, w: 2720, h: 1400, horizon: 1000 }, 1560, 190, 1, T)
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMax slice">` +
    `<style>${[...skyCss, ...css].join('')}</style>${defs}${back}` +
    `<g class="par2">${tiles(cloudTile(cloudW, 60, 300), cloudW, -cloudW, 2 * cloudW + 1)}</g>${sun}` +
    `<g class="par">${tiles(cityTile(CT, 1000), CT, -CT - 400, fr.viewW + (cityK + 1) * CT)}</g>` +
    `<g transform="translate(${fr.rs},660)">${world}</g>` +
    `</svg>`

  return { svg, total }
}
