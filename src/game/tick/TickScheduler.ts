export type TickHandler = (tickCount: number) => void

export class TickScheduler {
  private timer: ReturnType<typeof window.setInterval> | null = null
  private lastMs: number | null = null
  private readonly tickMs: number
  private readonly maxCatchUpTicks: number

  constructor(
    tickMs: number = 1000,
    maxCatchUpTicks: number = 30,
  ) {
    this.tickMs = tickMs
    this.maxCatchUpTicks = maxCatchUpTicks
  }

  start(handler: TickHandler) {
    if (this.timer) return

    this.lastMs = Date.now()
    this.timer = window.setInterval(() => {
      if (this.lastMs === null) this.lastMs = Date.now()

      const now = Date.now()
      const elapsed = now - this.lastMs
      if (elapsed < this.tickMs) return

      const tickCount = Math.min(
        this.maxCatchUpTicks,
        Math.floor(elapsed / this.tickMs),
      )

      this.lastMs += tickCount * this.tickMs
      handler(tickCount)
    }, this.tickMs)
  }

  stop() {
    if (!this.timer) return
    window.clearInterval(this.timer)
    this.timer = null
    this.lastMs = null
  }
}

