// Constantes de operación para Paraguay (con escalado a CO y MX)

export const PY = {
  code:            'PY',
  nombre:          'Paraguay',
  bandera:         '🇵🇾',
  moneda:          'PYG',
  simbolo:         'Gs.',
  fx_usd:          6350,           // 1 USD = 6350 PYG (actualizar mensualmente)
  tasa_entrega:    0.75,           // 75% de pedidos se entregan
  cpm_promedio:    1.8,            // USD — muy bajo, ideal para testear
  idioma_copy:     'español rioplatense neutro con chiches paraguayos',
  precio_min_pyg:  90_000,         // Gs. 90.000 = ~$14 USD — mínimo viable
  precio_ideal_pyg:150_000,        // Gs. 150.000 = ~$24 USD — punto dulce
  precio_max_pyg:  250_000,        // Gs. 250.000 = ~$39 USD — límite sin fricción
  categorias_top:  ['Salud y bienestar','Hogar','Belleza','Mascotas','Bebés'],
}

export const METAS = {
  ingreso_mensual_usd: 3_000,
  ingreso_diario_usd:  100,         // $3k / 30 días
  roas_minimo:         2.0,         // debajo de esto pausar
  roas_escalar:        2.8,         // encima de esto escalar presupuesto
  frecuencia_limite:   2.5,         // encima de esto considerar nuevo creativo
  dias_test_minimo:    4,           // mínimo días para evaluar un copy
  presupuesto_test:    12,          // USD/día para testear un producto nuevo
}

// Cuántos pedidos entregados necesitás por día para llegar a $100 USD neto
// Depende del margen por producto
export function pedidosDiarios(margenPYG: number): number {
  const margenUSD = margenPYG / PY.fx_usd
  // ganancia_neta = pedidos_entregados × margenUSD − gasto_ads
  // Asumiendo ROAS 2.5x con tasa entrega 75%:
  // gasto_ads = (pedidos_entregados / tasa_entrega) × cpv_usd
  // cpv_usd ≈ margenUSD / 1.5  (para ROAS neto ~1.5x sobre costo)
  const gastoPerPedido = margenUSD / 1.5 / PY.tasa_entrega
  const gananciaNeta = margenUSD - gastoPerPedido
  return Math.ceil(METAS.ingreso_diario_usd / Math.max(gananciaNeta, 0.01))
}

// Precio de venta ideal dada una relación margen/costo
export function calcularMargen(precioVenta: number, costoDropi: number, flete = 0) {
  const margenPYG   = precioVenta - costoDropi - flete
  const margenPct   = margenPYG / precioVenta * 100
  const margenUSD   = margenPYG / PY.fx_usd
  const esViable    = margenPct >= 40 && margenUSD >= 6
  return { margenPYG, margenPct, margenUSD, esViable }
}

// CPV real = CPA ÷ tasa_entrega
export function cpvReal(cpaUSD: number, tasa = PY.tasa_entrega): number {
  return cpaUSD / tasa
}

// Proyección mensual dado el promedio de ganancia diaria
export function proyeccionMensual(gananciaDiariaUSD: number): number {
  return gananciaDiariaUSD * 30
}
