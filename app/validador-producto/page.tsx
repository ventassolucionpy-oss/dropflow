'use client'
export const dynamic = 'force-dynamic'
import { useState, useMemo } from 'react'
import Navbar from '@/components/Navbar'
import Link from 'next/link'

type CheckItem = {
  id: string
  categoria: string
  pregunta: string
  descripcion: string
  peso: 1 | 2 | 3
  critico: boolean
  respuesta: boolean | null
}

const ITEMS: Omit<CheckItem, 'respuesta'>[] = [
  // Logística
  { id: 'sobrevive', categoria: 'Logística', peso: 3, critico: true,
    pregunta: '¿El producto sobrevive el viaje sin daños?',
    descripcion: 'Empaque robusto, no frágil, no líquidos. Dropi no garantiza embalaje cuidadoso.' },
  { id: 'peso_ok', categoria: 'Logística', peso: 2, critico: false,
    pregunta: '¿Pesa menos de 5kg?',
    descripcion: 'Productos pesados aumentan el flete y las devoluciones.' },
  { id: 'sin_restriccion', categoria: 'Logística', peso: 3, critico: true,
    pregunta: '¿No tiene restricciones de aduana en Paraguay?',
    descripcion: 'Medicamentos, baterías grandes, ciertos alimentos pueden frenarse.' },
  { id: 'talla_unica', categoria: 'Logística', peso: 2, critico: false,
    pregunta: '¿Talla única o pocas opciones?',
    descripcion: 'Las devoluciones por talla incorrecta destruyen la tasa de entrega.' },

  // Venta
  { id: 'funciona_foto', categoria: 'Venta', peso: 2, critico: false,
    pregunta: '¿Se puede vender solo con fotos?',
    descripcion: 'Si necesita demo en video, el costo de producción sube y la velocidad baja.' },
  { id: 'beneficio_obvio', categoria: 'Venta', peso: 3, critico: true,
    pregunta: '¿El beneficio es obvio con solo ver el producto?',
    descripcion: 'Masajeador de cuello = alivio de dolor. Obvio. Suplemento genérico = difícil.' },
  { id: 'foto_celular', categoria: 'Venta', peso: 2, critico: false,
    pregunta: '¿La foto con celular se ve bien?',
    descripcion: 'Los mejores productos para dropshipping lucen bien con luz natural.' },

  // Mercado Paraguay
  { id: 'problema_real', categoria: 'Mercado PY', peso: 3, critico: true,
    pregunta: '¿Resuelve un problema real y frecuente en Paraguay?',
    descripcion: 'Dolor físico, ahorro de tiempo, belleza, salud. Problemas que quieren resolver HOY.' },
  { id: 'precio_viable', categoria: 'Mercado PY', peso: 3, critico: true,
    pregunta: '¿El precio en Gs. 90.000–250.000 genera margen ≥40%?',
    descripcion: 'Ese es el sweetspot de Paraguay. Debajo de Gs. 90.000 no cubre los ads.' },
  { id: 'sin_saturacion', categoria: 'Mercado PY', peso: 2, critico: false,
    pregunta: '¿No está saturado en Paraguay todavía?',
    descripcion: 'Buscá en grupos de Facebook si la mitad de Dropi ya lo vende.' },
  { id: 'sin_estacion', categoria: 'Mercado PY', peso: 1, critico: false,
    pregunta: '¿No depende de estacionalidad crítica?',
    descripcion: 'Productos sin estación son más estables para una operación nueva.' },

  // Psicología de compra
  { id: 'impulsivo', categoria: 'Psicología', peso: 3, critico: true,
    pregunta: '¿Se puede comprar de forma impulsiva sin investigar?',
    descripcion: 'COD funciona mejor con compra emocional/impulsiva. No para laptops o muebles.' },
  { id: 'urgencia_posible', categoria: 'Psicología', peso: 2, critico: false,
    pregunta: '¿Se puede crear urgencia creíble (stock, oferta)?',
    descripcion: 'Sin urgencia, el cliente "lo piensa" y no vuelve.' },
  { id: 'regalo', categoria: 'Psicología', peso: 1, critico: false,
    pregunta: '¿Funciona como regalo? (amplía audiencia)',
    descripcion: 'Más razones de compra = CPA más bajo.' },
]

