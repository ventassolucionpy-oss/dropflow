'use client'
export const dynamic = 'force-dynamic'
import { useState, useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Navbar from '@/components/Navbar'
import { createClient } from '@/lib/supabase'

const ANGULOS = [
  { id: 'dolor',       label: 'Dolor',          desc: 'Problema que el producto resuelve',     emoji: '😣' },
  { id: 'precio',      label: 'Precio',          desc: 'Accesible, oferta, vs alternativas',    emoji: '💰' },
  { id: 'curiosidad',  label: 'Curiosidad',      desc: 'Algo sorprendente del producto',         emoji: '🤔' },
  { id: 'social',      label: 'Prueba social',   desc: 'Otros lo usan, vecinos, amigos',        emoji: '👥' },
  { id: 'urgencia',    label: 'Urgencia',        desc: 'Stock limitado, tiempo limitado',        emoji: '⏳' },
  { id: 'aspiracion',  label: 'Aspiracional',    desc: 'El resultado deseado, la transformación',emoji: '✨' },
]

type CopyGenerado = {
  id?: string
  angulo: string
  hook: string
  cuerpo: string
  cta: string
  emoji_set: string
  notas?: string
  estado?: string
}

type Producto = {
  id: string
  nombre: string
  categoria: string
  precio_venta: number
  margen_bruto: number
}

function CopiesContent() {
  const params = useSearchParams()
  const supabase = createClient()

  const [productos, setProductos]       = useState<Producto[]>([])
  const [productoId, setProductoId]     = useState('')
  const [productoNombre, setProductoNombre] = useState(params.get('producto') || '')
  const [categoria, setCategoria]       = useState(params.get('categoria') || '')
  const [precioVenta, setPrecioVenta]   = useState(params.get('precio') || '')
  const [margenPct, setMargenPct]       = useState(params.get('margen') || '')
  const [angulo, setAngulo]             = useState('')
  const [loading, setLoading]           = useState(false)
  const [copiesGuardados, setCopiesGuardados] = useState<CopyGenerado[]>([])
  const [copyActual, setCopyActual]     = useState<CopyGenerado | null>(null)
  const [copiado, setCopiado]           = useState('')
  const [error, setError]               = useState('')

  useEffect(() => {
    const cargar = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      // Productos activos del usuario
      const { data } = await supabase
        .from('productos')
        .select('id, nombre, categoria, precio_venta, margen_bruto')
        .eq('user_id', user.id)
        .in('estado', ['activo', 'evaluando'])
        .order('created_at', { ascending: false })
      setProductos(data || [])

      // Copies ya generados
      const { data: saves } = await supabase
        .from('copies')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(10)
      setCopiesGuardados(saves || [])
    }
    cargar()
  }, [supabase])

  const seleccionarProducto = (p: Producto) => {
    setProductoId(p.id)
    setProductoNombre(p.nombre)
    setCategoria(p.categoria)
    setPrecioVenta(String(p.precio_venta))
    setMargenPct(String(Math.round((p.margen_bruto / p.precio_venta) * 100)))
    setCopyActual(null)
  }

  const generar = async () => {
    if (!productoNombre || !angulo) { setError('Completá el producto y elegí un ángulo'); return }
    setLoading(true); setError(''); setCopyActual(null)

    try {
      const res = await fetch('/api/generar-copy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ producto: productoNombre, categoria, precioVenta, margenPct, angulo, productoId }),
      })
      const data = await res.json()
      if (data.error) { setError(data.error); return }

      const nuevo: CopyGenerado = { ...data.copy, id: data.id, angulo }
      setCopyActual(nuevo)
      setCopiesGuardados(prev => [nuevo, ...prev].slice(0, 10))
    } catch {
      setError('Error de conexión. Intentá de nuevo.')
    } finally { setLoading(false) }
  }

  const copiar = (texto: string, key: string) => {
    navigator.clipboard.writeText(texto)
    setCopiado(key)
    setTimeout(() => setCopiado(''), 2000)
  }

  const marcarEstado = async (id: string, estado: string) => {
    await supabase.from('copies').update({ estado }).eq('id', id)
    setCopiesGuardados(prev => prev.map(c => c.id === id ? { ...c, estado } : c))
    if (copyActual?.id === id) setCopyActual(prev => prev ? { ...prev, estado } : null)
  }

  const copyCompleto = copyActual
    ? `${copyActual.hook}\n\n${copyActual.cuerpo}\n\n${copyActual.cta}`
    : ''

  return (
    <div className="min-h-screen pb-20 sm:pb-0">
      <Navbar />
      <main className="max-w-lg mx-auto px-4 py-6">

        <div className="mb-6 animate-fadein">
          <p className="text-muted mono text-[10px] mb-1">PASO 2</p>
          <h1 className="text-xl font-bold text-white">Generar copy</h1>
          <p className="text-soft text-sm mt-1">IA entrenada para Paraguay COD — hook, cuerpo y CTA</p>
        </div>

        {/* Selector de producto */}
        <div className="mb-4 animate-slidein">
          {productos.length > 0 && (
            <div className="mb-3">
              <p className="text-soft text-xs mb-2">Tus productos</p>
              <div className="flex gap-1.5 flex-wrap">
                {productos.map(p => (
                  <button key={p.id} onClick={() => seleccionarProducto(p)}
                    className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
                      productoId === p.id
                        ? 'border-lime/50 bg-lime/10 text-lime'
                        : 'border-dim text-muted hover:border-muted hover:text-soft'
                    }`}
                  >
                    {p.nombre.length > 25 ? p.nombre.slice(0, 25) + '…' : p.nombre}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="card p-4">
            <input
              value={productoNombre} onChange={e => setProductoNombre(e.target.value)}
              placeholder="Nombre del producto (o elegí arriba)"
              className="input w-full px-3 py-2.5 text-sm mb-2"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                value={categoria} onChange={e => setCategoria(e.target.value)}
                placeholder="Categoría"
                className="input w-full px-3 py-2 text-xs"
              />
              <input
                value={precioVenta} onChange={e => setPrecioVenta(e.target.value)}
                placeholder="Precio Gs."
                className="input w-full px-3 py-2 text-xs mono"
              />
            </div>
          </div>
        </div>

        {/* Selector de ángulo */}
        <div className="mb-5 animate-slidein delay-1">
          <p className="text-soft text-xs mb-2">Elegí el ángulo de venta</p>
          <div className="grid grid-cols-2 gap-2">
            {ANGULOS.map(a => (
              <button key={a.id} onClick={() => setAngulo(a.label)}
                className={`card p-3 text-left transition-all border ${
                  angulo === a.label
                    ? 'border-lime/40 bg-lime/5'
                    : 'border-dim hover:border-muted'
                }`}
              >
                <div className="flex items-center gap-1.5 mb-1">
                  <span className="text-sm">{a.emoji}</span>
                  <span className={`text-xs font-semibold ${angulo === a.label ? 'text-lime' : 'text-white'}`}>{a.label}</span>
                </div>
                <p className="text-muted text-[10px]">{a.desc}</p>
              </button>
            ))}
          </div>
        </div>

        {error && <p className="text-red-400 text-xs mb-3 px-3 py-2 bg-red-500/10 rounded-lg">{error}</p>}

        <button
          onClick={generar}
          disabled={loading || !productoNombre || !angulo}
          className="btn-lime w-full py-3 text-sm mb-6 animate-slidein delay-2"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <span className="w-3 h-3 border border-ink border-t-transparent rounded-full animate-spin" />
              Generando copy...
            </span>
          ) : (
            `Generar copy — ${angulo || 'elegí un ángulo'} →`
          )}
        </button>

        {/* Copy generado */}
        {copyActual && (
          <div className="card-hi p-5 mb-6 animate-slidein">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-neon" />
                <span className="text-neon text-xs font-semibold">{copyActual.angulo}</span>
              </div>
              <button
                onClick={() => copiar(copyCompleto, 'all')}
                className={`text-xs px-3 py-1.5 rounded-lg transition-all ${
                  copiado === 'all' ? 'bg-neon/20 text-neon' : 'bg-dim text-soft hover:text-white'
                }`}
              >
                {copiado === 'all' ? '✓ Copiado' : 'Copiar todo'}
              </button>
            </div>

            {/* Secciones del copy */}
            {[
              { key: 'hook',   label: 'HOOK',  text: copyActual.hook,   tip: 'Primera línea — para el scroll' },
              { key: 'cuerpo', label: 'CUERPO', text: copyActual.cuerpo, tip: 'Desarrolla el beneficio' },
              { key: 'cta',    label: 'CTA',   text: copyActual.cta,    tip: 'Llamada a la acción + COD' },
            ].map(s => (
              <div key={s.key} className="mb-3">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <span className="tag-dim px-1.5 py-0.5 mono text-[9px]">{s.label}</span>
                    <span className="text-muted text-[10px]">{s.tip}</span>
                  </div>
                  <button
                    onClick={() => copiar(s.text, s.key)}
                    className="text-[10px] text-muted hover:text-soft transition-all"
                  >
                    {copiado === s.key ? '✓' : 'copiar'}
                  </button>
                </div>
                <p className="text-white text-sm leading-relaxed bg-black/20 p-3 rounded-lg">
                  {s.text}
                </p>
              </div>
            ))}

            {/* Emojis sugeridos */}
            {copyActual.emoji_set && (
              <div className="flex items-center gap-2 mt-2 pt-3 border-t border-dim">
                <span className="text-muted text-[10px]">Emojis sugeridos:</span>
                <span className="text-base">{copyActual.emoji_set}</span>
              </div>
            )}

            {/* Consejo visual */}
            {copyActual.notas && (
              <p className="text-soft text-[11px] mt-2 pt-2 border-t border-dim italic">
                📷 {copyActual.notas}
              </p>
            )}

            {/* Marcar performance */}
            {copyActual.id && (
              <div className="mt-4 pt-3 border-t border-dim">
                <p className="text-muted text-[10px] mb-2">¿Cómo funcionó?</p>
                <div className="flex gap-1.5">
                  {[
                    { e: 'ganador',  l: '🚀 Ganador',  c: 'border-neon/40 text-neon bg-neon/10' },
                    { e: 'testeando', l: '🧪 Testeando', c: 'border-amber-500/40 text-amber-400 bg-amber-500/10' },
                    { e: 'perdedor', l: '❌ Perdedor',  c: 'border-red-500/30 text-red-400 bg-red-500/10' },
                  ].map(o => (
                    <button key={o.e}
                      onClick={() => marcarEstado(copyActual.id!, o.e)}
                      className={`text-[10px] px-2.5 py-1.5 rounded-lg border transition-all ${
                        copyActual.estado === o.e ? o.c : 'border-dim text-muted hover:border-muted'
                      }`}
                    >
                      {o.l}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Generar variación */}
            <button onClick={generar}
              className="btn-ghost w-full py-2 text-xs mt-3">
              Generar otra variación del mismo ángulo →
            </button>
          </div>
        )}

        {/* Historial */}
        {copiesGuardados.filter(c => !copyActual || c.id !== copyActual.id).length > 0 && (
          <div className="animate-fadein">
            <p className="text-muted mono text-[10px] uppercase tracking-wider mb-3">Copies anteriores</p>
            <div className="space-y-2">
              {copiesGuardados.filter(c => !copyActual || c.id !== copyActual.id).slice(0, 5).map((c, i) => (
                <button key={c.id || i} onClick={() => setCopyActual(c)}
                  className="card w-full p-3 text-left hover:border-muted transition-all">
                  <div className="flex items-center justify-between mb-1">
                    <span className="tag-dim px-1.5 py-0.5 text-[10px] mono">{c.angulo}</span>
                    {c.estado && c.estado !== 'nuevo' && (
                      <span className={`text-[10px] ${
                        c.estado === 'ganador' ? 'text-neon' : c.estado === 'perdedor' ? 'text-red-400' : 'text-amber-400'
                      }`}>
                        {c.estado === 'ganador' ? '🚀' : c.estado === 'perdedor' ? '❌' : '🧪'}
                      </span>
                    )}
                  </div>
                  <p className="text-soft text-xs truncate">{c.hook}</p>
                </button>
              ))}
            </div>
          </div>
        )}

      </main>
    </div>
  )
}

export default function CopiesPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><span className="text-soft text-sm">Cargando...</span></div>}>
      <CopiesContent />
    </Suspense>
  )
}
