import { useEffect } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { events } from '@/lib/events'
import { Link } from 'react-router-dom'

export function DashboardPage() {
  const qc = useQueryClient()
  const kpis = useQuery({ queryKey: ['kpis'], queryFn: api.getKPIs })
  const minhas = useQuery({ queryKey: ['minhas'], queryFn: () => api.listTasks({ pageSize: 10 }) })

  useEffect(() => {
    const off1 = events.on('task.created', () => { qc.invalidateQueries({ queryKey: ['kpis'] }); qc.invalidateQueries({ queryKey: ['minhas'] }) })
    const off2 = events.on('task.updated', () => { qc.invalidateQueries({ queryKey: ['kpis'] }); qc.invalidateQueries({ queryKey: ['minhas'] }) })
    return () => { off1(); off2() }
  }, [qc])

  if (kpis.isLoading) return <div>Carregando KPIs...</div>
  if (kpis.isError) return <div className="space-y-2"><p>Erro ao carregar KPIs.</p><button className="border px-3 py-1" onClick={() => kpis.refetch()}>Tentar novamente</button></div>

  return (
    <div className="space-y-6">
      <section className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <KPI label="Tarefas Abertas" value={kpis.data!.abertas} />
        <KPI label="Vencendo Hoje" value={kpis.data!.vencendoHoje} />
        <KPI label="Vencidas" value={kpis.data!.vencidas} />
        <KPI label="Peças Pendentes" value={kpis.data!.pecasPendentes} />
      </section>

      <section>
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-semibold">Minhas Tarefas</h2>
          <Link to="/tarefas" className="text-sm text-blue-600 hover:underline">Ver todas</Link>
        </div>
        {minhas.isLoading ? (
          <div>Carregando...</div>
        ) : minhas.isError ? (
          <div className="space-y-2"><p>Erro ao carregar.</p><button className="border px-3 py-1" onClick={() => minhas.refetch()}>Tentar novamente</button></div>
        ) : minhas.data!.items.length === 0 ? (
          <div className="text-sm text-gray-600">Nenhuma tarefa.</div>
        ) : (
          <ul className="divide-y bg-white border rounded">
            {minhas.data!.items.map(t => (
              <li key={t.id} className="p-3 flex items-center justify-between">
                <div className="space-y-1">
                  <Link to={`/tarefas/${t.id}`} className="font-medium hover:underline">{t.titulo}</Link>
                  <div className="text-xs text-gray-600">Prazo: {new Date(t.prazo).toLocaleDateString()}</div>
                </div>
                <span className={`text-xs px-2 py-1 rounded ${slaColor(t.sla)}`}>{t.sla}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

function KPI({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-white border rounded p-4">
      <div className="text-sm text-gray-600">{label}</div>
      <div className="text-2xl font-semibold">{value}</div>
    </div>
  )
}

function slaColor(s: string) {
  if (s === 'VERDE') return 'bg-green-100 text-green-800'
  if (s === 'AMBAR') return 'bg-amber-100 text-amber-800'
  return 'bg-red-100 text-red-800'
}


