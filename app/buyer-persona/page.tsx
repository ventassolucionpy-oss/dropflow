'use client'
export const dynamic = 'force-dynamic'
import { useState } from 'react'
import Navbar from '@/components/Navbar'
import { callClaudeJSON } from '@/lib/claude-client'

type BuyerPersona = {
  nombre_ficticio: string
  edad: string
  ocupacion: string
  ingreso_mensual: string
  ciudad: string
  descripcion: string
  problema_principal: string
  como_busca_solucion: string
  objeciones: string[]
  motivadores: string[]
  palabras_que_usa: string[]
  palabras_que_evitar: string[]
  horario_activo: string
  redes_que_usa: string[]
  angulos_que_convierten: { angulo: string; por_que: string; ejemplo_hook: string }[]
  estructura_copy_ideal: string
  nivel_conciencia: string
  cta_que_funciona: string
}

const TABS = [
  { id: 'perfil',    label: 'Perfil' },
  { id: 'psico',     label: 'Psicología' },
  { id: 'angulos',   label: 'Ángulos' },
  { id: 'lenguaje',  label: 'Lenguaje' },
] as const
type Tab = typeof TABS[number]['id']

export default function BuyerPersonaPage() {
  const [producto, setProducto]     = useState('')
  const [categoria, setCategoria]   = useState('')
  const [precio, setPrecio]         = useState('')
  const [loading, setLoading]       = useState(false)
  const [persona, setPersona]       = useState<BuyerPersona | null>(null)
  const [tab, setTab]               = useState<Tab>('perfil')
  const [error, setError]           = useState('')

  const generar = async () => {
    if (!producto) return
    setLoading(true); setError(''); setPersona(null)

    const prompt = `Sos un experto en psicología del consumidor para dropshipping COD en Paraguay.
Creás buyer personas ultra-específicas para ayudar a generar copies que conviertan.

PRODUCTO: ${producto}
CATEGORÍA: ${categoria || 'General'}
PRECIO APROXIMADO: ${precio ? `Gs. ${precio}` : 'a definir'}
MERCADO: Paraguay — clase media, compra contra entrega, desconfía de pagar online, usa Facebook e Instagram.

Creá el buyer persona más probable para este producto en Paraguay.
Respondé SOLO con JSON válido:
{
  "nombre_ficticio": "nombre paraguayo típico",
  "edad": "rango de edad ej: 28-42 años",
  "ocupacion": "ocupación típica",
  "ingreso_mensual": "rango en Gs.",
  "ciudad": "ciudad más probable",
  "descripcion": "2-3 oraciones describiendo quién es esta persona en su vida diaria",
  "problema_principal": "el dolor exacto que tiene y que este producto resuelve",
  "como_busca_solucion": "cómo intenta resolver el problema antes de ver tu anuncio",
  "objeciones": ["objeción 1 específica", "objeción 2", "objeción 3"],
  "motivadores": ["qué la mueve a comprar 1", "motivador 2", "motivador 3"],
  "palabras_que_usa": ["palabra 1 que usa en su lenguaje diario", "palabra 2", "palabra 3", "palabra 4", "palabra 5"],
  "palabras_que_evitar": ["término técnico o formal que no usa", "palabra 2", "palabra 3"],
  "horario_activo": "cuándo está activa en redes y más receptiva a comprar",
  "redes_que_usa": ["Facebook", "Instagram", "WhatsApp"],
  "angulos_que_convierten": [
    { "angulo": "nombre del ángulo", "por_que": "por qué funciona para esta persona", "ejemplo_hook": "ejemplo concreto de hook para este ángulo" },
    { "angulo": "segundo ángulo", "por_que": "razón", "ejemplo_hook": "hook ejemplo" },
    { "angulo": "tercer ángulo", "por_que": "razón", "ejemplo_hook": "hook ejemplo" }
  ],
  "estructura_copy_ideal": "descripción de la estructura ideal del copy para esta persona",
  "nivel_conciencia": "inconsciente del problema | consciente del problema | consciente de la solución | consciente del producto | listo para comprar — con explicación",
  "cta_que_funciona": "el CTA exacto más efectivo para esta persona con COD Paraguay"
}`

    try {
      const result = await callClaudeJSON<BuyerPersona>([{ role: 'user', content: prompt }], 3000)
      setPersona(result)
      setTab('perfil')
    } catch {
      setError('Error generando. Intentá de nuevo.')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen pb-20 sm:pb-0">
      <Navbar />
      <main className="max-w-lg mx-auto px-4 py-6">

        <div className="mb-6 animate-fadein">
          <p className="text-muted mono text-[10px] mb-1">HERRAMIENTA</p>
          <h1 className="text-xl font-bold text-white">Buyer Persona</h1>
          <p className="text-soft text-sm mt-1">Perfil psicológico del comprador ideal para Paraguay COD</p>
        </div>

        <div className="card p-4 mb-4 space-y-3 animate-slidein">
          <div>
            <label className="text-soft text-xs block mb-1.5">Producto *</label>
            <input value={producto} onChange={e => setProducto(e.target.value)}
              placeholder="Ej: Masajeador eléctrico de cuello y hombros"
              className="input w-full px-3 py-2.5 text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-soft text-xs block mb-1.5">Categoría</label>
              <input value={categoria} onChange={e => setCategoria(e.target.value)}
                placeholder="Salud, Hogar, Belleza..."
                className="input w-full px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="text-soft text-xs block mb-1.5">Precio Gs.</label>
              <input value={precio} onChange={e => setPrecio(e.target.value)}
                placeholder="150.000" className="input w-full px-3 py-2 text-sm mono" />
            </div>
          </div>
        </div>

        {error && <p className="text-red-400 text-xs mb-3 p-2 bg-red-500/10 rounded-lg">{error}</p>}

        <button onClick={generar} disabled={loading || !producto}
          className="btn-lime w-full py-3 text-sm mb-6">
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <span className="w-3 h-3 border border-ink border-t-transparent rounded-full animate-spin" />
              Creando buyer persona...
            </span>
          ) : 'Generar buyer persona →'}
        </button>

        {persona && (
          <div className="animate-slidein">
            {/* Header */}
            <div className="card-hi p-4 mb-3">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-lime font-bold text-base">{persona.nombre_ficticio}</p>
                  <p className="text-soft text-sm">{persona.edad} · {persona.ocupacion}</p>
                  <p className="text-muted text-xs">{persona.ciudad} · {persona.ingreso_mensual}</p>
                </div>
                <div className="text-right">
                  <p className="text-muted text-[10px] mono">NIVEL DE CONCIENCIA</p>
                  <p className="text-amber-400 text-xs mt-0.5 max-w-[140px] text-right leading-tight">{persona.nivel_conciencia?.split('—')[0]?.trim()}</p>
                </div>
              </div>
              <p className="text-soft text-xs mt-3 leading-relaxed border-t border-dim pt-3">{persona.descripcion}</p>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 mb-3">
              {TABS.map(t => (
                <button key={t.id} onClick={() => setTab(t.id)}
                  className={`flex-1 py-2 text-xs rounded-lg transition-all ${tab === t.id ? 'bg-dim text-white font-semibold' : 'text-muted hover:text-soft'}`}>
                  {t.label}
                </button>
              ))}
            </div>

            {/* Tab: Perfil */}
            {tab === 'perfil' && (
              <div className="space-y-3">
                <div className="card p-4">
                  <p className="text-muted mono text-[10px] mb-2">PROBLEMA PRINCIPAL</p>
                  <p className="text-white text-sm font-semibold">{persona.problema_principal}</p>
                </div>
                <div className="card p-4">
                  <p className="text-muted mono text-[10px] mb-2">CÓMO BUSCA SOLUCIÓN</p>
                  <p className="text-soft text-sm">{persona.como_busca_solucion}</p>
                </div>
                <div className="card p-4">
                  <p className="text-muted mono text-[10px] mb-2">HORARIO ACTIVO</p>
                  <p className="text-soft text-sm">{persona.horario_activo}</p>
                </div>
                <div className="card p-4">
                  <p className="text-muted mono text-[10px] mb-2">CTA QUE FUNCIONA</p>
                  <p className="text-lime text-sm font-semibold">"{persona.cta_que_funciona}"</p>
                </div>
              </div>
            )}

            {/* Tab: Psicología */}
            {tab === 'psico' && (
              <div className="space-y-3">
                <div className="card p-4">
                  <p className="text-muted mono text-[10px] mb-2">OBJECIONES A VENCER</p>
                  {persona.objeciones?.map((o, i) => (
                    <div key={i} className="flex items-start gap-2 mb-1.5">
                      <span className="text-red-400 text-xs flex-shrink-0 mt-0.5">✗</span>
                      <span className="text-soft text-xs">{o}</span>
                    </div>
                  ))}
                </div>
                <div className="card p-4">
                  <p className="text-muted mono text-[10px] mb-2">QUÉ LA MOTIVA A COMPRAR</p>
                  {persona.motivadores?.map((m, i) => (
                    <div key={i} className="flex items-start gap-2 mb-1.5">
                      <span className="text-neon text-xs flex-shrink-0 mt-0.5">✓</span>
                      <span className="text-soft text-xs">{m}</span>
                    </div>
                  ))}
                </div>
                <div className="card p-4">
                  <p className="text-muted mono text-[10px] mb-2">ESTRUCTURA DE COPY IDEAL</p>
                  <p className="text-soft text-xs leading-relaxed">{persona.estructura_copy_ideal}</p>
                </div>
              </div>
            )}

            {/* Tab: Ángulos */}
            {tab === 'angulos' && (
              <div className="space-y-2">
                {persona.angulos_que_convierten?.map((a, i) => (
                  <div key={i} className="card p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="tag-lime px-2 py-0.5 text-[10px] mono font-bold">{i + 1}</span>
                      <span className="text-white text-sm font-semibold">{a.angulo}</span>
                    </div>
                    <p className="text-soft text-xs mb-2">{a.por_que}</p>
                    <div className="bg-black/30 p-2.5 rounded-lg border-l-2 border-lime/40">
                      <p className="text-muted text-[10px] mono mb-1">EJEMPLO DE HOOK</p>
                      <p className="text-lime text-xs">"{a.ejemplo_hook}"</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Tab: Lenguaje */}
            {tab === 'lenguaje' && (
              <div className="space-y-3">
                <div className="card p-4">
                  <p className="text-muted mono text-[10px] mb-2">PALABRAS QUE USA</p>
                  <div className="flex flex-wrap gap-1.5">
                    {persona.palabras_que_usa?.map((p, i) => (
                      <span key={i} className="tag-neon px-2 py-1 text-xs">"{p}"</span>
                    ))}
                  </div>
                </div>
                <div className="card p-4">
                  <p className="text-muted mono text-[10px] mb-2">PALABRAS A EVITAR</p>
                  <div className="flex flex-wrap gap-1.5">
                    {persona.palabras_que_evitar?.map((p, i) => (
                      <span key={i} className="tag-red px-2 py-1 text-xs">"{p}"</span>
                    ))}
                  </div>
                </div>
                <div className="card p-4">
                  <p className="text-muted mono text-[10px] mb-2">REDES SOCIALES QUE USA</p>
                  <div className="flex gap-2">
                    {persona.redes_que_usa?.map((r, i) => (
                      <span key={i} className="tag-dim px-2 py-1 text-xs">{r}</span>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
