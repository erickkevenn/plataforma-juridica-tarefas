import { useQuery } from '@tanstack/react-query'
import { api, Task } from '@/lib/api'
import { addDays, startOfWeek } from 'date-fns'

export function CalendarPage() {
  const { data } = useQuery({ queryKey: ['calendar'], queryFn: () => api.listTasks({ pageSize: 100 }) })
  const tasks = data?.items ?? []
  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 })
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))
  return (
    <div className="space-y-3">
      <h1 className="font-semibold">Calendário (Semana)</h1>
      <div className="grid grid-cols-7 gap-2">
        {days.map(day => (
          <div key={day.toISOString()} className="bg-white border rounded p-2 min-h-[140px]">
            <div className="text-xs text-gray-600 mb-1">{day.toLocaleDateString()}</div>
            <ul className="space-y-1">
              {tasks.filter(t => new Date(t.prazo).toDateString() === day.toDateString()).map(t => (
                <li key={t.id} className={`text-xs px-2 py-1 rounded ${slaColor(t.sla)}`}>{t.titulo}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  )
}

function slaColor(s: Task['sla']) {
  if (s === 'VERDE') return 'bg-green-100 text-green-800'
  if (s === 'AMBAR') return 'bg-amber-100 text-amber-800'
  return 'bg-red-100 text-red-800'
}


