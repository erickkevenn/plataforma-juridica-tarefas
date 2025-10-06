import { useNotificationsStore } from '@/stores/notificationsStore'
import { useNavigate } from 'react-router-dom'

export function NotificationsPage() {
  const { items, markRead, markAllRead } = useNotificationsStore()
  const navigate = useNavigate()
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h1 className="font-semibold">Notificações</h1>
        <button className="border px-3 py-1 rounded" onClick={() => markAllRead()}>Marcar todas como lidas</button>
      </div>
      <ul className="bg-white border rounded divide-y">
        {items.length === 0 ? (
          <li className="p-3 text-sm text-gray-600">Sem notificações.</li>
        ) : items.map(n => (
          <li key={n.id} className="p-3 flex items-center justify-between">
            <div>
              <div className="font-medium">{n.title}</div>
              <div className="text-xs text-gray-600">{new Date(n.createdAt).toLocaleString()}</div>
            </div>
            <div className="flex items-center gap-2">
              {!n.read && <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">Novo</span>}
              <button className="border px-2 py-1 rounded" onClick={() => { markRead(n.id); if (n.target) navigate(n.target) }}>Abrir</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}


