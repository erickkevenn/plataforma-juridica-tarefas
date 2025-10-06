type EventHandler<T> = (payload: T) => void

class EventBus {
  private listeners = new Map<string, Set<EventHandler<any>>>()
  on<T>(type: string, handler: EventHandler<T>) {
    if (!this.listeners.has(type)) this.listeners.set(type, new Set())
    this.listeners.get(type)!.add(handler as EventHandler<any>)
    return () => this.off(type, handler)
  }
  off<T>(type: string, handler: EventHandler<T>) {
    this.listeners.get(type)?.delete(handler as EventHandler<any>)
  }
  emit<T>(type: string, payload: T) {
    this.listeners.get(type)?.forEach(h => h(payload))
  }
}

export const events = new EventBus()
export type TaskEvents =
  | { type: 'task.created'; payload: { id: string } }
  | { type: 'task.updated'; payload: { id: string } }


