import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'
import { useState } from 'react'

type FormData = { email: string; password: string; remember: boolean }

export function LoginPage() {
  const navigate = useNavigate()
  const login = useAuthStore(s => s.login)
  const lockUntil = useAuthStore(s => s.lockUntil)
  const { register, handleSubmit, formState: { errors }, setError } = useForm<FormData>({
    defaultValues: { email: '', password: '', remember: false }
  })
  const [loading, setLoading] = useState(false)

  const onSubmit = handleSubmit(async (data) => {
    setLoading(true)
    try {
      await login(data.email, data.password, data.remember)
      navigate('/dashboard')
    } catch (e: any) {
      if (e?.message === 'LOCKED') {
        setError('password', { type: 'manual', message: 'Acesso bloqueado temporariamente.' })
      } else {
        setError('password', { type: 'manual', message: 'Credenciais inválidas.' })
      }
    } finally {
      setLoading(false)
    }
  })

  const locked = lockUntil && Date.now() < lockUntil

  return (
    <div className="min-h-full grid place-items-center p-4">
      <form onSubmit={onSubmit} className="w-full max-w-sm bg-white border rounded p-6 space-y-4" aria-busy={loading}>
        <h1 className="text-lg font-semibold">Entrar</h1>
        <div className="space-y-1">
          <label htmlFor="email" className="text-sm">E-mail</label>
          <input id="email" type="email" className="w-full border rounded px-3 py-2" autoFocus
                 aria-invalid={!!errors.email}
                 {...register('email', { required: 'Informe o e-mail.' })}
          />
          {errors.email && <p className="text-sm text-red-600" role="alert">{errors.email.message}</p>}
        </div>
        <div className="space-y-1">
          <label htmlFor="password" className="text-sm">Senha</label>
          <input id="password" type="password" className="w-full border rounded px-3 py-2"
                 {...register('password', { required: 'Informe a senha.' })}
          />
          {errors.password && <p className="text-sm text-red-600" role="alert">{errors.password.message}</p>}
        </div>
        <div className="flex items-center justify-between">
          <label className="inline-flex items-center gap-2 text-sm">
            <input type="checkbox" {...register('remember')} />
            Lembrar-me
          </label>
          <a className="text-sm text-blue-600 hover:underline" href="#">Recuperar senha</a>
        </div>
        <button type="submit" disabled={loading || !!locked} className="w-full py-2 rounded bg-blue-600 text-white disabled:opacity-50">
          {loading ? 'Carregando...' : locked ? 'Bloqueado' : 'Entrar'}
        </button>
      </form>
    </div>
  )
}


