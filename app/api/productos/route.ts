import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabase } from '@/lib/supabase-server'

const FX = 6350 // PYG → USD

// Precios psicológicos de Paraguay (terminados en 7.000 o 9.000)
const PRECIOS_MAGICOS = [
  89000,97000,107000,117000,127000,137000,147000,
  157000,167000,177000,197000,217000,237000,257000,297000
]

function calcularPrecioIdeal(costoDropi: number, flete: number = 38000): {
  precioIdeal: number; precioTachado: number; margenPYG: number; margenPct: number; margenUSD: number; cpvRealUSD: number; pedidosDiaMeta: number; esViable: boolean
} {
  const costoTotal = costoDropi + flete
  // Precio mínimo viable: costo × 2.2 con margen ≥ 40%
  const precioMin = costoTotal / 0.60
  // Encontrar el precio mágico más cercano que supera el mínimo
  const precioIdeal = PRECIOS_MAGICOS.find(p => p >= precioMin) || Math.round(precioMin / 10000) * 10000
  const precioTachado = Math.round(precioIdeal * 1.35 / 1000) * 1000
  const margenPYG = precioIdeal - costoTotal
  const margenPct = (margenPYG / precioIdeal) * 100
  const margenUSD = margenPYG / FX
  // CPV real = CPA / tasa_entrega. CPA estimado = margenUSD / 1.5
  const cpaEstimado = margenUSD / 1.5
  const cpvRealUSD = cpaEstimado / 0.75
  // Pedidos/día para $100 USD neto (meta diaria de $3k/mes)
  const gananciaNetaPorVenta = margenUSD - cpvRealUSD
  const pedidosDiaMeta = gananciaNetaPorVenta > 0 ? Math.ceil(100 / gananciaNetaPorVenta) : 0
  const esViable = margenPct >= 35 && margenUSD >= 5

  return { precioIdeal, precioTachado, margenPYG, margenPct, margenUSD, cpvRealUSD, pedidosDiaMeta, esViable }
}

export async function GET() {
  const supabase = await createServerSupabase()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const { data } = await supabase
    .from('productos')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  return NextResponse.json({ productos: data || [] })
}

export async function POST(req: NextRequest) {
  const supabase = await createServerSupabase()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const body = await req.json()
  const { nombre, descripcion, costo_dropi, flete, categoria, url_dropi, url_imagen, notas, tags } = body

  if (!nombre || !costo_dropi) {
    return NextResponse.json({ error: 'nombre y costo_dropi son requeridos' }, { status: 400 })
  }

  const calc = calcularPrecioIdeal(parseInt(costo_dropi), parseInt(flete) || 38000)

  const { data, error } = await supabase.from('productos').insert({
    user_id:           user.id,
    nombre,
    descripcion:       descripcion || '',
    costo_dropi:       parseInt(costo_dropi),
    flete:             parseInt(flete) || 38000,
    precio_venta:      calc.precioIdeal,
    precio_venta_ideal:calc.precioIdeal,
    precio_tachado:    calc.precioTachado,
    margen_bruto:      calc.margenPYG,
    margen_pct:        parseFloat(calc.margenPct.toFixed(1)),
    margen_usd:        parseFloat(calc.margenUSD.toFixed(2)),
    cpv_real_usd:      parseFloat(calc.cpvRealUSD.toFixed(2)),
    pedidos_dia_meta:  calc.pedidosDiaMeta,
    categoria:         categoria || '',
    url_dropi:         url_dropi || '',
    url_imagen:        url_imagen || '',
    notas:             notas || '',
    tags:              tags || [],
    estado:            calc.esViable ? 'activo' : 'evaluando',
  }).select().single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ producto: data })
}

export async function PATCH(req: NextRequest) {
  const supabase = await createServerSupabase()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const body = await req.json()
  const { id, precio_venta_manual, ...rest } = body

  let updates: Record<string, unknown> = { ...rest }

  // Si se cambia el precio manualmente, recalcular márgenes
  if (precio_venta_manual && rest.costo_dropi) {
    const margenPYG = parseInt(precio_venta_manual) - parseInt(rest.costo_dropi) - (parseInt(rest.flete) || 38000)
    const margenPct = (margenPYG / parseInt(precio_venta_manual)) * 100
    const margenUSD = margenPYG / FX
    updates = {
      ...updates,
      precio_venta:       parseInt(precio_venta_manual),
      precio_venta_ideal: parseInt(precio_venta_manual),
      margen_bruto:       margenPYG,
      margen_pct:         parseFloat(margenPct.toFixed(1)),
      margen_usd:         parseFloat(margenUSD.toFixed(2)),
    }
  } else if (rest.costo_dropi) {
    // Recalcular si cambia el costo
    const calc = calcularPrecioIdeal(parseInt(rest.costo_dropi), parseInt(rest.flete) || 38000)
    updates = {
      ...updates,
      precio_venta:       calc.precioIdeal,
      precio_venta_ideal: calc.precioIdeal,
      precio_tachado:     calc.precioTachado,
      margen_bruto:       calc.margenPYG,
      margen_pct:         parseFloat(calc.margenPct.toFixed(1)),
      margen_usd:         parseFloat(calc.margenUSD.toFixed(2)),
      cpv_real_usd:       parseFloat(calc.cpvRealUSD.toFixed(2)),
      pedidos_dia_meta:   calc.pedidosDiaMeta,
    }
  }

  const { data, error } = await supabase.from('productos').update(updates).eq('id', id).eq('user_id', user.id).select().single()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ producto: data })
}

export async function DELETE(req: NextRequest) {
  const supabase = await createServerSupabase()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const id = searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'id requerido' }, { status: 400 })

  await supabase.from('productos').delete().eq('id', id).eq('user_id', user.id)
  return NextResponse.json({ ok: true })
}
