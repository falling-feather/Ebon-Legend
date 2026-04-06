import { useEffect, useRef, useState } from 'react'
import './notifications.css'

export interface NotificationMessage {
  id: number
  text: string
}

let nextId = 1

export class NotificationManager {
  private queues: Record<string, string[]> = {}
  private listeners: Set<() => void> = new Set()
  private messages: NotificationMessage[] = []
  private activeModule: string = ''

  setActiveModule(mod: string) {
    this.activeModule = mod
  }

  notify(module: string, text: string, noQueue = false) {
    if (module && module !== this.activeModule && !noQueue) {
      if (!this.queues[module]) this.queues[module] = []
      this.queues[module].push(text)
      return
    }
    this.printMessage(text)
  }

  printMessage(text: string) {
    this.messages = [{ id: nextId++, text }, ...this.messages]
    if (this.messages.length > 30) {
      this.messages = this.messages.slice(0, 30)
    }
    this.emit()
  }

  printQueue(module: string) {
    const q = this.queues[module]
    if (!q || q.length === 0) return
    for (const text of q) {
      this.printMessage(text)
    }
    this.queues[module] = []
  }

  getMessages(): NotificationMessage[] {
    return this.messages
  }

  subscribe(cb: () => void) {
    this.listeners.add(cb)
    return () => {
      this.listeners.delete(cb)
    }
  }

  private emit() {
    for (const cb of this.listeners) cb()
  }
}

export function Notifications(props: { manager: NotificationManager }) {
  const { manager } = props
  const [, setTick] = useState(0)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    return manager.subscribe(() => setTick((t) => t + 1))
  }, [manager])

  const messages = manager.getMessages()

  return (
    <div className="notifications" ref={containerRef}>
      {messages.map((msg) => (
        <div key={msg.id} className="notification">
          {msg.text}
        </div>
      ))}
      <div className="notifyGradient" />
    </div>
  )
}
