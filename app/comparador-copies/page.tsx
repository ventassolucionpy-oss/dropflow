'use client'
export const dynamic = 'force-dynamic'
import { useState } from 'react'
import Navbar from '@/components/Navbar'
import { callClaudeJSON } from '@/lib/claude-client'

type CopyScore = {
  copy_preview: string
  puntaje_total: number
  hook: { score: number; feedback: string }
  beneficio: { score: number; feedback: string }
  urgencia: { score: number; feedback: string }
  coherencia: { score: number; feedback: string }
  plataforma_ideal: string
  posicion_lanzamiento: number
  mejora: string
  veredicto: string
}

type Resultado = {
  analisis: CopyScore[]
  ganador: string
  orden_lanzamiento: string
  patron_ganador: string
}

export default function ComparadorPage() {
  const [copies, setCopies]       = useState(['', '', ''])
  const [producto, setProducto]   = useState('')
  const [loading, setLoading]     = useState(false)
  const [resultado, setResultado] = useState<Resultado | null>(null)
  const [error, setError]         = useState('')

  const updateCopy = (i: number, val: string) =>
    setCopies(p => p.map((c, j) => j === i ? val : c))

  const addCopy = () => copies.length < 5 && setCopies(p => [...p, ''])
  const removeCopy = (i: number) => copies.length > 2 && setCopies(p => p.filter((_, j) => j !== i))

  const comparar = async () => {
    const filled = copies.filter(c => c.trim().length > 10)
    if (filled.length < 2) { setError('Necesitás al menos 2 copies con contenido'); return }
    if (!producto) { setError('Ingresá el nombre del producto'); return }
    setLoading(true); setError(''); setResultado(null)

    const copiesFormateados = filled.map((c, i) => `COPY ${i + 1}:\n${c}`).join('\n\n---\n\n')

    const prompt = `Sos experto en copywriting para dropshipping COD en Paraguay.
Evaluás copies para un operador con presupuesto limitado (~$15/día). Cada peso importa, el copy ganador tiene que funcionar desde el día 1.

PRODUCTO: ${producto}
MERCADO: Paraguay — COD, clase media, Facebook/Instagram

COPIES A ANALIZAR:
${copiesFormateados}

Evaluá cada copy en escala 0-10 en: hook (para el scroll), beneficio (claro y creíble), urgencia/CTA, coherencia.
Respondé SOLO con JSON válido:
{
  "analisis": [
    {
      "copy_preview": "primeras 12 palabras...",
      "puntaje_total": 8.2,
      "hook": { "score": 9, "feedback": "feedback específico de 1 línea" },
      "beneficio": { "score": 8, "feedback": "feedback" },
      "urgencia": { "score": 7, "feedback": "feedback" },
      "coherencia": { "score": 9, "feedback": "feedback" },
      "plataforma_ideal": "Meta frío | Meta retargeting | WhatsApp",
      "posicion_lanzamiento": 1,
      "mejora": "una mejora concreta de 1 línea que subiría el puntaje 1-2 puntos",
      "veredicto": "1 línea brutal sobre este copy"
    }
  ],
  "ganador": "Copy N — razón en 1 línea",
  "orden_lanzamiento": "Lanzar Copy 1 primero porque... luego Copy 2 porque...",
  "patron_ganador": "qué tienen en común los mejores copies — el patrón a repetir"
}`

    try {
      const result = await callClaudeJSON<Resultado>([{ role: 'user', content: prompt }], 3000)
      setResultado(result)
    } catch {
      setError('Error comparando. Intentá de nuevo.')
    } finally { setLoading(false) }
  }

  const scoreColor = (s: number) =>
    s >= 8 ? 'text-neon' : s >= 6 ? 'text-amber-400' : 'text-red-400'

  return (
    <div className="min-h-screen pb-20 sm:pb-0">
      <Navbar />
      <main className="max-w-lg mx-auto px-4 py-6">

        <div className="mb-6 animate-fadein">
          <p className="text-muted mono text-[10px] mb-1">HERRAMIENTA</p>
          <h1 className="text-xl font-bold text-white">Comparador de copies</h1>
          <p className="text-soft text-sm mt-1">La IA puntúa cada copy y te dice cuál lanzar primero</p>
        </div>

        <div className="mb-4">
          <label className="text-soft text-xs block mb-1.5">Producto</label>
          <input value={producto} onChange={e => setProducto(e.target.value)}
            placeholder="Ej: Masajeador de cuello" className="input w-full px-3 py-2.5 text-sm" />
        </div>

        <div className="space-y-3 mb-4">
          {copies.map((c, i) => (
            <div key={i} className="card p-3 animate-slidein">
              <div className="flex items-center justify-between mb-2">
                <span className="tag-dim px-2 py-0.5 mono text-[10px]">COPY {i + 1}</span>
                {copies.length > 2 && (
                  <button onClick={() => removeCopy(i)} className="text-muted text-[10px] hover:text-red-400">✕</button>
                )}
              </div>
              <textarea
                value={c} onChange={e => updateCopy(i, e.target.value)}
                placeholder={`Pegá el copy ${i + 1} acá...`}
                rows={4} className="input w-full px-3 py-2 text-xs" />
            </div>
          ))}
        </div>

        <div className="flex gap-2 mb-4">
          {copies.length < 5 && (
            <button onClick={addCopy} className="btn-ghost flex-1 py-2 text-xs">+ Copy</button>
          )}
        </div>

        {error && <p className="text-red-400 text-xs mb-3 p-2 bg-red-500/10 rounded-lg">{error}</p>}

        <button onClick={comparar} disabled={loading}
          className="btn-lime w-full py-3 text-sm mb-6">
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <span className="w-3 h-3 border border-ink border-t-transparent rounded-full animate-spin" />
              Evaluando copies...
            </span>
          ) : 'Comparar y puntuar →'}
        </button>

        {resultado && (
          <div className="animate-slidein space-y-3">
            {/* Ganador */}
            <div className="card-hi p-4">
              <p className="text-muted mono text-[10px] mb-1">GANADOR</p>
              <p className="text-lime font-bold text-sm">{resultado.ganador}</p>
              <p className="text-soft text-xs mt-2 border-t border-dim pt-2">{resultado.orden_lanzamiento}</p>
            </div>

            {/* Análisis por copy */}
            {resultado.analisis?.map((a, i) => (
              <div key={i} className="card p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="tag-dim px-2 py-0.5 mono text-[10px]">#{a.posicion_lanzamiento}</span>
                    <span className="text-white text-xs font-semibold truncate max-w-[160px]">"{a.copy_preview}"</span>
                  </div>
                  <span className={`mono font-bold text-lg ${scoreColor(a.puntaje_total)}`}>
                    {a.puntaje_total.toFixed(1)}
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-1 mb-3">
                  {[
                    { l: 'Hook',      v: a.hook.score,      fb: a.hook.feedback },
                    { l: 'Beneficio', v: a.beneficio.score, fb: a.beneficio.feedback },
                    { l: 'Urgencia',  v: a.urgencia.score,  fb: a.urgencia.feedback },
                    { l: 'Coherencia',v: a.coherencia.score, fb: a.coherencia.feedback },
                  ].map(s => (
                    <div key={s.l} className="bg-black/20 p-2 rounded text-center" title={s.fb}>
                      <p className="text-muted text-[9px]">{s.l}</p>
                      <p className={`mono font-bold text-sm ${scoreColor(s.v)}`}>{s.v}</p>
                    </div>
                  ))}
                </div>

                <p className="text-soft text-[11px] italic mb-2">"{a.veredicto}"</p>

                {a.mejora && (
                  <div className="bg-lime/5 border border-lime/20 p-2 rounded-lg">
                    <p className="text-muted text-[9px] mono mb-0.5">MEJORA SUGERIDA</p>
                    <p className="text-lime text-xs">{a.mejora}</p>
                  </div>
                )}

                <p className="text-muted text-[10px] mt-2">Plataforma ideal: <span className="text-soft">{a.plataforma_ideal}</span></p>
              </div>
            ))}

            {/* Patrón ganador */}
            <div className="card p-4">
              <p className="text-muted mono text-[10px] mb-2">PATRÓN GANADOR — replicar esto</p>
              <p className="text-soft text-sm">{resultado.patron_ganador}</p>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
