'use client'
export const dynamic = 'force-dynamic'
import { useState, useMemo } from 'react'
import Navbar from '@/components/Navbar'

const FX = 6350

export default function RentabilidadPage() {
  const [precioVenta, setPrecioVenta]         = useState('')
  const [costoProducto, setCostoProducto]     = useState('')
  const [costoEnvio, setCostoEnvio]           = useState('38000')
  const [tasaEntrega, setTasaEntrega]         = useState('75')
  const [presupuestoDiario, setPresupuestoDiario] = useState('15')
  const [diasCampana, setDiasCampana]         = useState('30')
  const [tasaConversion, setTasaConversion]   = useState('2.5')
  const [cpc, setCpc]                         = useState('0.15')
  const [escenario, setEscenario]             = useState<'conservador'|'base'|'optimista'>('base')
  const [calculado, setCalculado]             = useState(false)

  const calc = useMemo(() => {
    const pv = parseFloat(precioVenta) || 0
    const cp = parseFloat(costoProducto) || 0
    const ce = parseFloat(costoEnvio) || 38000
    const te = parseFloat(tasaEntrega) / 100 || 0.75
    const pd = parseFloat(presupuestoDiario) || 15
    const dias = parseFloat(diasCampana) || 30
    const tc = parseFloat(tasaConversion) / 100 || 0.025
    const cpcUSD = parseFloat(cpc) || 0.15

    if (!pv || !cp) return null

    const pvUSD = pv / FX
    const cpUSD = cp / FX
    const ceUSD = ce / FX
    const costoTotalUSD = cpUSD + ceUSD
    const margenBruto = pvUSD - costoTotalUSD
    const margenPct = pvUSD > 0 ? (margenBruto / pvUSD) * 100 : 0
    const roasBE = margenBruto > 0 ? pvUSD / margenBruto : 0

    const gastoTotal = pd * dias
    const clicks = cpcUSD > 0 ? gastoTotal / cpcUSD : 0

    const factores = { conservador: 0.6, base: 1.0, optimista: 1.4 }
    const f = factores[escenario]

    const ventas = clicks * tc * f
    const entregados = ventas * te
    const revenueUSD = entregados * pvUSD
    const costoMercanciaUSD = entregados * costoTotalUSD
    const gananciaNeta = revenueUSD - gastoTotal - costoMercanciaUSD
    const roasReal = gastoTotal > 0 ? revenueUSD / gastoTotal : 0
    const gananciaDiaria = gananciaNeta / dias
    const proyeccionMes = gananciaDiaria * 30

    // Para llegar a $3k/mes
    const diasParaMeta = gananciaDiaria > 0 ? Math.ceil(3000 / gananciaDiaria) : null

    return {
      pvUSD, cpUSD, ceUSD, costoTotalUSD, margenBruto, margenPct, roasBE,
      gastoTotal, clicks, ventas, entregados, revenueUSD, costoMercanciaUSD,
      gananciaNeta, roasReal, gananciaDiaria, proyeccionMes, diasParaMeta,
      esViable: margenPct >= 35 && roasBE < 3.5,
    }
  }, [precioVenta, costoProducto, costoEnvio, tasaEntrega, presupuestoDiario, diasCampana, tasaConversion, cpc, escenario])

  return (
    <div className="min-h-screen pb-20 sm:pb-0">
      <Navbar />
      <main className="max-w-lg mx-auto px-4 py-6">

        <div className="mb-6 animate-fadein">
          <p className="text-muted mono text-[10px] mb-1">HERRAMIENTA</p>
          <h1 className="text-xl font-bold text-white">Calculadora de rentabilidad</h1>
          <p className="text-soft text-sm mt-1">Proyectá tu ganancia real antes de gastar un peso en ads</p>
        </div>

        <div className="card p-4 mb-4 space-y-3 animate-slidein">
          <p className="text-soft text-xs mono font-semibold">Producto (en Guaraníes)</p>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="text-muted text-[10px] block mb-1">Precio venta *</label>
              <input value={precioVenta} onChange={e => { setPrecioVenta(e.target.value); setCalculado(false) }}
                placeholder="150000" className="input w-full px-2 py-2 text-sm mono" />
            </div>
            <div>
              <label className="text-muted text-[10px] block mb-1">Costo Dropi *</label>
              <input value={costoProducto} onChange={e => { setCostoProducto(e.target.value); setCalculado(false) }}
                placeholder="70000" className="input w-full px-2 py-2 text-sm mono" />
            </div>
            <div>
              <label className="text-muted text-[10px] block mb-1">Costo envío</label>
              <input value={costoEnvio} onChange={e => { setCostoEnvio(e.target.value); setCalculado(false) }}
                placeholder="38000" className="input w-full px-2 py-2 text-sm mono" />
            </div>
          </div>

          <div className="border-t border-dim pt-3">
            <p className="text-soft text-xs mono font-semibold mb-2">Campaña (en USD)</p>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-muted text-[10px] block mb-1">$ por día</label>
                <input value={presupuestoDiario} onChange={e => { setPresupuestoDiario(e.target.value); setCalculado(false) }}
                  placeholder="15" className="input w-full px-2 py-2 text-sm mono" />
              </div>
              <div>
                <label className="text-muted text-[10px] block mb-1">Días campaña</label>
                <input value={diasCampana} onChange={e => { setDiasCampana(e.target.value); setCalculado(false) }}
                  placeholder="30" className="input w-full px-2 py-2 text-sm mono" />
              </div>
              <div>
                <label className="text-muted text-[10px] block mb-1">CPC promedio USD</label>
                <input value={cpc} onChange={e => { setCpc(e.target.value); setCalculado(false) }}
                  placeholder="0.15" className="input w-full px-2 py-2 text-sm mono" />
              </div>
              <div>
                <label className="text-muted text-[10px] block mb-1">Tasa conv. %</label>
                <input value={tasaConversion} onChange={e => { setTasaConversion(e.target.value); setCalculado(false) }}
                  placeholder="2.5" className="input w-full px-2 py-2 text-sm mono" />
              </div>
            </div>
          </div>

          <div>
            <label className="text-muted text-[10px] block mb-1">Tasa de entrega COD %</label>
            <div className="flex items-center gap-3">
              <input type="range" min="50" max="95" value={tasaEntrega}
                onChange={e => { setTasaEntrega(e.target.value); setCalculado(false) }}
                className="flex-1 accent-lime" />
              <span className="text-lime mono text-sm font-bold w-10 text-right">{tasaEntrega}%</span>
            </div>
            <p className="text-muted text-[10px]">Paraguay promedio: 75%</p>
          </div>

          {/* Escenarios */}
          <div>
            <label className="text-soft text-xs block mb-2">Escenario</label>
            <div className="grid grid-cols-3 gap-1.5">
              {(['conservador', 'base', 'optimista'] as const).map(e => (
                <button key={e} onClick={() => { setEscenario(e); setCalculado(false) }}
                  className={`py-2 text-xs rounded-lg border transition-all capitalize ${
                    escenario === e
                      ? e === 'conservador' ? 'border-red-500/40 bg-red-500/10 text-red-300 font-semibold' :
                        e === 'optimista' ? 'border-neon/40 bg-neon/10 text-neon font-semibold' :
                        'border-lime/40 bg-lime/10 text-lime font-semibold'
                      : 'border-dim text-muted hover:border-muted'
                  }`}>
                  {e}
                </button>
              ))}
            </div>
          </div>
        </div>

        <button onClick={() => setCalculado(true)} disabled={!precioVenta || !costoProducto}
          className="btn-lime w-full py-3 text-sm mb-6">
          Calcular rentabilidad →
        </button>

        {calculado && calc && (
          <div className="animate-slidein space-y-3">
            {/* KPIs principales */}
            <div className="grid grid-cols-2 gap-2">
              {[
                { l: 'Ganancia neta/mes', v: `$${calc.proyeccionMes.toFixed(0)}`, big: true,
                  c: calc.proyeccionMes >= 3000 ? 'text-neon' : calc.proyeccionMes >= 1000 ? 'text-amber-400' : 'text-red-400' },
                { l: 'Ganancia/día', v: `$${calc.gananciaDiaria.toFixed(2)}`, big: true,
                  c: calc.gananciaDiaria >= 100 ? 'text-neon' : calc.gananciaDiaria > 0 ? 'text-amber-400' : 'text-red-400' },
                { l: 'ROAS real', v: `${calc.roasReal.toFixed(2)}x`, big: false,
                  c: calc.roasReal >= 2.8 ? 'text-neon' : calc.roasReal >= 2.2 ? 'text-amber-400' : 'text-red-400' },
                { l: 'ROAS break-even', v: `${calc.roasBE.toFixed(2)}x`, big: false, c: 'text-soft' },
                { l: 'Margen bruto', v: `${calc.margenPct.toFixed(0)}%`, big: false,
                  c: calc.margenPct >= 40 ? 'text-neon' : calc.margenPct >= 30 ? 'text-amber-400' : 'text-red-400' },
                { l: 'Entregados/mes', v: Math.round(calc.entregados).toString(), big: false, c: 'text-white' },
              ].map(s => (
                <div key={s.l} className="card p-3">
                  <p className="text-muted text-[10px]">{s.l}</p>
                  <p className={`mono font-bold ${s.big ? 'text-2xl' : 'text-lg'} ${s.c}`}>{s.v}</p>
                </div>
              ))}
            </div>

            {/* Meta $3k */}
            {calc.proyeccionMes > 0 && (
              <div className={`card p-4 border ${calc.proyeccionMes >= 3000 ? 'border-neon/30 bg-neon/5' : 'border-amber-500/20'}`}>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-soft text-xs">Meta: $3.000 USD/mes</p>
                  <span className={`mono text-xs font-bold ${calc.proyeccionMes >= 3000 ? 'text-neon' : 'text-amber-400'}`}>
                    {Math.min((calc.proyeccionMes / 3000 * 100), 100).toFixed(0)}%
                  </span>
                </div>
                <div className="progress-bar mb-2">
                  <div className="progress-fill" style={{ width: `${Math.min(calc.proyeccionMes / 3000 * 100, 100)}%` }} />
                </div>
                {calc.diasParaMeta && calc.proyeccionMes < 3000 ? (
                  <p className="text-muted text-xs">
                    Con estos números necesitás ~{calc.diasParaMeta} días para llegar a $3.000/mes de ganancia neta
                  </p>
                ) : (
                  <p className="text-neon text-xs font-semibold">✓ Este producto puede llevarte a $3.000/mes</p>
                )}
              </div>
            )}

            {/* Desglose */}
            <div className="card p-4">
              <p className="text-muted mono text-[10px] mb-3">DESGLOSE DEL MES</p>
              {[
                { l: 'Clicks estimados',    v: Math.round(calc.clicks).toString(),     c: 'text-white' },
                { l: 'Ventas totales',      v: Math.round(calc.ventas).toString(),      c: 'text-white' },
                { l: 'Ventas entregadas',   v: Math.round(calc.entregados).toString(),  c: 'text-white' },
                { l: 'Revenue bruto',       v: `$${calc.revenueUSD.toFixed(2)}`,       c: 'text-white' },
                { l: 'Gasto en ads',        v: `-$${calc.gastoTotal.toFixed(2)}`,      c: 'text-red-400' },
                { l: 'Costo mercancía',     v: `-$${calc.costoMercanciaUSD.toFixed(2)}`, c: 'text-red-400' },
                { l: 'Ganancia neta',       v: `$${calc.gananciaNeta.toFixed(2)}`,     c: calc.gananciaNeta > 0 ? 'text-neon' : 'text-red-400' },
              ].map(s => (
                <div key={s.l} className="flex justify-between py-1 border-b border-dim last:border-0 last:font-bold">
                  <span className="text-soft text-xs">{s.l}</span>
                  <span className={`mono text-xs ${s.c}`}>{s.v}</span>
                </div>
              ))}
            </div>

            {!calc.esViable && (
              <div className="card p-4 border border-amber-500/30 bg-amber-500/5">
                <p className="text-amber-400 text-xs font-semibold mb-1">⚠ Revisar antes de lanzar</p>
                <p className="text-soft text-xs">
                  {calc.margenPct < 35 ? `Margen de ${calc.margenPct.toFixed(0)}% — muy bajo. Buscá un producto con ≥40% de margen. ` : ''}
                  {calc.roasBE > 3.5 ? `ROAS break-even de ${calc.roasBE.toFixed(1)}x es muy difícil de lograr en Paraguay. ` : ''}
                </p>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