const CATEGORIAS = ['Logística', 'Venta', 'Mercado PY', 'Psicología']
const CAT_COLORS: Record<string, string> = {
  'Logística':  'text-blue-400 bg-blue-500/10',
  'Venta':      'text-violet-400 bg-violet-500/10',
  'Mercado PY': 'text-lime bg-lime/10',
  'Psicología': 'text-amber-400 bg-amber-500/10',
}

export default function ValidadorProductoPage() {
  const [checklist, setChecklist] = useState<CheckItem[]>(
    ITEMS.map(i => ({ ...i, respuesta: null }))
  )
  const [producto, setProducto] = useState('')

  const toggle = (id: string, val: boolean) =>
    setChecklist(p => p.map(i => i.id === id ? { ...i, respuesta: val } : i))

  const resultado = useMemo(() => {
    const respondidos = checklist.filter(i => i.respuesta !== null)
    if (respondidos.length < 6) return null

    const criticos     = checklist.filter(i => i.critico)
    const criticosFail = criticos.filter(i => i.respuesta === false)
    const puntaje      = respondidos.reduce((s, i) => s + (i.respuesta ? i.peso : 0), 0)
    const puntajeMax   = respondidos.reduce((s, i) => s + i.peso, 0)
    const pct          = puntajeMax > 0 ? (puntaje / puntajeMax) * 100 : 0

    let veredicto: 'lanzar' | 'revisar' | 'descartar'
    if (criticosFail.length >= 2 || pct < 40)       veredicto = 'descartar'
    else if (criticosFail.length === 1 || pct < 65)  veredicto = 'revisar'
    else                                              veredicto = 'lanzar'

    const problemas = checklist.filter(i => i.respuesta === false).map(i => i.pregunta)

    return { pct, veredicto, problemas, criticosFail: criticosFail.map(i => i.pregunta) }
  }, [checklist])

  const respondidos = checklist.filter(i => i.respuesta !== null).length
  const total = checklist.length

  const VEREDICTO_CONFIG = {
    lanzar:   { color: 'border-neon/30 bg-neon/5',    icon: '✓', label: 'Producto viable — lanzar', textColor: 'text-neon' },
    revisar:  { color: 'border-amber-500/30 bg-amber-500/5', icon: '⚠', label: 'Revisar antes de lanzar', textColor: 'text-amber-400' },
    descartar:{ color: 'border-red-500/30 bg-red-500/5',    icon: '✗', label: 'No lanzar — buscar otro', textColor: 'text-red-400' },
  }

  return (
    <div className="min-h-screen pb-20 sm:pb-0">
      <Navbar />
      <main className="max-w-lg mx-auto px-4 py-6">

        <div className="mb-6 animate-fadein">
          <p className="text-muted mono text-[10px] mb-1">HERRAMIENTA</p>
          <h1 className="text-xl font-bold text-white">Validador de producto</h1>
          <p className="text-soft text-sm mt-1">
            14 preguntas para saber si vale la pena gastar en ads en Paraguay COD
          </p>
        </div>

        <div className="mb-4">
          <input value={producto} onChange={e => setProducto(e.target.value)}
            placeholder="Nombre del producto a evaluar"
            className="input w-full px-3 py-2.5 text-sm" />
        </div>

        {/* Progreso */}
        <div className="flex items-center justify-between mb-2">
          <p className="text-muted text-xs">{respondidos} / {total} preguntas</p>
          <p className="text-muted text-xs">{Math.round(respondidos / total * 100)}%</p>
        </div>
        <div className="progress-bar mb-5">
          <div className="progress-fill" style={{ width: `${respondidos / total * 100}%` }} />
        </div>

        {/* Checklist por categoría */}
        {CATEGORIAS.map(cat => (
          <div key={cat} className="mb-5 animate-fadein">
            <div className="flex items-center gap-2 mb-3">
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded mono ${CAT_COLORS[cat]}`}>{cat.toUpperCase()}</span>
            </div>
            <div className="space-y-2">
              {checklist.filter(i => i.categoria === cat).map(item => (
                <div key={item.id}
                  className={`card p-3 border transition-all ${
                    item.respuesta === true  ? 'border-neon/25 bg-neon/3' :
                    item.respuesta === false ? 'border-red-500/25 bg-red-500/3' : 'border-dim'
                  }`}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-1.5 mb-0.5">
                        {item.critico && <span className="text-[9px] text-red-400 mono font-bold">CRÍTICO</span>}
                        {'●'.repeat(item.peso).padEnd(3, '○').split('').map((c, i) => (
                          <span key={i} className={c === '●' ? 'text-lime text-[8px]' : 'text-dim text-[8px]'}>●</span>
                        ))}
                      </div>
                      <p className="text-white text-xs font-medium leading-snug">{item.pregunta}</p>
                      <p className="text-muted text-[10px] mt-0.5 leading-relaxed">{item.descripcion}</p>
                    </div>
                    <div className="flex gap-1.5 flex-shrink-0">
                      <button onClick={() => toggle(item.id, true)}
                        className={`w-8 h-8 rounded-lg text-xs font-bold transition-all ${
                          item.respuesta === true ? 'bg-neon text-ink' : 'bg-white/5 text-muted hover:bg-white/10'
                        }`}>Sí</button>
                      <button onClick={() => toggle(item.id, false)}
                        className={`w-8 h-8 rounded-lg text-xs font-bold transition-all ${
                          item.respuesta === false ? 'bg-red-500 text-white' : 'bg-white/5 text-muted hover:bg-white/10'
                        }`}>No</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* Resultado */}
        {resultado && (
          <div className={`card p-5 border animate-slidein ${VEREDICTO_CONFIG[resultado.veredicto].color}`}>
            <div className="flex items-center gap-2 mb-3">
              <span className={`text-2xl ${VEREDICTO_CONFIG[resultado.veredicto].textColor}`}>
                {VEREDICTO_CONFIG[resultado.veredicto].icon}
              </span>
              <p className={`font-bold text-base ${VEREDICTO_CONFIG[resultado.veredicto].textColor}`}>
                {VEREDICTO_CONFIG[resultado.veredicto].label}
              </p>
            </div>

            {/* Score */}
            <div className="flex items-center gap-3 mb-4">
              <div className="progress-bar flex-1">
                <div className="progress-fill" style={{ width: `${resultado.pct}%` }} />
              </div>
              <span className={`mono font-bold text-sm ${VEREDICTO_CONFIG[resultado.veredicto].textColor}`}>
                {resultado.pct.toFixed(0)}%
              </span>
            </div>

            {resultado.criticosFail.length > 0 && (
              <div className="mb-3">
                <p className="text-red-400 text-xs font-semibold mb-1">Criterios críticos fallados:</p>
                {resultado.criticosFail.map((p, i) => (
                  <p key={i} className="text-red-400/80 text-xs mb-0.5">✗ {p}</p>
                ))}
              </div>
            )}

            {resultado.problemas.length > 0 && resultado.problemas.length <= 4 && (
              <div className="mb-3">
                <p className="text-soft text-xs font-semibold mb-1">Puntos a mejorar:</p>
                {resultado.problemas.slice(0, 4).map((p, i) => (
                  <p key={i} className="text-soft text-xs mb-0.5">→ {p}</p>
                ))}
              </div>
            )}

            {resultado.veredicto === 'lanzar' && (
              <Link
                href={`/validar${producto ? `?producto=${encodeURIComponent(producto)}` : ''}`}
                className="btn-lime block text-center py-2.5 text-sm mt-3">
                Calcular margen y precios →
              </Link>
            )}
          </div>
        )}

        {respondidos < 6 && (
          <p className="text-muted text-xs text-center mt-4">
            Respondé al menos 6 preguntas para ver el resultado
          </p>
        )}

      </main>
    </div>
  )
}
