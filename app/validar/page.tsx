'use client'
export const dynamic = 'force-dynamic'
import { useState } from 'react'
import Navbar from '@/components/Navbar'
import Link from 'next/link'
import { createClient } from '@/lib/supabase'
import { PY, calcularMargen, pedidosDiarios, METAS } from '@/lib/constants'

const CATEGORIAS = ['Salud y bienestar', 'Hogar', 'Belleza', 'Deportes', 'Mascotas', 'Bebés', 'Electrónica', 'Otro']

type Resultado = {
  margenPYG: number
  margenPct: number
  margenUSD: number
  esViable: boolean
  pedidosDiarios: number
  presupuestoDiario: number
  razonNoViable?: string
}

export default function ValidarPage() {
  const supabase = createClient()

  const [nombre, setNombre]           = useState('')
  const [categoria, setCategoria]     = useState('')
  const [urlDropi, setUrlDropi]       = useState('')
  const [precioVenta, setPrecioVenta] = useState('')
  const [costoDropi, setCostoDropi]   = useState('')
  const [flete, setFlete]             = useState('0')
  const [resultado, setResultado]     = useState<Resultado | null>(null)
  const [guardando, setGuardando]     = useState(false)
  const [guardado, setGuardado]       = useState(false)

  const calcular = () => {
    const pv = parseInt(precioVenta.replace(/\D/g, '')) || 0
    const cd = parseInt(costoDropi.replace(/\D/g, '')) || 0
    const fl = parseInt(flete.replace(/\D/g, '')) || 0

    if (!pv || !cd) return

    const { margenPYG, margenPct, margenUSD, esViable } = calcularMargen(pv, cd, fl)
    const pd = pedidosDiarios(margenPYG)

    // Presupuesto sugerido: pd / tasa_entrega × CPV estimado
    const cpvEstimado = margenUSD / 1.5
    const presupuesto = Math.ceil((pd / PY.tasa_entrega) * cpvEstimado)

    let razon = ''
    if (!esViable) {
      if (margenPct < 40) razon = `Margen de ${margenPct.toFixed(0)}% — necesitás mínimo 40% para cubrir ads y rechazos`
      else if (margenUSD < 6) razon = `Margen de $${margenUSD.toFixed(2)} USD — necesitás mínimo $6 USD por venta`
    }

    setResultado({ margenPYG, margenPct, margenUSD, esViable, pedidosDiarios: pd, presupuestoDiario: presupuesto, razonNoViable: razon })
  }

  const guardar = async () => {
    if (!resultado || !nombre) return
    setGuardando(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    await supabase.from('productos').insert({
      user_id:      user.id,
      nombre,
      categoria,
      url_dropi:    urlDropi,
      precio_venta: parseInt(precioVenta.replace(/\D/g, '')),
      costo_dropi:  parseInt(costoDropi.replace(/\D/g, '')),
      flete:        parseInt(flete.replace(/\D/g, '')) || 0,
      estado:       resultado.esViable ? 'activo' : 'evaluando',
    })

    setGuardado(true)
    setGuardando(false)
  }

  const pv = parseInt(precioVenta.replace(/\D/g, '')) || 0
  const cd = parseInt(costoDropi.replace(/\D/g, '')) || 0
  const fl = parseInt(flete.replace(/\D/g, '')) || 0
  const preview = pv > 0 && cd > 0 ? calcularMargen(pv, cd, fl) : null

  return (
    <div className="min-h-screen pb-20 sm:pb-0">
      <Navbar />
      <main className="max-w-lg mx-auto px-4 py-6">

        <div className="mb-6 animate-fadein">
          <p className="text-muted mono text-[10px] mb-1">PASO 1</p>
          <h1 className="text-xl font-bold text-white">Validar producto</h1>
          <p className="text-soft text-sm mt-1">
            Calculá si el margen soporta Meta Ads + rechazos COD en Paraguay
          </p>
        </div>

        {/* Formulario */}
        <div className="space-y-4 animate-slidein">

          <div>
            <label className="text-soft text-xs block mb-1.5">Nombre del producto *</label>
            <input
              value={nombre} onChange={e => setNombre(e.target.value)}
              placeholder="Ej: Masajeador eléctrico de cuello"
              className="input w-full px-3 py-2.5 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-soft text-xs block mb-1.5">Categoría</label>
              <select value={categoria} onChange={e => setCategoria(e.target.value)}
                className="input w-full px-3 py-2.5 text-sm">
                <option value="">Elegir...</option>
                {CATEGORIAS.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="text-soft text-xs block mb-1.5">URL en Dropi</label>
              <input
                value={urlDropi} onChange={e => setUrlDropi(e.target.value)}
                placeholder="https://dropi.co/..."
                className="input w-full px-3 py-2.5 text-sm"
              />
            </div>
          </div>

          {/* Precios */}
          <div className="card p-4">
            <p className="text-soft text-xs mb-3 mono">Estructura de precios (en Guaraníes)</p>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between mb-1">
                  <label className="text-soft text-xs">Precio de venta al cliente *</label>
                  {pv > 0 && <span className="text-muted mono text-[10px]">≈ ${(pv / PY.fx_usd).toFixed(2)} USD</span>}
                </div>
                <input
                  value={precioVenta} onChange={e => { setPrecioVenta(e.target.value); setResultado(null) }}
                  placeholder="150.000"
                  className="input w-full px-3 py-2.5 text-sm"
                />
                <p className="text-muted text-[10px] mt-1">Rango ideal: Gs. 90.000 – 250.000</p>
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <label className="text-soft text-xs">Costo en Dropi *</label>
                  {cd > 0 && <span className="text-muted mono text-[10px]">≈ ${(cd / PY.fx_usd).toFixed(2)} USD</span>}
                </div>
                <input
                  value={costoDropi} onChange={e => { setCostoDropi(e.target.value); setResultado(null) }}
                  placeholder="70.000"
                  className="input w-full px-3 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="text-soft text-xs block mb-1">Costo de flete (si aplica)</label>
                <input
                  value={flete} onChange={e => { setFlete(e.target.value); setResultado(null) }}
                  placeholder="0"
                  className="input w-full px-3 py-2.5 text-sm"
                />
              </div>
            </div>

            {/* Preview en tiempo real */}
            {preview && (
              <div className={`mt-3 p-3 rounded-lg flex items-center justify-between border ${
                preview.esViable ? 'border-neon/20 bg-neon/5' : 'border-amber-500/20 bg-amber-500/5'
              }`}>
                <span className="text-soft text-xs">Margen bruto</span>
                <div className="text-right">
                  <span className={`mono font-bold text-sm ${preview.esViable ? 'text-neon' : 'text-amber-400'}`}>
                    {preview.margenPct.toFixed(0)}% · ${preview.margenUSD.toFixed(2)}
                  </span>
                  <p className="text-muted text-[10px]">Gs. {preview.margenPYG.toLocaleString()}</p>
                </div>
              </div>
            )}
          </div>

          <button
            onClick={calcular}
            disabled={!nombre || !precioVenta || !costoDropi}
            className="btn-lime w-full py-3 text-sm"
          >
            Analizar viabilidad →
          </button>
        </div>

        {/* Resultado */}
        {resultado && (
          <div className={`mt-6 card p-5 border animate-slidein ${resultado.esViable ? 'border-neon/30 bg-neon/5' : 'border-red-500/30 bg-red-500/5'}`}>

            <div className="flex items-center gap-2 mb-4">
              <span className={`text-xl ${resultado.esViable ? '' : ''}`}>
                {resultado.esViable ? '✓' : '✗'}
              </span>
              <h2 className={`font-bold text-base ${resultado.esViable ? 'text-neon' : 'text-red-400'}`}>
                {resultado.esViable ? 'Producto viable para anunciar' : 'Margen insuficiente'}
              </h2>
            </div>

            {resultado.razonNoViable && (
              <p className="text-amber-400 text-xs mb-4 p-3 bg-amber-500/10 rounded-lg">
                ⚠ {resultado.razonNoViable}
              </p>
            )}

            {/* Números clave */}
            <div className="grid grid-cols-2 gap-2 mb-4">
              {[
                { l: 'Margen bruto',       v: `${resultado.margenPct.toFixed(0)}%`,       c: resultado.margenPct >= 40 ? 'text-neon' : 'text-amber-400' },
                { l: 'Margen en USD',      v: `$${resultado.margenUSD.toFixed(2)}`,        c: resultado.margenUSD >= 6 ? 'text-neon' : 'text-amber-400' },
                { l: 'Pedidos/día p/$100', v: `${resultado.pedidosDiarios} entregados`,    c: 'text-white' },
                { l: 'Ads sugeridos/día',  v: `$${resultado.presupuestoDiario} USD`,        c: 'text-soft' },
              ].map(item => (
                <div key={item.l} className="bg-black/20 p-3 rounded-lg">
                  <p className="text-muted text-[10px] mb-1">{item.l}</p>
                  <p className={`mono font-bold text-sm ${item.c}`}>{item.v}</p>
                </div>
              ))}
            </div>

            {/* Camino al objetivo */}
            {resultado.esViable && (
              <div className="border-t border-dim pt-4">
                <p className="text-soft text-xs mb-3">📍 Tu camino a $3.000 USD/mes</p>
                <div className="space-y-1.5 text-xs">
                  <p className="text-soft">
                    → Necesitás <span className="text-white font-bold">{resultado.pedidosDiarios} pedidos entregados/día</span>
                  </p>
                  <p className="text-soft">
                    → Con tasa de entrega 75%, lanzar <span className="text-white font-bold">{Math.ceil(resultado.pedidosDiarios / 0.75)} pedidos/día</span>
                  </p>
                  <p className="text-soft">
                    → Presupuesto de ads para eso: <span className="text-white font-bold">${resultado.presupuestoDiario} USD/día</span>
                  </p>
                  <p className="text-lime mt-2 font-medium">
                    → Empezá testeando con $15/día durante 4 días para validar el copy
                  </p>
                </div>
              </div>
            )}

            {/* Acciones */}
            <div className="flex gap-2 mt-4">
              {!guardado ? (
                <button onClick={guardar} disabled={guardando}
                  className="btn-ghost flex-1 py-2.5 text-xs">
                  {guardando ? 'Guardando...' : 'Guardar producto'}
                </button>
              ) : (
                <span className="flex-1 text-center text-neon text-xs py-2.5">✓ Guardado</span>
              )}
              {resultado.esViable && (
                <Link href={`/copies?producto=${encodeURIComponent(nombre)}&categoria=${encodeURIComponent(categoria)}&precio=${precioVenta}&margen=${resultado.margenPct.toFixed(0)}`}
                  className="btn-lime flex-1 py-2.5 text-xs text-center">
                  Generar copy →
                </Link>
              )}
            </div>
          </div>
        )}

        {/* Consejos */}
        <div className="mt-6 card p-4 animate-fadein">
          <p className="text-muted mono text-[10px] uppercase tracking-wider mb-3">Qué buscar en Dropi</p>
          <div className="space-y-2">
            {[
              ['✓', 'Precio venta Gs. 90.000 – 250.000', 'neon'],
              ['✓', 'Margen bruto ≥ 40% (cubre ads + rechazos)', 'neon'],
              ['✓', 'Producto con problema claro (dolor, necesidad)', 'neon'],
              ['✓', 'Stock disponible para Paraguay', 'neon'],
              ['✗', 'Precio < Gs. 70.000 — muy barato para anunciar', 'red-400'],
              ['✗', 'Margen < 35% — no soporta la tasa de rechazo 25%', 'red-400'],
            ].map(([s, t, c]) => (
              <div key={t} className="flex items-start gap-2">
                <span className={`text-${c} text-xs flex-shrink-0 mono`}>{s}</span>
                <span className="text-soft text-xs">{t}</span>
              </div>
            ))}
          </div>
        </div>

      </main>
    </div>
  )
}
