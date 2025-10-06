import { useQuery } from '@tanstack/react-query'
import { api, Task } from '@/lib/api'
import { useState } from 'react'
import { Link } from 'react-router-dom'

export function TasksListPage() {
  const [q, setQ] = useState('')
  const [page, setPage] = useState(1)
  const [sort, setSort] = useState<'prazo' | ''>('')
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['tasks', q, page, sort],
    queryFn: () => api.listTasks({ q, page, pageSize: 10, sort: sort || undefined })
  })

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Buscar por título/processo" className="border rounded px-3 py-2 w-72" />
        <button className="border px-3 py-2 rounded" onClick={()=>{ setPage(1); refetch() }}>Buscar</button>
        <select className="border rounded px-2 py-2" value={sort} onChange={e=> setSort(e.target.value as any)}>
          <option value="">Ordenar</option>
          <option value="prazo">Prazo</option>
        </select>
        <Link to="/tarefas/nova" className="ml-auto px-3 py-2 rounded bg-blue-600 text-white">Nova Tarefa</Link>
      </div>
      {isLoading ? <div>Carregando...</div> : isError ? (
        <div className="space-y-2"><p>Erro ao carregar.</p><button className="border px-3 py-1" onClick={()=>refetch()}>Tentar novamente</button></div>
      ) : (
        <div className="overflow-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left border-b">
                <th className="p-2">Título</th>
                <th className="p-2">Processo</th>
                <th className="p-2">Responsável</th>
                <th className="p-2">Status</th>
                <th className="p-2">Prazo</th>
                <th className="p-2">SLA</th>
                <th className="p-2">Tags</th>
              </tr>
            </thead>
            <tbody>
              {data!.items.map(row => (
                <tr key={row.id} className="border-b hover:bg-gray-50">
                  <td className="p-2"><Link className="text-blue-600 hover:underline" to={`/tarefas/${row.id}`}>{row.titulo}</Link></td>
                  <td className="p-2">{row.processo ?? '-'}</td>
                  <td className="p-2">{row.responsavel?.nome ?? '-'}</td>
                  <td className="p-2">{row.status}</td>
                  <td className="p-2">{new Date(row.prazo).toLocaleDateString()}</td>
                  <td className="p-2"><span className={`text-xs px-2 py-1 rounded ${slaColor(row.sla)}`}>{row.sla}</span></td>
                  <td className="p-2">{row.tags.join(', ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex items-center gap-2 justify-end mt-2">
            <button className="border px-2 py-1 rounded" disabled={page===1} onClick={()=> setPage(p=>p-1)}>Anterior</button>
            <span className="text-sm">Página {page}</span>
            <button className="border px-2 py-1 rounded" disabled={data!.items.length < 10} onClick={()=> setPage(p=>p+1)}>Próxima</button>
          </div>
        </div>
      )}
    </div>
  )
}

function slaColor(s: Task['sla']) {
  if (s === 'VERDE') return 'bg-green-100 text-green-800'
  if (s === 'AMBAR') return 'bg-amber-100 text-amber-800'
  return 'bg-red-100 text-red-800'
}


