export type EventCallback<T> = (payload: T) => void

export class EventBus<Events extends object> {
  private listeners: { [K in keyof Events]?: Set<EventCallback<Events[K]>> } = {}

  subscribe<K extends keyof Events>(type: K, cb: EventCallback<Events[K]>) {
    if (!this.listeners[type]) this.listeners[type] = new Set()
    this.listeners[type]!.add(cb)
    return () => {
      this.listeners[type]!.delete(cb)
    }
  }

  publish<K extends keyof Events>(type: K, payload: Events[K]) {
    const subs = this.listeners[type]
    if (!subs) return
    for (const cb of subs) cb(payload)
  }
}

