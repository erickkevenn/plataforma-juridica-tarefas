import { createBrowserRouter, redirect } from 'react-router-dom'
import { AppLayout } from './ui/AppLayout'
import { LoginPage } from './views/LoginPage'
import { DashboardPage } from './views/DashboardPage'
import { KanbanPage } from './views/KanbanPage'
import { TasksListPage } from './views/TasksListPage'
import { TaskCreatePage } from './views/TaskCreatePage'
import { TaskDetailPage } from './views/TaskDetailPage'
import { CalendarPage } from './views/CalendarPage'
import { NotificationsPage } from './views/NotificationsPage'
import { AdminPage } from './views/AdminPage'
import { useAuthStore } from './stores/authStore'

function requireAuth() {
  const isAuthenticated = useAuthStore.getState().isAuthenticated
  if (!isAuthenticated) {
    throw redirect('/login')
  }
  return null
}

export const router = createBrowserRouter([
  {
    path: '/',
    loader: () => redirect('/dashboard'),
  },
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/',
    element: <AppLayout />,
    loader: requireAuth,
    children: [
      { path: 'dashboard', element: <DashboardPage /> },
      { path: 'kanban', element: <KanbanPage /> },
      { path: 'tarefas', element: <TasksListPage /> },
      { path: 'tarefas/nova', element: <TaskCreatePage /> },
      { path: 'tarefas/:id', element: <TaskDetailPage /> },
      { path: 'calendario', element: <CalendarPage /> },
      { path: 'notificacoes', element: <NotificationsPage /> },
      { path: 'admin', element: <AdminPage /> },
    ],
  },
])


