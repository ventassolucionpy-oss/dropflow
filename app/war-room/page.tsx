'use client'
export const dynamic = 'force-dynamic'
import { useState } from 'react'
import Navbar from '@/components/Navbar'
import { callClaudeJSON } from '@/lib/claude-client'

type Campaign = {
  nombre: string
  roas: string
  gasto_hoy: string
  gasto_ayer: string
  ctr: string
  frecuencia: string
  estado: 'escalando' | 'estable' | 'fatiga' | 'nueva'
}

type WRAnalysis = {
  semaforo: 'verde' | 'amarillo' | 'rojo'
  resumen: string
  decision_numero_1: string
  campanas_accion: { campana: string; accion: string; por_que: string; cuando: string }[]
  alertas: string[]
  proximas_24h: string[]
  proyeccion: string
}

const SEMAFORO = {
  verde:    { dot: 'bg-neon',     label: 'TODO BIEN',     border: 'border-neon/30 bg-neon/5' },
  amarillo: { dot: 'bg-amber-400',label: 'ATENCIÓN',      border: 'border-amber-500/30 bg-amber-500/5' },
  rojo:     { dot: 'bg-red-400',  label: 'ACCIÓN URGENTE',border: 'border-red-500/30 bg-red-500/5' },
}

const ESTADO_OPTS = ['escalando','estable','fatiga','nueva'] as const
const emptyCampaign = (): Campaign => ({ nombre: '', roas: '', gasto_hoy: '', gasto_ayer: '', ctr: '', frecuencia: '', estado: 'estable' })

