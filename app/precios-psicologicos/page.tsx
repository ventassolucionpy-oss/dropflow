'use client'
export const dynamic = 'force-dynamic'
import { useState, useMemo } from 'react'
import Navbar from '@/components/Navbar'

const FX = 6350 // PYG por USD

const BENCHMARKS: Record<string, { conv: number; entrega: number }> = {
  'salud':       { conv: 3.2, entrega: 78 },
  'belleza':     { conv: 2.8, entrega: 74 },
  'hogar':       { conv: 2.1, entrega: 72 },
  'fitness':     { conv: 2.5, entrega: 75 },
  'tecnologia':  { conv: 1.8, entrega: 80 },
  'ropa':        { conv: 2.3, entrega: 70 },
  'general':     { conv: 2.0, entrega: 75 },
}

// Precios psicológicos que convierten en Paraguay
const PRECIOS_OBJETIVO = [
  89000, 97000, 107000, 117000, 127000, 137000, 147000,
  157000, 167000, 177000, 197000, 217000, 237000, 257000, 297000
]

export default function PreciosPsicologicosPage() {
  const [costoProducto, setCostoProducto]   = useState('')
  const [costoEnvio, setCostoEnvio]         = useState('38000')
  const [gastoAds, setGastoAds]             = useState('')
  const [clicksEsperados, setClicksEsperados] = useState('')
  const [categoria, setCategoria]           = useState('general')
  const [calculado, setCalculado]           = useState(false)

  const analisis = useMemo(() => {
    if (!costoProducto || !gastoAds || !clicksEsperados) return []
    const cp = parseFloat(costoProducto)
    const flete = parseFloat(costoEnvio) || 38000
    const gasto = parseFloat(gastoAds)   // en USD
    const clicks = parseFloat(clicksEsperados)
    const bench = BENCHMARKS[categoria]
    const costoTotal = cp + flete

    return PRECIOS_OBJETIVO
      .filter(p => p >= costoTotal * 1.8)
      .map(precio => {
        const tcBase = bench.conv / 100
        // Elasticidad: precio más alto → menos conversión
        const factor = 1 - ((precio - 90000) / 900000) * 0.4
        const tc = Math.max(tcBase * factor, 0.005)
        const ventas = clicks * tc
        const entregados = ventas * (bench.entrega / 100)
        const revenueTotal = entregados * precio
        const revenueUSD = revenueTotal / FX
        const costoMercancia = entregados * costoTotal
        const gananciaUSD = revenueUSD - gasto - (costoMercancia / FX)
        const roasReal = gasto > 0 ? revenueUSD / gasto : 0
        const margenPct = revenueUSD > 0 ? (gananciaUSD / revenueUSD) * 100 : 0
        const precioTachado = Math.round(precio * 1.35 / 1000) * 1000
        const recomendado = margenPct >= 20 && roasReal >= 2.5 && precio <= 200000

        return {
          precio, precioTachado, tc: (tc * 100).toFixed(2),
          ventas: Math.round(ventas), entregados: Math.round(entregados),
          revenueUSD: revenueUSD.toFixed(1), gananciaUSD: gananciaUSD.toFixed(1),
          roasReal: roasReal.toFixed(2), margenPct: margenPct.toFixed(0),
          recomendado,
          nota: precio <= 100000 ? 'Impulso rápido' :
                precio <= 150000 ? 'Punto dulce' :
                precio <= 200000 ? 'Semi-reflexivo' : 'Alta consideración',
        }
      })
  }, [costoProducto, costoEnvio, gastoAds, clicksEsperados, categoria])

  const recomendados = analisis.filter(a => a.recomendado)
  const mejor = recomendados.length > 0
    ? recomendados.reduce((best, a) =>
        parseFloat(a.gananciaUSD) > parseFloat(best.gananciaUSD) ? a : best
      )
    : null

  return (
    <div className="min-h-screen pb-20 sm:pb-0">
      <Navbar />
      <main className="max-w-lg mx-auto px-4 py-6">

        <div className="mb-6 animate-fadein">
          <p className="text-muted mono text-[10px] mb-1">HERRAMIENTA</p>
          <h1 className="text-xl font-bold text-white">Calculadora de precios</h1>
          <p className="text-soft text-sm mt-1">
            Precios psicológicos para Paraguay COD — cuál maximiza tu ganancia real
          </p>
        </div>

        <div className="card p-4 mb-4 space-y-3 animate-slidein">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-soft text-xs block mb-1.5">Costo en Dropi (Gs.) *</label>
              <input value={costoProducto} onChange={e => { setCostoProducto(e.target.value); setCalculado(false) }}
                placeholder="70000" className="input w-full px-3 py-2 text-sm mono" />
            </div>
            <div>
              <label className="text-soft text-xs block mb-1.5">Costo de envío (Gs.)</label>
              <input value={costoEnvio} onChange={e => { setCostoEnvio(e.target.value); setCalculado(false) }}
                placeholder="38000" className="input w-full px-3 py-2 text-sm mono" />
            </div>
            <div>
              <label className="text-soft text-xs block mb-1.5">Gasto en ads (USD) *</label>
              <input value={gastoAds} onChange={e => { setGastoAds(e.target.value); setCalculado(false) }}
                placeholder="15" className="input w-full px-3 py-2 text-sm mono" />
              <p className="text-muted text-[10px] mt-0.5">por período de análisis</p>
            </div>
            <div>
              <label className="text-soft text-xs block mb-1.5">Clicks esperados *</label>
              <input value={clicksEsperados} onChange={e => { setClicksEsperados(e.target.value); setCalculado(false) }}
                placeholder="300" className="input w-full px-3 py-2 text-sm mono" />
              <p className="text-muted text-[10px] mt-0.5">con ese presupuesto</p>
            </div>
          </div>
          <div>
            <label className="text-soft text-xs block mb-1.5">Categoría del producto</label>
            <select value={categoria} onChange={e => { setCategoria(e.target.value); setCalculado(false) }}
              className="input w-full px-3 py-2 text-sm">
              {Object.keys(BENCHMARKS).map(c => (
                <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
              ))}
            </select>
          </div>
        </div>

        <button
          onClick={() => setCalculado(true)}
          disabled={!costoProducto || !gastoAds || !clicksEsperados}
          className="btn-lime w-full py-3 text-sm mb-6">
          Calcular precio óptimo →
        </button>

        {calculado && analisis.length > 0 && (
          <div className="animate-slidein">
            {/* Mejor precio */}
            {mejor && (
              <div className="card-hi p-5 mb-4">
                <p className="text-muted mono text-[10px] mb-2">PRECIO RECOMENDADO</p>
                <div className="flex items-baseline gap-3 mb-2">
                  <span className="text-lime stat-number text-3xl">
                    Gs. {mejor.precio.toLocaleString('es-PY')}
                  </span>
                  <span className="text-muted line-through text-sm">
                    Gs. {mejor.precioTachado.toLocaleString('es-PY')}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 mt-3">
                  {[
                    { l: 'Ganancia USD', v: `$${mejor.gananciaUSD}`, c: parseFloat(mejor.gananciaUSD) > 0 ? 'text-neon' : 'text-red-400' },
                    { l: 'ROAS real',    v: `${mejor.roasReal}x`,   c: parseFloat(mejor.roasReal) >= 2.5 ? 'text-neon' : 'text-amber-400' },
                    { l: 'Margen neto',  v: `${mejor.margenPct}%`,  c: parseFloat(mejor.margenPct) >= 20 ? 'text-neon' : 'text-amber-400' },
                  ].map(s => (
                    <div key={s.l} className="bg-black/20 p-2 rounded text-center">
                      <p className="text-muted text-[9px]">{s.l}</p>
                      <p className={`mono font-bold text-sm ${s.c}`}>{s.v}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tabla completa */}
            <p className="text-muted mono text-[10px] uppercase mb-2">Todos los precios analizados</p>
            <div className="space-y-1.5">
              {analisis.map((a, i) => (
                <div key={i}
                  className={`card px-3 py-2.5 flex items-center justify-between border ${
                    a.recomendado && parseFloat(a.gananciaUSD) > 0
                      ? 'border-neon/20 bg-neon/3'
                      : 'border-dim'
                  }`}>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-white mono text-sm font-semibold">
                        Gs. {a.precio.toLocaleString('es-PY')}
                      </span>
                      <span className="tag-dim px-1.5 py-0.5 text-[9px]">{a.nota}</span>
                      {a.recomendado && <span className="text-neon text-[10px]">✓</span>}
                    </div>
                    <p className="text-muted text-[10px]">
                      {a.entregados} entregados · ROAS {a.roasReal}x · {a.tc}% conv.
                    </p>
                  </div>
                  <div className="text-right">
                    <p className={`mono font-bold text-sm ${parseFloat(a.gananciaUSD) > 0 ? 'text-neon' : 'text-red-400'}`}>
                      ${a.gananciaUSD}
                    </p>
                    <p className="text-muted text-[10px]">{a.margenPct}% margen</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Tips */}
            <div className="card p-4 mt-4">
              <p className="text-muted mono text-[10px] mb-2">PRECIOS PSICOLÓGICOS EN PARAGUAY</p>
              {[
                'Terminaciones en 7.000 y 9.000 convierten mejor que redondos',
                'Mostrar precio tachado +35% reduce la resistencia COD',
                'Entre Gs. 90.000–200.000 está el punto dulce de Paraguay',
                'Por encima de Gs. 250.000 necesitás más prueba social',
              ].map((t, i) => (
                <p key={i} className="text-soft text-xs mb-1.5 flex items-start gap-1.5">
                  <span className="text-lime flex-shrink-0">›</span> {t}
                </p>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
