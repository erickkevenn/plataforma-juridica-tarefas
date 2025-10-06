import { DndContext, DragEndEvent } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy, arrayMove, useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, Task, TaskStatus } from '@/lib/api'
import { useMemo, useState } from 'react'

const COLUMNS: TaskStatus[] = ['ABERTA','ANDAMENTO','REVISAO','CONCLUIDA']

export function KanbanPage() {
  const qc = useQueryClient()
  const { data, isLoading } = useQuery({ queryKey: ['kanban'], queryFn: () => api.listTasks({ pageSize: 200 }) })
  const [optimistic, setOptimistic] = useState<Record<string, TaskStatus>>({})
  const update = useMutation({
    mutationFn: ({ id, status }: { id: string; status: TaskStatus }) => api.updateTask(id, { status }),
    onError: (_e, vars) => {
      setOptimistic(prev => ({ ...prev, [vars.id]: undefined as any }))
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: ['kanban'] })
    }
  })

  const items = data?.items ?? []
  const byStatus = useMemo(() => {
    const map: Record<TaskStatus, Task[]> = { ABERTA: [], ANDAMENTO: [], REVISAO: [], CONCLUIDA: [] }
    items.forEach(t => map[optimistic[t.id] ?? t.status].push(t))
    return map
  }, [items, optimistic])

  const onDragEnd = (e: DragEndEvent) => {
    const taskId = e.active.id as string
    const dest = e.over?.id as TaskStatus | undefined
    if (!dest || !COLUMNS.includes(dest)) return
    setOptimistic(prev => ({ ...prev, [taskId]: dest }))
    update.mutate({ id: taskId, status: dest })
  }

  if (isLoading) return <div>Carregando...</div>

  return (
    <DndContext onDragEnd={onDragEnd}>
      <div className="grid grid-cols-4 gap-3">
        {COLUMNS.map(col => (
          <div key={col} className="bg-gray-50 border rounded p-2">
            <div className="font-semibold mb-2">{col}</div>
            <SortableContext items={byStatus[col].map(i => i.id)} strategy={verticalListSortingStrategy}>
              <div className="space-y-2 min-h-[120px]">
                {byStatus[col].map(t => <Card key={t.id} task={t} />)}
              </div>
            </SortableContext>
          </div>
        ))}
      </div>
    </DndContext>
  )
}

function Card({ task }: { task: Task }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: task.id })
  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  }
  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners} className="bg-white border rounded p-2 cursor-grab">
      <div className="font-medium text-sm">{task.titulo}</div>
      <div className="text-xs text-gray-600">Prazo: {new Date(task.prazo).toLocaleDateString()}</div>
      <div className="text-xs mt-1"><span className={`px-2 py-0.5 rounded ${slaColor(task.sla)}`}>{task.sla}</span></div>
    </div>
  )
}

function slaColor(s: Task['sla']) {
  if (s === 'VERDE') return 'bg-green-100 text-green-800'
  if (s === 'AMBAR') return 'bg-amber-100 text-amber-800'
  return 'bg-red-100 text-red-800'
}


