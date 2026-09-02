'use client'
import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'

export type ProductoCtx = {
  id: string; nombre: string; precio: number; costo: number
  margen: number; categoria: string; margen_usd: number; cpv_real_usd: number
}

type RawProducto = {
  id: string; nombre: string; precio_venta_ideal: number; precio_venta: number
  costo_dropi: number; margen_pct: number; categoria: string; margen_usd: number; cpv_real_usd: number
}

// Componente selector de producto — se usa en el header de cada módulo
export function ProductoSelector({
  onSelect, selected
}: { onSelect: (p: ProductoCtx) => void; selected: ProductoCtx | null }) {
  const [productos, setProductos] = useState<RawProducto[]>([])
  const [open, setOpen]           = useState(false)
  const [loading, setLoading]     = useState(false)

  const cargar = async () => {
    setLoading(true)
    const res = await fetch('/api/productos')
    const data = await res.json()
    setProductos((data.productos || []).filter((p: RawProducto) => p.costo_dropi > 0))
    setLoading(false)
  }

  const elegir = (p: RawProducto) => {
    onSelect({
      id: p.id, nombre: p.nombre,
      precio: p.precio_venta_ideal || p.precio_venta,
      costo: p.costo_dropi, margen: p.margen_pct,
      categoria: p.categoria, margen_usd: p.margen_usd,
      cpv_real_usd: p.cpv_real_usd,
    })
    setOpen(false)
  }

  return (
    <div className="relative mb-4">
      <button
        onClick={() => { if (!open) cargar(); setOpen(!open) }}
        className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl border transition-all text-left text-sm"
        style={{ background:'var(--surface)', borderColor: selected ? 'rgba(124,92,252,.3)' : 'var(--border)', color:'var(--text1)' }}>
        <div className="flex items-center gap-2">
          <span style={{ color:'var(--accent)' }}>📦</span>
          <span style={{ color: selected ? 'var(--text1)' : 'var(--text3)' }}>
            {selected ? selected.nombre : 'Seleccionar producto'}
          </span>
        </div>
        {selected ? (
          <span className="tag tag-violet text-[10px]">
            Gs. {Math.round(selected.precio).toLocaleString('es-PY')} · {selected.margen?.toFixed(0)}% margen
          </span>
        ) : (
          <span style={{ color:'var(--text3)', fontSize:'12px' }}>▾</span>
        )}
      </button>

      {open && (
        <div className="absolute top-full left-0 right-0 mt-1 z-30 card py-1 shadow-xl"
          style={{ maxHeight:'280px', overflowY:'auto', background:'var(--card)' }}>
          {loading ? (
            <p className="text-xs px-3 py-3" style={{ color:'var(--text3)' }}>Cargando...</p>
          ) : productos.length === 0 ? (
            <div className="px-3 py-3">
              <p className="text-xs mb-2" style={{ color:'var(--text2)' }}>No tenés productos registrados todavía.</p>
              <Link href="/productos" className="text-xs underline" style={{ color:'var(--accent2)' }}>
                → Registrar producto
              </Link>
            </div>
          ) : (
            productos.map(p => (
              <button key={p.id} onClick={() => elegir(p)}
                className="w-full flex items-center justify-between px-3 py-2.5 text-left transition-all hover:bg-white/3 text-sm">
                <div>
                  <p style={{ color:'var(--text1)', fontSize:'13px' }}>{p.nombre}</p>
                  <p style={{ color:'var(--text3)', fontSize:'11px' }}>{p.categoria}</p>
                </div>
                <div className="text-right flex-shrink-0 ml-2">
                  <p style={{ color:'var(--accent3)', fontSize:'12px', fontWeight:600 }}>
                    Gs. {Math.round(p.precio_venta_ideal || p.precio_venta).toLocaleString('es-PY')}
                  </p>
                  <p style={{ color: (p.margen_pct || 0) >= 40 ? 'var(--good)' : 'var(--warn)', fontSize:'11px' }}>
                    {(p.margen_pct || 0).toFixed(0)}% margen
                  </p>
                </div>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  )
}

// Hook que combina URL params + selector manual
export function useProductoCtx(): { producto: ProductoCtx | null; setProducto: (p: ProductoCtx | null) => void; ProductoSelector: React.FC } {
  const params = useSearchParams()
  const [producto, setProducto] = useState<ProductoCtx | null>(null)

  useEffect(() => {
    const id       = params.get('productoId') || ''
    const nombre   = params.get('producto') || ''
    const precio   = parseInt(params.get('precio') || '0')
    const costo    = parseInt(params.get('costo') || '0')
    const margen   = parseFloat(params.get('margen') || '0')
    const categoria= params.get('categoria') || ''
    if (nombre && precio) {
      setProducto({ id, nombre, precio, costo, margen, categoria, margen_usd: margen * precio / 6350 / 100, cpv_real_usd: 0 })
    }
  }, [params])

  const Selector = () => (
    <ProductoSelector onSelect={setProducto} selected={producto} />
  )

  return { producto, setProducto, ProductoSelector: Selector }
}
