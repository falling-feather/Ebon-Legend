import { describe, expect, it, vi } from 'vitest'
import { TickScheduler } from './TickScheduler'

describe('TickScheduler', () => {
  it('catches up ticks (bounded)', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-01-01T00:00:00.000Z'))

    const scheduler = new TickScheduler(1000, 3)
    const calls: number[] = []
    scheduler.start((tickCount) => calls.push(tickCount))

    // Jump 10 seconds; maxCatchUpTicks=3 so each interval should emit at most 3.
    vi.setSystemTime(new Date('2026-01-01T00:00:10.000Z'))
    vi.advanceTimersByTime(1000)

    expect(calls.length).toBeGreaterThan(0)
    expect(calls[0]).toBe(3)

    scheduler.stop()
    vi.useRealTimers()
  })
})

