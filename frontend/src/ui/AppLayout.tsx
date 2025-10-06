import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'
import { useNotificationsStore } from '@/stores/notificationsStore'

export function AppLayout() {
  const navigate = useNavigate()
  const logout = useAuthStore(s => s.logout)
  const unread = useNotificationsStore(s => s.unreadCount)

  return (
    <div className="h-full grid grid-cols-[240px_1fr] grid-rows-[56px_1fr]">
      <header className="col-span-2 h-14 border-b flex items-center justify-between px-4 bg-white">
        <div className="font-semibold">Coord Tarefas Jurídicas</div>
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/notificacoes')}
            className="relative px-3 py-1 rounded hover:bg-gray-100"
            aria-label="Abrir notificações"
          >
            Notificações
            {unread > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs rounded-full px-1">
                {unread}
              </span>
            )}
          </button>
          <button onClick={() => { logout(); navigate('/login') }} className="px-3 py-1 rounded border">
            Sair
          </button>
        </div>
      </header>
      <aside className="border-r bg-gray-50 p-3">
        <nav className="flex flex-col gap-1">
          <NavLink to="/dashboard" className={({isActive}) => `px-3 py-2 rounded ${isActive ? 'bg-gray-200' : 'hover:bg-gray-100'}`}>Dashboard</NavLink>
          <NavLink to="/kanban" className={({isActive}) => `px-3 py-2 rounded ${isActive ? 'bg-gray-200' : 'hover:bg-gray-100'}`}>Kanban</NavLink>
          <NavLink to="/tarefas" className={({isActive}) => `px-3 py-2 rounded ${isActive ? 'bg-gray-200' : 'hover:bg-gray-100'}`}>Tarefas</NavLink>
          <NavLink to="/calendario" className={({isActive}) => `px-3 py-2 rounded ${isActive ? 'bg-gray-200' : 'hover:bg-gray-100'}`}>Calendário</NavLink>
          <NavLink to="/admin" className={({isActive}) => `px-3 py-2 rounded ${isActive ? 'bg-gray-200' : 'hover:bg-gray-100'}`}>Admin</NavLink>
        </nav>
      </aside>
      <main className="p-4 overflow-auto">
        <Outlet />
      </main>
    </div>
  )
}


