'use client'
export const dynamic = 'force-dynamic'
import { useState } from 'react'
import Navbar from '@/components/Navbar'
import { callClaudeJSON } from '@/lib/claude-client'

type AdRow = {
  nombre: string; gasto: number; impresiones: number; clicks: number
  ctr: number; cpc: number; conversiones: number; cpa: number; roas: number
}

type Analysis = {
  resumen: string
  ganador: string
  acciones: { ad: string; accion: string; razon: string; urgencia: 'alta'|'media'|'baja' }[]
  alertas: string[]
  proyeccion_7d: string
}

// Parser de CSV de Meta Ads
function parseMetaCSV(text: string): AdRow[] {
  const lines = text.trim().split('\n').filter(l => l.trim())
  if (lines.length < 2) return []

  const normalize = (s: string) => s.toLowerCase()
    .replace(/["""]/g, '').replace(/\s+/g, '_')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')

  const headers = lines[0].split(',').map(normalize)

  const col = (row: string[], keys: string[]) => {
    for (const k of keys) {
      const i = headers.findIndex(h => h.includes(k))
      if (i >= 0) {
        const v = parseFloat(row[i]?.replace(/[^\d.-]/g, '') || '0')
        return isNaN(v) ? 0 : v
      }
    }
    return 0
  }

  const text_col = (row: string[], keys: string[]) => {
    for (const k of keys) {
      const i = headers.findIndex(h => h.includes(k))
      if (i >= 0) return row[i]?.replace(/["""]/g, '').trim() || ''
    }
    return ''
  }

  return lines.slice(1).map(line => {
    const row = line.split(',')
    const gasto = col(row, ['importe_gastado','spent','gasto','spend'])
    const conversiones = col(row, ['compras','conversiones','purchases','results'])
    const ingresos = col(row, ['valor_conv','ingresos','revenue','purchase_value'])
    return {
      nombre:        text_col(row, ['nombre','name','anuncio','ad_name']),
      gasto,
      impresiones:   col(row, ['impresiones','impressions']),
      clicks:        col(row, ['clics_en_el_enlace','link_clicks','clics','clicks']),
      ctr:           col(row, ['ctr']),
      cpc:           col(row, ['cpc']),
      conversiones,
      cpa:           conversiones > 0 ? gasto / conversiones : 0,
      roas:          gasto > 0 ? ingresos / gasto : 0,
    }
  }).filter(r => r.nombre && r.gasto > 0)
}

