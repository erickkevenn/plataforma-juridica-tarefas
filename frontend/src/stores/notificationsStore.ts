import { create } from 'zustand'

export type NotificationItem = {
  id: string
  title: string
  read: boolean
  target: string
  createdAt: number
}

type State = {
  items: NotificationItem[]
  unreadCount: number
  add: (n: NotificationItem) => void
  markRead: (id: string) => void
  markAllRead: () => void
}

export const useNotificationsStore = create<State>((set, get) => ({
  items: [],
  unreadCount: 0,
  add(n) {
    set({ items: [n, ...get().items], unreadCount: get().unreadCount + (n.read ? 0 : 1) })
  },
  markRead(id) {
    const items = get().items.map(i => i.id === id ? { ...i, read: true } : i)
    set({ items, unreadCount: items.filter(i => !i.read).length })
  },
  markAllRead() {
    const items = get().items.map(i => ({ ...i, read: true }))
    set({ items, unreadCount: 0 })
  }
}))


