'use client'
export const dynamic = 'force-dynamic'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase'

export default function AuthPage() {
  const router = useRouter()
  const supabase = createClient()
  const [modo, setModo] = useState<'login' | 'registro'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState('')
  const [ok, setOk] = useState(false)

  const submit = async () => {
    if (!email || !password) { setMsg('Completá email y contraseña'); return }
    setLoading(true); setMsg('')
    try {
      if (modo === 'login') {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) { setMsg(error.message === 'Invalid login credentials' ? 'Email o contraseña incorrectos' : error.message); return }
        router.push('/dashboard')
      } else {
        const { error } = await supabase.auth.signUp({ email, password })
        if (error) { setMsg(error.message); return }
        setOk(true)
        setMsg('¡Listo! Revisá tu email para confirmar la cuenta.')
      }
    } finally { setLoading(false) }
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm animate-fadein">

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-3">
            <span className="w-2 h-2 rounded-sm bg-lime" />
            <span className="mono text-sm font-semibold text-lime tracking-wider">DROPFLOW</span>
          </div>
          <p className="text-soft text-sm">
            {modo === 'login' ? 'Bienvenido de nuevo' : 'Crear cuenta — es gratis'}
          </p>
        </div>

        <div className="card p-6">
          {/* Toggle */}
          <div className="flex rounded-lg overflow-hidden border border-dim mb-5">
            {(['login', 'registro'] as const).map(m => (
              <button
                key={m}
                onClick={() => { setModo(m); setMsg('') }}
                className={`flex-1 py-2 text-xs font-semibold transition-all ${
                  modo === m ? 'bg-dim text-white' : 'text-muted hover:text-soft'
                }`}
              >
                {m === 'login' ? 'Iniciar sesión' : 'Registrarse'}
              </button>
            ))}
          </div>

          {/* Campos */}
          <div className="space-y-3">
            <div>
              <label className="text-soft text-xs block mb-1.5">Email</label>
              <input
                type="email" value={email} onChange={e => setEmail(e.target.value)}
                placeholder="vos@email.com"
                className="input w-full px-3 py-2.5 text-sm"
                onKeyDown={e => e.key === 'Enter' && submit()}
              />
            </div>
            <div>
              <label className="text-soft text-xs block mb-1.5">Contraseña</label>
              <input
                type="password" value={password} onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                className="input w-full px-3 py-2.5 text-sm"
                onKeyDown={e => e.key === 'Enter' && submit()}
              />
            </div>
          </div>

          {msg && (
            <p className={`text-xs mt-3 px-3 py-2 rounded-lg ${ok ? 'bg-neon/10 text-neon' : 'bg-red-500/10 text-red-400'}`}>
              {msg}
            </p>
          )}

          <button
            onClick={submit} disabled={loading}
            className="btn-lime w-full py-2.5 text-sm mt-4"
          >
            {loading ? 'Cargando...' : modo === 'login' ? 'Entrar →' : 'Crear cuenta →'}
          </button>

          {modo === 'registro' && (
            <p className="text-muted text-[11px] text-center mt-3">
              Al registrarte aceptás los términos de uso.
            </p>
          )}
        </div>

      </div>
    </main>
  )
}
