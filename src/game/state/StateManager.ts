import type { GameState } from '../types'
import { EventBus } from '../events/EventBus'
import type { GameEvents } from '../events/gameEvents'

type PathSegment = string | number

function parseStatePath(input: string): PathSegment[] {
  const s = input.trim()
  if (!s) return []

  const segments: PathSegment[] = []
  let i = 0
  let buf = ''

  const pushBuf = () => {
    if (buf.length > 0) {
      segments.push(buf)
      buf = ''
    }
  }

  while (i < s.length) {
    const ch = s[i]
    if (ch === '.') {
      pushBuf()
      i++
      continue
    }
    if (ch === '[') {
      pushBuf()
      i++

      // skip whitespace
      while (s[i] === ' ' || s[i] === '\t') i++

      // quoted key: ["wood"] or ['wood']
      const quote = s[i] === '"' || s[i] === "'" ? s[i] : null
      if (quote) {
        i++
        let key = ''
        while (i < s.length && s[i] !== quote) {
          key += s[i]
          i++
        }
        // skip closing quote
        if (s[i] === quote) i++
        // skip optional whitespace then ']'
        while (s[i] === ' ' || s[i] === '\t') i++
        if (s[i] === ']') i++
        segments.push(key)
        continue
      }

      // numeric index: [0]
      let numBuf = ''
      while (i < s.length && s[i] !== ']') {
        const c = s[i]
        if (c >= '0' && c <= '9') numBuf += c
        i++
      }
      if (s[i] === ']') i++
      segments.push(numBuf.length ? Number(numBuf) : '')
      continue
    }

    buf += ch
    i++
  }

  pushBuf()
  return segments
}

function getCategory(statePath: string): string {
  const trimmed = statePath.trim()
  if (!trimmed) return 'all'
  const dot = trimmed.indexOf('.')
  const br = trimmed.indexOf('[')
  const cutoff = [dot, br].filter((x) => x !== -1).sort((a, b) => a - b)[0]
  if (cutoff === undefined) return trimmed
  return trimmed.slice(0, cutoff)
}

function isStoresPath(statePath: string): boolean {
  return getCategory(statePath) === 'stores'
}

function clampNumber(n: number, min: number, max: number) {
  if (Number.isNaN(n)) return min
  return Math.max(min, Math.min(max, n))
}

export class StateManager {
  private state: GameState
  private readonly bus: EventBus<GameEvents>
  private readonly requestSave: () => void

  readonly MAX_STORE: number

  constructor(args: {
    initialState: GameState
    bus: EventBus<GameEvents>
    requestSave: () => void
    maxStore?: number
  }) {
    this.state = args.initialState
    this.bus = args.bus
    this.requestSave = args.requestSave
    this.MAX_STORE = args.maxStore ?? 99999999999999
  }

  getState(): GameState {
    return this.state
  }

  setState(next: GameState) {
    this.state = next
  }

  get(path: string, requestZero = false): unknown {
    const segments = parseStatePath(path)
    if (segments.length === 0) return requestZero ? 0 : undefined

    let cur: unknown = this.state
    for (const seg of segments) {
      if (cur === null || cur === undefined) {
        return requestZero ? 0 : undefined
      }
      if (typeof seg === 'number') {
        if (!Array.isArray(cur)) return requestZero ? 0 : undefined
        cur = cur[seg]
      } else {
        if (typeof cur !== 'object') return requestZero ? 0 : undefined
        cur = (cur as Record<string, unknown>)[seg]
      }
    }

    if ((cur === undefined || cur === null) && requestZero) return 0
    return cur
  }

  set(path: string, value: unknown, noEvent = false) {
    const segments = parseStatePath(path)
    if (segments.length === 0) return

    let cur: Record<string, unknown> | unknown[] = this.state as unknown as Record<
      string,
      unknown
    >

    for (let i = 0; i < segments.length - 1; i++) {
      const seg = segments[i]
      const nextSeg = segments[i + 1]

      let existing: unknown
      if (typeof seg === 'number') {
        if (!Array.isArray(cur)) existing = undefined
        else existing = cur[seg]
      } else {
        if (cur === null || typeof cur !== 'object' || Array.isArray(cur)) existing = undefined
        else existing = (cur as Record<string, unknown>)[seg]
      }

      if (existing === undefined || existing === null) {
        // Decide parent container type for better ergonomics.
        const created: unknown[] | Record<string, unknown> =
          typeof nextSeg === 'number' && Number.isInteger(nextSeg) ? [] : {}

        if (typeof seg === 'number') {
          if (!Array.isArray(cur)) throw new Error(`State path mismatch at ${path}`)
          ;(cur as unknown[])[seg] = created
        } else {
          ;(cur as Record<string, unknown>)[seg] = created
        }
      }

      cur = (typeof seg === 'number'
        ? (cur as unknown[])[seg]
        : (cur as Record<string, unknown>)[seg]) as unknown[] | Record<string, unknown>
    }

    const last = segments[segments.length - 1]
    let nextValue: unknown = value

    if (isStoresPath(path) && typeof nextValue === 'number') {
      nextValue = clampNumber(nextValue, 0, this.MAX_STORE)
    }

    if (typeof last === 'number') {
      if (!Array.isArray(cur)) throw new Error(`State path mismatch at ${path}`)
      ;(cur as unknown[])[last] = nextValue
    } else {
      ;(cur as Record<string, unknown>)[last] = nextValue
    }

    if (!noEvent) {
      this.requestSave()
      this.bus.publish('stateUpdate', {
        category: getCategory(path),
        statePath: path,
      })
    }
  }

  setM(parentPath: string, list: Record<string, unknown>, noEvent = false) {
    // Example: setM('stores', { wood: 3, meat: 2 })
    for (const k of Object.keys(list)) {
      this.set(`${parentPath}["${k}"]`, list[k], noEvent)
    }
    if (!noEvent) {
      this.requestSave()
      this.bus.publish('stateUpdate', {
        category: getCategory(parentPath),
        statePath: parentPath,
      })
    }
  }

  add(path: string, delta: number, noEvent = false) {
    const old = this.get(path, true)
    const oldNum = typeof old === 'number' ? old : 0
    const next = oldNum + delta
    this.set(path, next, noEvent)
  }

  addM(parentPath: string, list: Record<string, number>, noEvent = false) {
    for (const k of Object.keys(list)) {
      this.add(`${parentPath}["${k}"]`, list[k], true)
    }

    if (!noEvent) {
      this.requestSave()
      this.bus.publish('stateUpdate', {
        category: getCategory(parentPath),
        statePath: parentPath,
      })
    }
  }
}

