import { useForm } from 'react-hook-form'
import { api, TaskStatus } from '@/lib/api'
import { useNavigate } from 'react-router-dom'

type Form = {
  titulo: string
  descricao?: string
  processo?: string
  responsavelNome?: string
  prazo: string
  prioridade?: 'baixa' | 'media' | 'alta'
  tags?: string
}

export function TaskCreatePage() {
  const navigate = useNavigate()
  const { register, handleSubmit, formState: { errors, isDirty }, watch } = useForm<Form>({
    defaultValues: { titulo: '', prazo: '' }
  })

  const onSubmit = handleSubmit(async (data) => {
    const prazoDate = new Date(data.prazo)
    if (Number.isNaN(prazoDate.getTime()) || prazoDate < new Date()) {
      alert('Prazo deve ser no futuro')
      return
    }
    const created = await api.createTask({
      titulo: data.titulo,
      processo: data.processo,
      responsavel: data.responsavelNome ? { id: 'u1', nome: data.responsavelNome } : undefined,
      status: 'ABERTA',
      prazo: prazoDate.toISOString(),
      prioridade: data.prioridade,
      tags: data.tags ? data.tags.split(',').map(t=>t.trim()).filter(Boolean) : [],
      checklist: [],
    })
    alert('Tarefa criada!')
    navigate(`/tarefas/${created.id}`)
  })

  const onBeforeUnload = (e: BeforeUnloadEvent) => {
    if (isDirty) { e.preventDefault(); e.returnValue = '' }
  }

  return (
    <div className="max-w-2xl">
      <form onSubmit={onSubmit} className="bg-white border rounded p-4 space-y-3">
        <div>
          <label className="block text-sm mb-1">Título*</label>
          <input className="w-full border rounded px-3 py-2" {...register('titulo', { required: 'Obrigatório' })} />
          {errors.titulo && <p className="text-sm text-red-600">{errors.titulo.message}</p>}
        </div>
        <div>
          <label className="block text-sm mb-1">Processo</label>
          <input className="w-full border rounded px-3 py-2" {...register('processo')} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm mb-1">Responsável</label>
            <input className="w-full border rounded px-3 py-2" {...register('responsavelNome')} />
          </div>
          <div>
            <label className="block text-sm mb-1">Prazo*</label>
            <input type="date" className="w-full border rounded px-3 py-2" {...register('prazo', { required: 'Obrigatório' })} />
            {errors.prazo && <p className="text-sm text-red-600">{errors.prazo.message}</p>}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm mb-1">Prioridade</label>
            <select className="w-full border rounded px-3 py-2" {...register('prioridade')}>
              <option value="">-</option>
              <option value="baixa">Baixa</option>
              <option value="media">Média</option>
              <option value="alta">Alta</option>
            </select>
          </div>
          <div>
            <label className="block text-sm mb-1">Tags (separadas por vírgula)</label>
            <input className="w-full border rounded px-3 py-2" {...register('tags')} />
          </div>
        </div>
        <div className="flex gap-2 justify-end">
          <button type="button" className="border px-3 py-2 rounded" onClick={() => { if (!isDirty || confirm('Descartar alterações?')) history.back() }}>Cancelar</button>
          <button type="submit" className="bg-blue-600 text-white px-3 py-2 rounded">Criar</button>
        </div>
      </form>
    </div>
  )
}


