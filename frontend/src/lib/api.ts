import { addDays, isBefore } from 'date-fns'
import { v4 as uuid } from 'uuid'
import { events } from './events'

export type SLAStatus = 'VERDE' | 'AMBAR' | 'VERMELHO'
export type TaskStatus = 'ABERTA' | 'ANDAMENTO' | 'REVISAO' | 'CONCLUIDA'

export type Task = {
  id: string
  titulo: string
  processo?: string
  responsavel?: { id: string; nome: string; avatarUrl?: string }
  status: TaskStatus
  prazo: string
  prioridade?: 'baixa' | 'media' | 'alta'
  tags: string[]
  checklist: { id: string; texto: string; feito: boolean }[]
  sla: SLAStatus
  atividade: { id: string; quem: string; oque: string; quando: string }[]
}

const db = {
  tasks: new Map<string, Task>(),
}

function calcSla(prazoIso: string): SLAStatus {
  const now = new Date()
  const prazo = new Date(prazoIso)
  if (isBefore(prazo, now)) return 'VERMELHO'
  const amber = addDays(now, 1)
  if (isBefore(prazo, amber)) return 'AMBAR'
  return 'VERDE'
}

function seed() {
  if (db.tasks.size) return
  for (let i = 0; i < 18; i++) {
    const id = uuid()
    const prazo = addDays(new Date(), (i % 6) - 2).toISOString()
    db.tasks.set(id, {
      id,
      titulo: `Tarefa ${i + 1}`,
      processo: i % 2 === 0 ? `000${i}/2025` : undefined,
      responsavel: { id: 'u1', nome: 'Demo User' },
      status: (['ABERTA', 'ANDAMENTO', 'REVISAO', 'CONCLUIDA'] as TaskStatus[])[i % 4],
      prazo,
      prioridade: (['baixa', 'media', 'alta'] as const)[i % 3],
      tags: i % 3 === 0 ? ['urgente'] : [],
      checklist: [
        { id: uuid(), texto: 'Ler processo', feito: i % 2 === 0 },
        { id: uuid(), texto: 'Rascunho', feito: false },
      ],
      sla: calcSla(prazo),
      atividade: [],
    })
  }
}

seed()

export const api = {
  async getKPIs() {
    await delay(200)
    const tasks = [...db.tasks.values()]
    const abertas = tasks.filter(t => t.status === 'ABERTA').length
    const vencendoHoje = tasks.filter(t => new Date(t.prazo).toDateString() === new Date().toDateString()).length
    const vencidas = tasks.filter(t => new Date(t.prazo) < new Date()).length
    const pecasPendentes = tasks.filter(t => t.tags.includes('peca')).length
    return { abertas, vencendoHoje, vencidas, pecasPendentes }
  },
  async listTasks(params?: { status?: TaskStatus; q?: string; responsavelId?: string; page?: number; pageSize?: number; sort?: string }) {
    await delay(200)
    let tasks = [...db.tasks.values()]
    if (params?.status) tasks = tasks.filter(t => t.status === params.status)
    if (params?.q) tasks = tasks.filter(t => t.titulo.toLowerCase().includes(params.q!.toLowerCase()) || (t.processo ?? '').includes(params.q!))
    const total = tasks.length
    if (params?.sort === 'prazo') tasks.sort((a,b) => a.prazo.localeCompare(b.prazo))
    const page = params?.page ?? 1
    const pageSize = params?.pageSize ?? 10
    const start = (page - 1) * pageSize
    return { items: tasks.slice(start, start + pageSize), total }
  },
  async getTask(id: string) {
    await delay(150)
    const t = db.tasks.get(id)
    if (!t) throw new Error('Not Found')
    return t
  },
  async createTask(input: Omit<Task, 'id' | 'sla' | 'atividade'>) {
    await delay(250)
    const id = uuid()
    const task: Task = { ...input, id, sla: calcSla(input.prazo), atividade: [] }
    db.tasks.set(id, task)
    events.emit('task.created', { id })
    return task
  },
  async updateTask(id: string, patch: Partial<Task>) {
    await delay(200)
    const t = db.tasks.get(id)
    if (!t) throw new Error('Not Found')
    const updated: Task = { ...t, ...patch }
    updated.sla = calcSla(updated.prazo)
    db.tasks.set(id, updated)
    events.emit('task.updated', { id })
    return updated
  },
}

function delay(ms: number) { return new Promise(r => setTimeout(r, ms)) }