export default function MetaTrackerPage() {
  const [csvText, setCsvText]     = useState('')
  const [ads, setAds]             = useState<AdRow[]>([])
  const [loading, setLoading]     = useState(false)
  const [analysis, setAnalysis]   = useState<Analysis | null>(null)
  const [parsed, setParsed]       = useState(false)
  const [error, setError]         = useState('')

  const parsear = () => {
    if (!csvText.trim()) return
    const result = parseMetaCSV(csvText)
    if (result.length === 0) { setError('No se pudo parsear el CSV. Copiá directamente desde Meta Ads Manager.'); return }
    setAds(result); setParsed(true); setError('')
  }

  const analizar = async () => {
    if (!ads.length) return
    setLoading(true); setError('')

    const resumen = ads.map(a =>
      `"${a.nombre}": $${a.gasto.toFixed(2)} gastado | ROAS ${a.roas.toFixed(2)}x | CPA $${a.cpa.toFixed(2)} | CTR ${a.ctr.toFixed(2)}% | ${a.conversiones} conversiones`
    ).join('\n')

    const prompt = `Sos el media buyer de dropshipping COD en Paraguay. Meta de $3.000 USD/mes con ~$15/día de presupuesto.

PERFORMANCE DE ADS:
${resumen}

Break-even ROAS para Paraguay COD (tasa entrega 75%): ~2.2x
ROAS para escalar: ≥2.8x
ROAS para pausar: <1.8x por 3+ días

Respondé SOLO con JSON:
{
  "resumen": "estado general en 2 líneas brutales",
  "ganador": "qué ad está ganando y por qué en 1 línea",
  "acciones": [
    { "ad": "nombre", "accion": "ESCALAR|MANTENER|PAUSAR|MATAR", "razon": "razón específica con números", "urgencia": "alta|media|baja" }
  ],
  "alertas": ["alerta crítica 1"],
  "proyeccion_7d": "si seguís estas recomendaciones, en 7 días..."
}`

    try {
      const result = await callClaudeJSON<Analysis>([{ role: 'user', content: prompt }], 2000)
      setAnalysis(result)
    } catch { setError('Error analizando.') }
    finally { setLoading(false) }
  }

  const urgColor = (u: string) =>
    u === 'alta' ? 'text-red-400 bg-red-500/10' :
    u === 'media' ? 'text-amber-400 bg-amber-500/10' : 'text-soft bg-white/5'

  return (
    <div className="min-h-screen pb-20 sm:pb-0">
      <Navbar />
      <main className="max-w-lg mx-auto px-4 py-6">

        <div className="mb-6 animate-fadein">
          <p className="text-muted mono text-[10px] mb-1">HERRAMIENTA</p>
          <h1 className="text-xl font-bold text-white">Meta Ads Tracker</h1>
          <p className="text-soft text-sm mt-1">Pegá el CSV de Meta y la IA te dice qué hacer con cada ad</p>
        </div>

        {/* Instrucciones */}
        <div className="card p-3 mb-4 border-lime/15">
          <p className="text-soft text-xs mb-2 font-semibold">Cómo exportar el CSV de Meta:</p>
          <div className="space-y-1 text-muted text-xs">
            <p>1. Meta Ads Manager → Informes</p>
            <p>2. Personalizá columnas: Nombre, Importe gastado, CTR, CPC, ROAS, Compras</p>
            <p>3. Exportar → CSV → Copiá todo el contenido acá abajo</p>
          </div>
        </div>

        <div className="mb-3">
          <label className="text-soft text-xs block mb-1.5">Pegar CSV de Meta Ads</label>
          <textarea
            value={csvText} onChange={e => { setCsvText(e.target.value); setParsed(false); setAds([]); setAnalysis(null) }}
            placeholder="Nombre del anuncio,Importe gastado,Impresiones,Clics,CTR,CPC,Compras,ROAS..."
            rows={5} className="input w-full px-3 py-2 text-xs mono" />
        </div>

        {error && <p className="text-red-400 text-xs mb-3 p-2 bg-red-500/10 rounded-lg">{error}</p>}

        <div className="flex gap-2 mb-6">
          <button onClick={parsear} disabled={!csvText.trim()}
            className="btn-ghost flex-1 py-2.5 text-sm">
            Parsear CSV
          </button>
          {parsed && (
            <button onClick={analizar} disabled={loading}
              className="btn-lime flex-1 py-2.5 text-sm">
              {loading ? 'Analizando...' : `Analizar ${ads.length} ads →`}
            </button>
          )}
        </div>

        {/* Tabla de ads */}
        {parsed && ads.length > 0 && (
          <div className="mb-5 animate-slidein">
            <p className="text-muted mono text-[10px] mb-2">{ads.length} ADS DETECTADOS</p>
            <div className="space-y-1.5">
              {ads.map((a, i) => (
                <div key={i} className={`card px-3 py-2.5 flex items-center justify-between border ${
                  a.roas >= 2.8 ? 'border-neon/20' : a.roas >= 2.2 ? 'border-amber-500/20' : a.roas > 0 ? 'border-red-500/20' : 'border-dim'
                }`}>
                  <div>
                    <p className="text-white text-xs font-semibold truncate max-w-[180px]">{a.nombre}</p>
                    <p className="text-muted text-[10px]">${a.gasto.toFixed(2)} · CTR {a.ctr.toFixed(2)}% · CPA ${a.cpa.toFixed(2)}</p>
                  </div>
                  <span className={`mono font-bold text-sm ${
                    a.roas >= 2.8 ? 'text-neon' : a.roas >= 2.2 ? 'text-amber-400' : a.roas > 0 ? 'text-red-400' : 'text-muted'
                  }`}>
                    {a.roas > 0 ? `${a.roas.toFixed(2)}x` : '—'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Analysis */}
        {analysis && (
          <div className="space-y-3 animate-slidein">
            <div className="card-hi p-4">
              <p className="text-muted mono text-[10px] mb-2">DIAGNÓSTICO</p>
              <p className="text-white text-sm leading-relaxed">{analysis.resumen}</p>
              <p className="text-neon text-xs mt-2 font-semibold">{analysis.ganador}</p>
            </div>

            <div className="card p-4">
              <p className="text-muted mono text-[10px] mb-2">ACCIONES POR AD</p>
              <div className="space-y-2">
                {analysis.acciones?.map((a, i) => (
                  <div key={i} className="bg-black/20 p-3 rounded-lg">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-white text-xs font-semibold truncate max-w-[150px]">"{a.ad}"</span>
                      <div className="flex items-center gap-1.5">
                        <span className={`text-[9px] px-1.5 py-0.5 rounded ${urgColor(a.urgencia)}`}>{a.urgencia}</span>
                        <span className={`mono text-[10px] font-bold ${
                          a.accion === 'ESCALAR' ? 'text-neon' :
                          a.accion === 'MATAR' || a.accion === 'PAUSAR' ? 'text-red-400' : 'text-amber-400'
                        }`}>{a.accion}</span>
                      </div>
                    </div>
                    <p className="text-soft text-xs">{a.razon}</p>
                  </div>
                ))}
              </div>
            </div>

            {analysis.alertas?.length > 0 && (
              <div className="card p-4">
                <p className="text-muted mono text-[10px] mb-2">ALERTAS</p>
                {analysis.alertas.map((a, i) => (
                  <p key={i} className="text-amber-400 text-xs mb-1">⚠ {a}</p>
                ))}
              </div>
            )}

            <div className="card p-4">
              <p className="text-muted mono text-[10px] mb-2">PROYECCIÓN 7 DÍAS</p>
              <p className="text-soft text-sm">{analysis.proyeccion_7d}</p>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
