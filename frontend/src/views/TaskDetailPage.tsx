import { useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, Task } from '@/lib/api'
import { useEffect, useMemo, useState } from 'react'

export function TaskDetailPage() {
  const { id } = useParams()
  const qc = useQueryClient()
  const { data: task, isLoading, isError } = useQuery({ queryKey: ['task', id], queryFn: () => api.getTask(id!) })
  const [draft, setDraft] = useState<Task | null>(null)
  const update = useMutation({
    mutationFn: (patch: Partial<Task>) => api.updateTask(id!, patch),
    onSuccess: (t) => {
      qc.setQueryData(['task', id], t)
    }
  })

  useEffect(() => { if (task) setDraft(task) }, [task])

  if (isLoading) return <div>Carregando...</div>
  if (isError || !task) return <div>Erro ao carregar.</div>

  const changed = JSON.stringify(task) !== JSON.stringify(draft)

  return (
    <div className="space-y-6">
      <section className="bg-white border rounded p-4 space-y-3">
        <div className="flex items-center gap-2">
          <input className="text-xl font-semibold flex-1 border rounded px-2 py-1"
                 value={draft!.titulo}
                 onChange={e => setDraft(d => ({ ...(d as Task), titulo: e.target.value }))}
          />
          <select className="border rounded px-2 py-1" value={draft!.status}
                  onChange={e => setDraft(d => ({ ...(d as Task), status: e.target.value as Task['status'] }))}>
            <option>ABERTA</option>
            <option>ANDAMENTO</option>
            <option>REVISAO</option>
            <option>CONCLUIDA</option>
          </select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm text-gray-600">Prioridade</label>
            <select className="w-full border rounded px-2 py-1" value={draft!.prioridade ?? ''}
                    onChange={e => setDraft(d => ({ ...(d as Task), prioridade: (e.target.value || undefined) as any }))}>
              <option value="">-</option>
              <option value="baixa">Baixa</option>
              <option value="media">Média</option>
              <option value="alta">Alta</option>
            </select>
          </div>
          <div>
            <label className="block text-sm text-gray-600">Prazo</label>
            <input type="date" className="w-full border rounded px-2 py-1"
                   value={toInputDate(draft!.prazo)}
                   onChange={e => setDraft(d => ({ ...(d as Task), prazo: toISODate(e.target.value) }))}
            />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={`text-xs px-2 py-1 rounded ${slaColor(draft!.sla)}`}>SLA {draft!.sla}</span>
          {changed && (
            <>
              <button className="px-3 py-1 border rounded" onClick={() => setDraft(task)}>Cancelar</button>
              <button className="px-3 py-1 rounded bg-blue-600 text-white" onClick={() => update.mutate(draft!)}>Salvar</button>
            </>
          )}
        </div>
      </section>

      <Checklist task={draft!} setTask={setDraft} onSave={() => update.mutate(draft!)} />

      <section className="bg-white border rounded p-4">
        <h2 className="font-semibold mb-2">Atividades</h2>
        <ul className="text-sm text-gray-700 space-y-1">
          {task.atividade.length === 0 ? <li>Nenhuma atividade.</li> : task.atividade.map(a => (
            <li key={a.id}>{a.quem} {a.oque} em {new Date(a.quando).toLocaleString()}</li>
          ))}
        </ul>
      </section>
    </div>
  )
}

function Checklist({ task, setTask, onSave }: { task: Task; setTask: (u: (t: Task) => Task) => void; onSave: () => void }) {
  return (
    <section className="bg-white border rounded p-4">
      <div className="flex items-center justify-between mb-2">
        <h2 className="font-semibold">Checklist</h2>
        <div className="text-sm text-gray-600">{Math.round((task.checklist.filter(i=>i.feito).length / Math.max(1, task.checklist.length)) * 100)}%</div>
      </div>
      <ul className="space-y-2">
        {task.checklist.map(i => (
          <li key={i.id} className="flex items-center gap-2">
            <input type="checkbox" checked={i.feito} onChange={() => setTask(t => ({ ...t, checklist: t.checklist.map(ci => ci.id === i.id ? { ...ci, feito: !ci.feito } : ci) }))} />
            <span>{i.texto}</span>
          </li>
        ))}
      </ul>
      <div className="mt-2">
        <button className="px-3 py-1 rounded bg-blue-600 text-white" onClick={onSave}>Salvar</button>
      </div>
    </section>
  )
}

function toInputDate(iso: string) {
  const d = new Date(iso)
  const yyyy = d.getFullYear()
  const mm = String(d.getMonth()+1).padStart(2,'0')
  const dd = String(d.getDate()).padStart(2,'0')
  return `${yyyy}-${mm}-${dd}`
}
function toISODate(input: string) { return new Date(input).toISOString() }
function slaColor(s: Task['sla']) {
  if (s === 'VERDE') return 'bg-green-100 text-green-800'
  if (s === 'AMBAR') return 'bg-amber-100 text-amber-800'
  return 'bg-red-100 text-red-800'
}


