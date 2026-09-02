'use client'
export const dynamic = 'force-dynamic'
import { useState, useMemo } from 'react'
import Navbar from '@/components/Navbar'

const FX = 6350

export default function PresupuestoPage() {
  const [presupuesto, setPresupuesto]         = useState('')
  const [riesgo, setRiesgo]                   = useState<'conservador'|'equilibrado'|'agresivo'>('equilibrado')
  const [roasActual, setRoasActual]           = useState('')
  const [productosActivos, setProductosActivos] = useState('0')
  const [calculado, setCalculado]             = useState(false)

  const plan = useMemo(() => {
    const pres = parseFloat(presupuesto)
    if (!pres || pres <= 0) return null

    const roas = parseFloat(roasActual) || 0
    const activos = parseInt(productosActivos) || 0

    const cfg = {
      conservador: { test: 0.50, escalar: 0.35, mantener: 0.15, diasTest: 7, minTest: 3, label: 'Conservador' },
      equilibrado: { test: 0.40, escalar: 0.45, mantener: 0.15, diasTest: 5, minTest: 5, label: 'Equilibrado' },
      agresivo:    { test: 0.30, escalar: 0.55, mantener: 0.15, diasTest: 3, minTest: 8, label: 'Agresivo' },
    }[riesgo]

    const paraTest    = pres * cfg.test
    const paraEscalar = pres * cfg.escalar
    const paraMantener = pres * cfg.mantener

    const budgetPorProducto = cfg.minTest * cfg.diasTest
    const productosATestear = Math.max(1, Math.floor(paraTest / budgetPorProducto))
    const diarioPorTest     = budgetPorProducto / cfg.diasTest

    const revenueProyectado = roas > 0 ? paraEscalar * roas : null
    const roasBE = 2.2

    return {
      pres, paraTest, paraEscalar, paraMantener,
      productosATestear, diarioPorTest, budgetPorProducto,
      diasTest: cfg.diasTest, roasBE,
      revenueProyectado,
      senalEscalar: roasBE * 1.4,
      senalPausar:  roasBE * 0.7,
      cfg,
      fmt: (v: number) => `$${v.toFixed(2)} USD`,
      activos,
    }
  }, [presupuesto, riesgo, roasActual, productosActivos])

  return (
    <div className="min-h-screen pb-20 sm:pb-0">
      <Navbar />
      <main className="max-w-lg mx-auto px-4 py-6">

        <div className="mb-6 animate-fadein">
          <p className="text-muted mono text-[10px] mb-1">HERRAMIENTA</p>
          <h1 className="text-xl font-bold text-white">Plan de presupuesto</h1>
          <p className="text-soft text-sm mt-1">Cómo distribuir tu presupuesto para llegar a $3k/mes</p>
        </div>

        <div className="card p-4 mb-4 space-y-3 animate-slidein">
          <div>
            <label className="text-soft text-xs block mb-1.5">Presupuesto diario disponible (USD) *</label>
            <input value={presupuesto} onChange={e => { setPresupuesto(e.target.value); setCalculado(false) }}
              placeholder="15" className="input w-full px-3 py-2.5 text-sm mono" />
          </div>
          <div>
            <label className="text-soft text-xs block mb-1.5">Estrategia de riesgo</label>
            <div className="grid grid-cols-3 gap-1.5">
              {(['conservador', 'equilibrado', 'agresivo'] as const).map(r => (
                <button key={r} onClick={() => { setRiesgo(r); setCalculado(false) }}
                  className={`py-2 text-xs rounded-lg border transition-all capitalize ${
                    riesgo === r ? 'border-lime/40 bg-lime/10 text-lime font-semibold' : 'border-dim text-muted hover:border-muted'
                  }`}>
                  {r}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-soft text-xs block mb-1.5">ROAS actual promedio</label>
              <input value={roasActual} onChange={e => { setRoasActual(e.target.value); setCalculado(false) }}
                placeholder="0 si es nuevo" className="input w-full px-3 py-2 text-sm mono" />
            </div>
            <div>
              <label className="text-soft text-xs block mb-1.5">Productos activos</label>
              <input value={productosActivos} onChange={e => { setProductosActivos(e.target.value); setCalculado(false) }}
                placeholder="0" className="input w-full px-3 py-2 text-sm mono" />
            </div>
          </div>
        </div>

        <button onClick={() => setCalculado(true)} disabled={!presupuesto}
          className="btn-lime w-full py-3 text-sm mb-6">
          Calcular plan →
        </button>

        {calculado && plan && (
          <div className="animate-slidein space-y-3">
            {/* Distribución */}
            <div className="card p-4">
              <p className="text-muted mono text-[10px] mb-3">DISTRIBUCIÓN DEL PRESUPUESTO / DÍA</p>
              {[
                { label: 'Testear productos nuevos', pct: plan.cfg.test * 100, usd: plan.paraTest, color: 'bg-blue-500' },
                { label: 'Escalar lo que funciona',  pct: plan.cfg.escalar * 100, usd: plan.paraEscalar, color: 'bg-neon' },
                { label: 'Mantener ganadores',       pct: plan.cfg.mantener * 100, usd: plan.paraMantener, color: 'bg-amber-400' },
              ].map(b => (
                <div key={b.label} className="mb-3">
                  <div className="flex justify-between mb-1">
                    <span className="text-soft text-xs">{b.label}</span>
                    <span className="text-white mono text-xs">{plan.fmt(b.usd)} ({b.pct}%)</span>
                  </div>
                  <div className="progress-bar">
                    <div className={`h-full ${b.color} rounded-full transition-all`} style={{ width: `${b.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>

            {/* Fase de testing */}
            <div className="card p-4">
              <p className="text-muted mono text-[10px] mb-3">FASE DE TESTING</p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { l: 'Productos a testear', v: String(plan.productosATestear) },
                  { l: 'Días por producto',   v: `${plan.diasTest} días` },
                  { l: '$ diario por test',   v: plan.fmt(plan.diarioPorTest) },
                  { l: 'Budget total/test',   v: plan.fmt(plan.budgetPorProducto) },
                ].map(s => (
                  <div key={s.l} className="bg-black/20 p-2 rounded">
                    <p className="text-muted text-[10px]">{s.l}</p>
                    <p className="text-white mono text-sm font-semibold">{s.v}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Señales de decisión */}
            <div className="card p-4">
              <p className="text-muted mono text-[10px] mb-3">CUÁNDO ESCALAR / PAUSAR</p>
              <div className="space-y-2">
                <div className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-neon flex-shrink-0 mt-1.5" />
                  <p className="text-soft text-xs">
                    <span className="text-neon font-semibold">Escalar</span> si ROAS ≥ {plan.senalEscalar.toFixed(1)}x por {plan.diasTest} días — subir 25-30% el presupuesto
                  </p>
                </div>
                <div className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 flex-shrink-0 mt-1.5" />
                  <p className="text-soft text-xs">
                    <span className="text-amber-400 font-semibold">Mantener</span> si ROAS entre {plan.senalPausar.toFixed(1)}x – {plan.senalEscalar.toFixed(1)}x — no tocar, testear otro creativo
                  </p>
                </div>
                <div className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-400 flex-shrink-0 mt-1.5" />
                  <p className="text-soft text-xs">
                    <span className="text-red-400 font-semibold">Pausar</span> si ROAS &lt; {plan.senalPausar.toFixed(1)}x por {plan.diasTest} días — matar campaña, probar otro producto
                  </p>
                </div>
              </div>
            </div>

            {/* Proyección */}
            {plan.revenueProyectado && (
              <div className="card-hi p-4">
                <p className="text-muted mono text-[10px] mb-2">PROYECCIÓN CON ROAS ACTUAL {roasActual}x</p>
                <p className="text-lime stat-number text-2xl">${(plan.revenueProyectado).toFixed(0)} USD</p>
                <p className="text-soft text-xs mt-1">revenue bruto mensual si mantenés el ROAS</p>
                <p className="text-muted text-[10px] mt-1">
                  Meta: $3.000/mes — faltan ${Math.max(0, 3000 - plan.revenueProyectado * 0.4).toFixed(0)} USD en ganancia neta
                </p>
              </div>
            )}

            {/* Camino a $3k */}
            <div className="card p-4">
              <p className="text-muted mono text-[10px] mb-3">CAMINO A $3.000 USD/MES</p>
              {[
                { fase: 'Sem. 1–4', accion: `Testear ${plan.productosATestear} producto(s) con ${plan.fmt(plan.diarioPorTest)}/día c/u`, estado: 'actual' },
                { fase: 'Sem. 5–8', accion: `Escalar el ganador a ${plan.fmt(plan.paraEscalar)}/día`, estado: 'next' },
                { fase: 'Sem. 9–12', accion: `Llegar a $100 USD/día neto = $3.000/mes`, estado: 'goal' },
              ].map((f, i) => (
                <div key={i} className="flex items-start gap-3 mb-2.5">
                  <span className={`mono text-[10px] font-bold px-2 py-1 rounded flex-shrink-0 ${
                    f.estado === 'actual' ? 'bg-lime/15 text-lime' :
                    f.estado === 'next'   ? 'bg-amber-500/15 text-amber-400' :
                    'bg-neon/15 text-neon'
                  }`}>{f.fase}</span>
                  <p className="text-soft text-xs mt-0.5">{f.accion}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
