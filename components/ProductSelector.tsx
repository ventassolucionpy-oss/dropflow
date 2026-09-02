'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import Link from 'next/link'

type Producto = {
  id: string; nombre: string; costo_dropi: number; costo_envio: number
  precio_venta: number; precio_tachado: number; margen_bruto: number
  categoria: string; descripcion: string; url_dropi: string
}

type Props = {
  onSelect: (p: Producto) => void
  selected?: Producto | null
  label?: string
}

const FX = 6350

export default function ProductSelector({ onSelect, selected, label = 'Producto' }: Props) {
  const supabase = createClient()
  const [productos, setProductos] = useState<Producto[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const cargar = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data } = await supabase.from('productos').select('*').eq('user_id', user.id).in('estado', ['activo','evaluando']).order('estado').order('nombre')
      setProductos(data || [])
      setLoading(false)
    }
    cargar()
  }, [supabase])

  if (loading) return <div style={{ height: 44, background: 'var(--surface)', borderRadius: 10, border: '1px solid var(--border)' }} />

  if (productos.length === 0) return (
    <div style={{ padding: '12px 14px', background: 'rgba(124,92,252,.06)', border: '1px solid rgba(124,92,252,.2)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <p style={{ fontSize: 13, color: 'var(--text3)' }}>No tenés productos registrados</p>
      <Link href="/productos" style={{ fontSize: 12, color: 'var(--accent3)', fontWeight: 600 }}>Agregar →</Link>
    </div>
  )

  return (
    <div>
      <label style={{ fontSize: 12, color: 'var(--text2)', display: 'block', marginBottom: 6 }}>{label}</label>
      <select
        value={selected?.id || ''}
        onChange={e => {
          const p = productos.find(x => x.id === e.target.value)
          if (p) onSelect(p)
        }}
        className="input" style={{ padding: '10px 12px' }}
      >
        <option value="">Seleccioná un producto...</option>
        {productos.map(p => {
          const mg = ((p.margen_bruto / p.precio_venta) * 100).toFixed(0)
          const mgUSD = (p.margen_bruto / FX).toFixed(2)
          return (
            <option key={p.id} value={p.id}>
              {p.nombre} — Gs. {p.precio_venta.toLocaleString()} · Margen {mg}% · ${mgUSD}
            </option>
          )
        })}
      </select>

      {selected && (
        <div style={{ marginTop: 8, padding: '10px 12px', background: 'rgba(124,92,252,.07)', border: '1px solid rgba(124,92,252,.2)', borderRadius: 10, display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8 }}>
          {[
            { l: 'Costo Dropi', v: `Gs. ${selected.costo_dropi.toLocaleString()}` },
            { l: 'Precio venta', v: `Gs. ${selected.precio_venta.toLocaleString()}` },
            { l: 'Margen USD', v: `$${(selected.margen_bruto / FX).toFixed(2)}`, c: selected.margen_bruto / FX >= 6 ? 'var(--good)' : 'var(--warn)' },
          ].map(s => (
            <div key={s.l} style={{ textAlign: 'center' }}>
              <p style={{ fontSize: 10, color: 'var(--text3)' }}>{s.l}</p>
              <p style={{ fontSize: 12, fontWeight: 600, color: s.c || 'var(--text1)' }}>{s.v}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