export default function WarRoomPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([emptyCampaign()])
  const [contexto, setContexto] = useState('')
  const [loading, setLoading] = useState(false)
  const [analysis, setAnalysis] = useState<WRAnalysis | null>(null)
  const [error, setError] = useState('')

  const addCampaign = () => setCampaigns(p => [...p, emptyCampaign()])
  const removeCampaign = (i: number) => setCampaigns(p => p.filter((_, j) => j !== i))
  const updateCampaign = (i: number, key: keyof Campaign, val: string) =>
    setCampaigns(p => p.map((c, j) => j === i ? { ...c, [key]: val } : c))

  const analyze = async () => {
    const filled = campaigns.filter(c => c.nombre && c.roas)
    if (!filled.length) { setError('Completá al menos una campaña con nombre y ROAS'); return }
    setLoading(true); setError(''); setAnalysis(null)

    const summary = filled.map(c =>
      `"${c.nombre}": ROAS ${c.roas}x | Hoy $${c.gasto_hoy} (Ayer $${c.gasto_ayer}) | CTR ${c.ctr}% | Frecuencia ${c.frecuencia} | Estado: ${c.estado.toUpperCase()}`
    ).join('\n')

    const prompt = `Sos el media buyer de una operación de dropshipping COD en Paraguay con meta de $3.000 USD/mes.
Presupuesto total disponible: menos de $20/día. Cada dólar mal gastado importa.

CAMPAÑAS ACTIVAS:
${summary}

CONTEXTO: ${contexto || 'Sin contexto adicional.'}

Dá un diagnóstico BRUTAL. Sin rodeos. Respondé SOLO con JSON válido:
{
  "semaforo": "verde|amarillo|rojo",
  "resumen": "1-2 líneas del estado general, brutal y honesto",
  "decision_numero_1": "la única acción más importante ahora mismo y por qué",
  "campanas_accion": [
    { "campana": "nombre", "accion": "ESCALAR 25%|PAUSAR|MATAR|MANTENER|REFRESCAR CREATIVO", "por_que": "razón específica con números", "cuando": "AHORA|Hoy|Mañana" }
  ],
  "alertas": ["alerta 1", "alerta 2"],
  "proximas_24h": ["paso 1", "paso 2", "paso 3"],
  "proyeccion": "proyección a 7 días si se siguen las recomendaciones"
}`

    try {
      const result = await callClaudeJSON<WRAnalysis>([{ role: 'user', content: prompt }], 2000)
      setAnalysis(result)
    } catch {
      setError('Error analizando. Intentá de nuevo.')
    } finally { setLoading(false) }
  }

  const sem = analysis ? SEMAFORO[analysis.semaforo] : null

  return (
    <div className="min-h-screen pb-20 sm:pb-0">
      <Navbar />
      <main className="max-w-lg mx-auto px-4 py-6">

        <div className="mb-6 animate-fadein">
          <p className="text-muted mono text-[10px] mb-1">WAR ROOM</p>
          <h1 className="text-xl font-bold text-white">Análisis de campañas</h1>
          <p className="text-soft text-sm mt-1">IA analiza y te dice qué hacer con cada campaña ahora mismo</p>
        </div>

        {/* Campañas */}
        <div className="space-y-3 mb-4">
          {campaigns.map((c, i) => (
            <div key={i} className="card p-4 animate-slidein">
              <div className="flex items-center justify-between mb-3">
                <p className="text-soft text-xs font-semibold mono">Campaña {i + 1}</p>
                {campaigns.length > 1 && (
                  <button onClick={() => removeCampaign(i)} className="text-muted text-xs hover:text-red-400 transition-all">✕ quitar</button>
                )}
              </div>
              <div className="space-y-2">
                <input value={c.nombre} onChange={e => updateCampaign(i, 'nombre', e.target.value)}
                  placeholder="Nombre de la campaña" className="input w-full px-3 py-2 text-sm" />
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="text-muted text-[10px] block mb-1">ROAS *</label>
                    <input value={c.roas} onChange={e => updateCampaign(i, 'roas', e.target.value)}
                      placeholder="2.4" className="input w-full px-2 py-2 text-sm mono" />
                  </div>
                  <div>
                    <label className="text-muted text-[10px] block mb-1">$ Hoy</label>
                    <input value={c.gasto_hoy} onChange={e => updateCampaign(i, 'gasto_hoy', e.target.value)}
                      placeholder="12" className="input w-full px-2 py-2 text-sm mono" />
                  </div>
                  <div>
                    <label className="text-muted text-[10px] block mb-1">$ Ayer</label>
                    <input value={c.gasto_ayer} onChange={e => updateCampaign(i, 'gasto_ayer', e.target.value)}
                      placeholder="12" className="input w-full px-2 py-2 text-sm mono" />
                  </div>
                  <div>
                    <label className="text-muted text-[10px] block mb-1">CTR %</label>
                    <input value={c.ctr} onChange={e => updateCampaign(i, 'ctr', e.target.value)}
                      placeholder="1.8" className="input w-full px-2 py-2 text-sm mono" />
                  </div>
                  <div>
                    <label className="text-muted text-[10px] block mb-1">Frecuencia</label>
                    <input value={c.frecuencia} onChange={e => updateCampaign(i, 'frecuencia', e.target.value)}
                      placeholder="1.4" className="input w-full px-2 py-2 text-sm mono" />
                  </div>
                  <div>
                    <label className="text-muted text-[10px] block mb-1">Estado</label>
                    <select value={c.estado} onChange={e => updateCampaign(i, 'estado', e.target.value)}
                      className="input w-full px-2 py-2 text-xs">
                      {ESTADO_OPTS.map(o => <option key={o} value={o}>{o}</option>)}
                    </select>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <button onClick={addCampaign} className="btn-ghost w-full py-2 text-xs mb-3">
          + Agregar campaña
        </button>

        <div className="mb-4">
          <label className="text-soft text-xs block mb-1.5">Contexto adicional (opcional)</label>
          <textarea value={contexto} onChange={e => setContexto(e.target.value)}
            placeholder="Ej: Acabo de lanzar un nuevo creativo ayer, las ventas de ayer fueron 3 pedidos entregados de 5 lanzados..."
            rows={2} className="input w-full px-3 py-2 text-sm" />
        </div>

        {error && <p className="text-red-400 text-xs mb-3 p-3 bg-red-500/10 rounded-lg">{error}</p>}

        <button onClick={analyze} disabled={loading}
          className="btn-lime w-full py-3 text-sm mb-6">
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <span className="w-3 h-3 border border-ink border-t-transparent rounded-full animate-spin" />
              Analizando campañas...
            </span>
          ) : 'Analizar y decidir →'}
        </button>

        {/* Resultado */}
        {analysis && sem && (
          <div className={`card p-5 border animate-slidein ${sem.border}`}>
            <div className="flex items-center gap-2 mb-4">
              <span className={`w-3 h-3 rounded-full ${sem.dot} animate-pulse`} />
              <span className="text-white font-bold text-sm">{sem.label}</span>
            </div>

            <p className="text-soft text-sm leading-relaxed mb-4 italic">"{analysis.resumen}"</p>

            <div className="p-3 rounded-lg bg-black/30 mb-4">
              <p className="text-muted mono text-[10px] mb-1">DECISIÓN #1 AHORA</p>
              <p className="text-white text-sm font-semibold">{analysis.decision_numero_1}</p>
            </div>

            {analysis.campanas_accion?.length > 0 && (
              <div className="mb-4">
                <p className="text-muted mono text-[10px] uppercase mb-2">Acciones por campaña</p>
                <div className="space-y-2">
                  {analysis.campanas_accion.map((a, i) => (
                    <div key={i} className="bg-black/20 p-3 rounded-lg">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-white text-xs font-semibold">"{a.campana}"</span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded mono ${
                          a.accion.includes('ESCALAR') ? 'bg-neon/15 text-neon' :
                          a.accion.includes('MATAR') || a.accion.includes('PAUSAR') ? 'bg-red-500/15 text-red-400' :
                          'bg-amber-500/15 text-amber-400'
                        }`}>{a.accion}</span>
                      </div>
                      <p className="text-soft text-[11px]">{a.por_que}</p>
                      <p className="text-muted text-[10px] mt-1">→ {a.cuando}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {analysis.alertas?.length > 0 && (
              <div className="mb-4">
                <p className="text-muted mono text-[10px] uppercase mb-2">Alertas</p>
                {analysis.alertas.map((a, i) => (
                  <p key={i} className="text-amber-400 text-xs mb-1">⚠ {a}</p>
                ))}
              </div>
            )}

            {analysis.proximas_24h?.length > 0 && (
              <div className="mb-3">
                <p className="text-muted mono text-[10px] uppercase mb-2">Próximas 24h</p>
                {analysis.proximas_24h.map((p, i) => (
                  <p key={i} className="text-soft text-xs mb-1">→ {p}</p>
                ))}
              </div>
            )}

            <div className="pt-3 border-t border-dim">
              <p className="text-muted text-[10px] mono mb-1">PROYECCIÓN 7 DÍAS</p>
              <p className="text-soft text-xs">{analysis.proyeccion}</p>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
