'use client'
export const dynamic = 'force-dynamic'
import { useState, useEffect } from 'react'
import Navbar from '@/components/Navbar'
import { createClient } from '@/lib/supabase'
import { PY, METAS } from '@/lib/constants'

type Producto = { id: string; nombre: string; margen_bruto: number; precio_venta: number }
type Registro = {
  id: string
  fecha: string
  producto_nombre: string
  gasto_ads_usd: number
  pedidos_entregados: number
  pedidos_rechazados: number
  ganancia_neta_usd: number
  roas_meta: number
  tasa_entrega_pct: number
  cpv_usd: number
}

export default function TrackearPage() {
  const supabase = createClient()

  // Form state
  const [productos, setProductos] = useState<Producto[]>([])
  const [productoId, setProductoId] = useState('')
  const [fecha, setFecha] = useState(new Date().toISOString().split('T')[0])
  const [gastoAds, setGastoAds] = useState('')
  const [pedidosNuevos, setPedidosNuevos] = useState('')
  const [pedidosEntregados, setPedidosEntregados] = useState('')
  const [pedidosRechazados, setPedidosRechazados] = useState('')
  const [precioPromedio, setPrecioPromedio] = useState('')
  const [roasMeta, setRoasMeta] = useState('')
  const [frecuencia, setFrecuencia] = useState('')
  const [notas, setNotas] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [guardado, setGuardado] = useState(false)

  // Historial
  const [historial, setHistorial] = useState<Registro[]>([])
  const [loadingHistory, setLoadingHistory] = useState(true)

  useEffect(() => {
    const cargar = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const [{ data: prods }, { data: hist }] = await Promise.all([
        supabase.from('productos').select('id, nombre, margen_bruto, precio_venta')
          .eq('user_id', user.id).in('estado', ['activo', 'evaluando']).order('nombre'),
        supabase.from('resumen_financiero').select('*')
          .eq('user_id', user.id).order('fecha', { ascending: false }).limit(14),
      ])

      setProductos(prods || [])

      // Si hay un solo producto, pre-seleccionarlo
      if (prods?.length === 1) {
        setProductoId(prods[0].id)
        setPrecioPromedio(String(prods[0].precio_venta))
      }

      setHistorial(hist || [])
      setLoadingHistory(false)
    }
    cargar()
  }, [supabase])

  // Preview en tiempo real de la ganancia estimada
  const gasto = parseFloat(gastoAds) || 0
  const entregados = parseInt(pedidosEntregados) || 0
  const rechazados = parseInt(pedidosRechazados) || 0
  const precio = parseInt(precioPromedio.replace(/\D/g, '')) || 0
  const productoSeleccionado = productos.find(p => p.id === productoId)
  const margenPYG = productoSeleccionado?.margen_bruto || (precio > 0 ? precio * 0.45 : 0)
  const gananciaEstimada = entregados > 0
    ? ((entregados * margenPYG) / PY.fx_usd) - gasto
    : null
  const tasaEstimada = (entregados + rechazados) > 0
    ? (entregados / (entregados + rechazados) * 100).toFixed(0)
    : null

  const guardar = async () => {
    if (!gastoAds) return
    setGuardando(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data: reg } = await supabase.from('registros').upsert({
      user_id:            user.id,
      producto_id:        productoId || null,
      fecha,
      pais:               'PY',
      gasto_ads_usd:      parseFloat(gastoAds),
      pedidos_nuevos:     parseInt(pedidosNuevos) || 0,
      pedidos_entregados: entregados,
      pedidos_rechazados: rechazados,
      precio_promedio:    precio,
      roas_meta:          parseFloat(roasMeta) || 0,
      frecuencia:         parseFloat(frecuencia) || 0,
      notas,
    }, { onConflict: 'user_id,fecha,producto_id' }).select().single()

    // Recargar historial
    const { data: hist } = await supabase
      .from('resumen_financiero').select('*')
      .eq('user_id', user.id).order('fecha', { ascending: false }).limit(14)
    setHistorial(hist || [])

    setGuardado(true)
    setTimeout(() => setGuardado(false), 3000)
    setGuardando(false)
  }

  // Semáforo para el ROAS
  const semaforoRoas = (roas: number) => {
    if (!roas) return 'text-muted'
    if (roas >= METAS.roas_escalar) return 'text-neon'
    if (roas >= METAS.roas_minimo) return 'text-amber-400'
    return 'text-red-400'
  }

  return (
    <div className="min-h-screen pb-20 sm:pb-0">
      <Navbar />
      <main className="max-w-lg mx-auto px-4 py-6">

        <div className="mb-6 animate-fadein">
          <p className="text-muted mono text-[10px] mb-1">PASO 3</p>
          <h1 className="text-xl font-bold text-white">Registrar resultados</h1>
          <p className="text-soft text-sm mt-1">Cargá los datos del día — lo que Meta no te dice</p>
        </div>

        {/* Formulario */}
        <div className="card p-5 mb-5 animate-slidein">

          {/* Fecha + producto */}
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div>
              <label className="text-soft text-xs block mb-1.5">Fecha</label>
              <input type="date" value={fecha} onChange={e => setFecha(e.target.value)}
                className="input w-full px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="text-soft text-xs block mb-1.5">Producto</label>
              <select value={productoId} onChange={e => {
                setProductoId(e.target.value)
                const p = productos.find(x => x.id === e.target.value)
                if (p) setPrecioPromedio(String(p.precio_venta))
              }}
                className="input w-full px-3 py-2 text-sm">
                <option value="">General</option>
                {productos.map(p => <option key={p.id} value={p.id}>{p.nombre}</option>)}
              </select>
            </div>
          </div>

          <div className="border-t border-dim pt-4 mb-4">
            <p className="text-soft text-xs mb-3 mono">Meta Ads — lo que pusiste</p>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-muted text-[10px] block mb-1">Gasto USD *</label>
                <input value={gastoAds} onChange={e => setGastoAds(e.target.value)}
                  placeholder="15.00" className="input w-full px-2 py-2 text-sm mono" />
              </div>
              <div>
                <label className="text-muted text-[10px] block mb-1">ROAS que dice Meta</label>
                <input value={roasMeta} onChange={e => setRoasMeta(e.target.value)}
                  placeholder="2.5" className="input w-full px-2 py-2 text-sm mono" />
              </div>
              <div>
                <label className="text-muted text-[10px] block mb-1">Frecuencia</label>
                <input value={frecuencia} onChange={e => setFrecuencia(e.target.value)}
                  placeholder="1.2" className="input w-full px-2 py-2 text-sm mono" />
              </div>
            </div>
          </div>

          <div className="border-t border-dim pt-4 mb-4">
            <p className="text-soft text-xs mb-3 mono">Dropi — lo que pasó realmente</p>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-muted text-[10px] block mb-1">Pedidos nuevos</label>
                <input value={pedidosNuevos} onChange={e => setPedidosNuevos(e.target.value)}
                  placeholder="8" className="input w-full px-2 py-2 text-sm mono" />
              </div>
              <div>
                <label className="text-muted text-[10px] block mb-1">Precio promedio (Gs.)</label>
                <input value={precioPromedio} onChange={e => setPrecioPromedio(e.target.value)}
                  placeholder="150000" className="input w-full px-2 py-2 text-sm mono" />
              </div>
              <div>
                <label className="text-muted text-[10px] block mb-1 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-neon" />
                  Entregados
                </label>
                <input value={pedidosEntregados} onChange={e => setPedidosEntregados(e.target.value)}
                  placeholder="5" className="input w-full px-2 py-2 text-sm mono" />
              </div>
              <div>
                <label className="text-muted text-[10px] block mb-1 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
                  Rechazados
                </label>
                <input value={pedidosRechazados} onChange={e => setPedidosRechazados(e.target.value)}
                  placeholder="2" className="input w-full px-2 py-2 text-sm mono" />
              </div>
            </div>
          </div>

          {/* Preview resultado */}
          {gananciaEstimada !== null && (
            <div className={`p-3 rounded-lg mb-4 border ${
              gananciaEstimada >= 0 ? 'border-neon/20 bg-neon/5' : 'border-red-500/20 bg-red-500/5'
            }`}>
              <div className="flex items-center justify-between">
                <span className="text-soft text-xs">Ganancia estimada del día</span>
                <span className={`mono font-bold text-lg ${gananciaEstimada >= 0 ? 'text-neon' : 'text-red-400'}`}>
                  {gananciaEstimada >= 0 ? '+' : ''}{gananciaEstimada.toFixed(2)} USD
                </span>
              </div>
              {tasaEstimada && (
                <p className="text-muted text-[10px] mt-1">
                  Tasa de entrega real: {tasaEstimada}% · ROAS real ≠ ROAS Meta
                </p>
              )}
              {parseFloat(roasMeta) > 0 && gananciaEstimada < 0 && (
                <p className="text-amber-400 text-[11px] mt-2">
                  ⚠ Meta dice ROAS {roasMeta}x pero perdés ${Math.abs(gananciaEstimada).toFixed(2)} — los rechazos comen el margen
                </p>
              )}
            </div>
          )}

          <div>
            <label className="text-soft text-xs block mb-1.5">Notas del día (opcional)</label>
            <textarea value={notas} onChange={e => setNotas(e.target.value)}
              placeholder="Qué copy estás testeando, algo que notaste..."
              rows={2} className="input w-full px-3 py-2 text-xs" />
          </div>

          <button onClick={guardar} disabled={guardando || !gastoAds}
            className="btn-lime w-full py-3 text-sm mt-4">
            {guardando ? 'Guardando...' : guardado ? '✓ Guardado' : 'Guardar resultados del día →'}
          </button>
        </div>

        {/* Historial */}
        {!loadingHistory && historial.length > 0 && (
          <div className="animate-fadein">
            <p className="text-muted mono text-[10px] uppercase tracking-wider mb-3">
              Historial — últimas 2 semanas
            </p>

            {/* Resumen rápido */}
            {(() => {
              const total = historial.reduce((acc, r) => ({
                ganancia: acc.ganancia + (r.ganancia_neta_usd || 0),
                gasto:    acc.gasto    + (r.gasto_ads_usd || 0),
                entregados: acc.entregados + (r.pedidos_entregados || 0),
              }), { ganancia: 0, gasto: 0, entregados: 0 })
              return (
                <div className="grid grid-cols-3 gap-2 mb-3">
                  {[
                    { l: 'Ganancia total', v: `$${total.ganancia.toFixed(0)}`, c: total.ganancia >= 0 ? 'text-neon' : 'text-red-400' },
                    { l: 'Gasto total', v: `$${total.gasto.toFixed(0)}`, c: 'text-soft' },
                    { l: 'Entregados', v: String(total.entregados), c: 'text-white' },
                  ].map(s => (
                    <div key={s.l} className="card p-2.5 text-center">
                      <p className="text-muted text-[9px] mono mb-0.5">{s.l}</p>
                      <p className={`mono font-bold text-base ${s.c}`}>{s.v}</p>
                    </div>
                  ))}
                </div>
              )
            })()}

            <div className="space-y-1.5">
              {historial.map(r => {
                const esBueno = r.ganancia_neta_usd > 0
                return (
                  <div key={r.id} className="card px-3 py-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${esBueno ? 'bg-neon' : 'bg-red-400'}`} />
                        <span className="text-soft text-xs">
                          {new Date(r.fecha + 'T12:00:00').toLocaleDateString('es-PY', { weekday: 'short', day: 'numeric', month: 'short' })}
                        </span>
                        {r.producto_nombre && <span className="text-muted text-[10px]">· {r.producto_nombre}</span>}
                      </div>
                      <span className={`mono text-sm font-semibold ${esBueno ? 'text-neon' : 'text-red-400'}`}>
                        {r.ganancia_neta_usd > 0 ? '+' : ''}{r.ganancia_neta_usd?.toFixed(0) || 0} USD
                      </span>
                    </div>

                    <div className="flex items-center gap-3 mt-1.5 ml-3.5">
                      <span className="text-muted text-[10px]">
                        Ads: <span className="text-soft">${r.gasto_ads_usd?.toFixed(0)}</span>
                      </span>
                      <span className="text-muted text-[10px]">
                        ROAS Meta: <span className={semaforoRoas(r.roas_meta)}>{r.roas_meta?.toFixed(1) || '—'}x</span>
                      </span>
                      {r.tasa_entrega_pct && (
                        <span className="text-muted text-[10px]">
                          Entrega: <span className={parseFloat(String(r.tasa_entrega_pct)) >= 70 ? 'text-neon' : 'text-amber-400'}>
                            {r.tasa_entrega_pct}%
                          </span>
                        </span>
                      )}
                      {r.cpv_usd && (
                        <span className="text-muted text-[10px]">
                          CPV: <span className="text-soft">${r.cpv_usd?.toFixed(1)}</span>
                        </span>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Guía para decidir qué hacer */}
        {historial.length >= 4 && (
          <div className="mt-4 card p-4 animate-fadein">
            <p className="text-lime text-xs font-bold mb-3">Reglas de decisión ($15/día)</p>
            <div className="space-y-2 text-xs">
              {[
                { c: 'text-neon',     t: 'ROAS real ≥ 2.8x por 3 días → subir presupuesto 25%' },
                { c: 'text-amber-400',t: 'ROAS real 2.0–2.8x → mantener, testear nuevo copy' },
                { c: 'text-red-400',  t: 'ROAS real < 2.0x por 4 días → pausar campaña' },
                { c: 'text-soft',     t: 'Frecuencia > 2.5 → crear nuevo copy o nuevo ángulo' },
                { c: 'text-soft',     t: 'Tasa entrega < 65% → revisar descripción del producto' },
              ].map((r, i) => (
                <div key={i} className="flex items-start gap-2">
                  <span className="mono text-[10px] text-muted flex-shrink-0 mt-0.5">›</span>
                  <span className={r.c}>{r.t}</span>
                </div>
              ))}
            </div>
          </div>
        )}

      </main>
    </div>
  )
}
