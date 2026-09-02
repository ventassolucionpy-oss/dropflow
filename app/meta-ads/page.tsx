'use client'
export const dynamic = 'force-dynamic'
import { useState, useEffect } from 'react'
import Navbar from '@/components/Navbar'
import { createClient } from '@/lib/supabase'

// ─── Types ────────────────────────────────────────────────────────────────────

type Modo = 'estructura' | 'creativos' | 'variantes'

type Producto = { id: string; nombre: string; precio_venta: number; margen_bruto: number; categoria: string }

type EstructuraCampana = {
  diagnostico: string
  tipo_campana: string
  objetivo_meta: string
  presupuesto: { tipo: string; diario: number; distribucion: string; cuando_escalar: string }
  ad_sets: {
    nombre: string; tipo: string
    audiencia: { ubicaciones: string[]; edad: string; genero: string; intereses: string[]; exclusiones: string[]; tamaño_estimado: string }
    presupuesto_pct: string; cuando_activar: string; nota_estrategica: string
  }[]
  configuracion_tecnica: { pixel: string; evento_optimizacion: string; ventana_atribucion: string; placement: string; advantage_plus: string }
  fase_aprendizaje: { duracion: string; que_no_hacer: string[]; señales_buenas: string[]; señales_malas: string[] }
  reglas_escala: { roas_escalar: string; roas_pausar: string; como_escalar: string; frecuencia_maxima: string }
  errores_criticos: string[]
}

type CreativosCompletos = {
  estrategia_creativa: string
  creativos: {
    id: string; angulo: string; formato: string; prioridad: number; por_que_primero: string
    copy: { texto_principal: string; titular: string; descripcion: string; cta_boton: string; copy_completo: string }
    creativo_visual: { tipo: string; descripcion: string; texto_en_imagen: string; colores_sugeridos: string; formato_tamaño: string }
    hook_visual_3seg: string; ad_set_recomendado: string
  }[]
  carrusel_especifico: { cuando_usar: string; estructura: { tarjeta: number; tipo: string; contenido: string }[]; copy_carrusel: string }
  orden_testing: string
  metricas_a_vigilar: { primeras_48h: string[]; dia_4_en_adelante: string[] }
}

type CopyVariantes = {
  variantes: { id: number; nombre: string; texto_principal: string; titular: string; que_testea: string; nivel_urgencia: string; tono: string }[]
  hipotesis_general: string
  ganador_probable: string
}

// ─── Constantes ───────────────────────────────────────────────────────────────

const ANGULOS_OPCIONES = [
  { id: 'dolor',     label: 'Dolor / Problema',   emoji: '😣' },
  { id: 'precio',    label: 'Precio / Oferta',     emoji: '💰' },
  { id: 'resultado', label: 'Resultado / Antes-Después', emoji: '✨' },
  { id: 'social',    label: 'Prueba social',        emoji: '👥' },
  { id: 'urgencia',  label: 'Urgencia / Escasez',  emoji: '⏳' },
  { id: 'curiosidad',label: 'Curiosidad',           emoji: '🤔' },
  { id: 'autoridad', label: 'Autoridad / Experto',  emoji: '🏆' },
  { id: 'miedo',     label: 'Miedo a perder',       emoji: '😰' },
]

const FORMATOS = [
  { id: 'imagen_unica', label: 'Imagen única',     desc: 'Más barato de producir, mejor para testear', icon: '▣' },
  { id: 'video_corto',  label: 'Video 15-30s',      desc: 'El que más escala cuando funciona',          icon: '▷' },
  { id: 'carrusel',     label: 'Carrusel',           desc: 'Múltiples beneficios o antes/después',       icon: '⇢' },
  { id: 'stories',      label: 'Stories/Reels',      desc: '9:16 vertical, primeros 3s cruciales',       icon: '◻' },
]

const NIVELES = ['principiante', 'intermedio', 'avanzado']

// ─── Componentes pequeños ─────────────────────────────────────────────────────

function Pill({ label, color = 'dim' }: { label: string; color?: string }) {
  const styles: Record<string, string> = {
    dim:    'bg-white/8 text-soft',
    lime:   'bg-lime/15 text-lime',
    neon:   'bg-neon/10 text-neon',
    amber:  'bg-amber-500/15 text-amber-300',
    red:    'bg-red-500/15 text-red-400',
    blue:   'bg-blue-500/15 text-blue-300',
    violet: 'bg-violet-500/15 text-violet-300',
  }
  return (
    <span className={`inline-block text-[10px] font-medium px-2 py-0.5 rounded-full mono ${styles[color] || styles.dim}`}>
      {label}
    </span>
  )
}

function CopyBlock({ label, text, copiado, onCopy }: { label: string; text: string; copiado: boolean; onCopy: () => void }) {
  return (
    <div className="mb-3">
      <div className="flex items-center justify-between mb-1">
        <Pill label={label} color="dim" />
        <button onClick={onCopy}
          className={`text-[10px] transition-all ${copiado ? 'text-neon' : 'text-muted hover:text-soft'}`}>
          {copiado ? '✓ Copiado' : 'copiar'}
        </button>
      </div>
      <p className="text-white text-sm leading-relaxed bg-black/25 border border-white/5 p-3 rounded-xl">
        {text}
      </p>
    </div>
  )
}

function Spinner() {
  return (
    <div className="flex items-center justify-center gap-2 py-12">
      <div className="w-4 h-4 border-2 border-lime/30 border-t-lime rounded-full animate-spin" />
      <span className="text-soft text-sm">Pensando como media buyer senior...</span>
    </div>
  )
}

// ─── Página principal ─────────────────────────────────────────────────────────

export default function MetaAdsPage() {
  const supabase = createClient()

  const [modo, setModo]           = useState<Modo>('estructura')
  const [productos, setProductos] = useState<Producto[]>([])
  const [loading, setLoading]     = useState(false)
  const [error, setError]         = useState('')
  const [copiados, setCopiados]   = useState<Record<string, boolean>>({})

  // Estructura
  const [prodId, setProdId]           = useState('')
  const [prodNombre, setProdNombre]   = useState('')
  const [prodPrecio, setProdPrecio]   = useState('')
  const [prodMargen, setProdMargen]   = useState('')
  const [prodCat, setProdCat]         = useState('')
  const [presupuesto, setPresupuesto] = useState('15')
  const [objetivo, setObjetivo]       = useState('')
  const [nivel, setNivel]             = useState('principiante')
  const [estructura, setEstructura]   = useState<EstructuraCampana | null>(null)

  // Creativos
  const [angulos, setAngulos]     = useState<string[]>([])
  const [formato, setFormato]     = useState('imagen_unica')
  const [creativos, setCreativos] = useState<CreativosCompletos | null>(null)
  const [tabCreativo, setTabCreativo] = useState(0)

  // Variantes
  const [anguloVariante, setAnguloVariante] = useState('')
  const [formatoVariante, setFormatoVariante] = useState('imagen_unica')
  const [variantes, setVariantes] = useState<CopyVariantes | null>(null)
  const [tabVariante, setTabVariante] = useState(0)

  useEffect(() => {
    supabase.from('productos').select('*').then(({ data }) => setProductos(data || []))
  }, [supabase])

  const seleccionarProducto = (p: Producto) => {
    setProdId(p.id); setProdNombre(p.nombre)
    setProdPrecio(String(p.precio_venta))
    setProdMargen(String(Math.round((p.margen_bruto / p.precio_venta) * 100)))
    setProdCat(p.categoria || '')
  }

  const copiar = (key: string, text: string) => {
    navigator.clipboard.writeText(text)
    setCopiados(p => ({ ...p, [key]: true }))
    setTimeout(() => setCopiados(p => ({ ...p, [key]: false })), 2000)
  }

  const toggleAngulo = (a: string) =>
    setAngulos(p => p.includes(a) ? p.filter(x => x !== a) : [...p, a].slice(0, 4))

  const call = async (tipo: string, datos: Record<string, unknown>) => {
    setLoading(true); setError('')
    try {
      const res = await fetch('/api/meta-ads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tipo, datos }),
      })
      const json = await res.json()
      if (json.error) throw new Error(json.error)
      return json.data
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error. Intentá de nuevo.')
      return null
    } finally { setLoading(false) }
  }

  const generarEstructura = async () => {
    if (!prodNombre) { setError('Ingresá el nombre del producto'); return }
    const data = await call('estructura_campana', {
      producto: prodNombre, precio: prodPrecio, margen: prodMargen,
      presupuesto, objetivo, nivel,
    })
    if (data) setEstructura(data)
  }

  const generarCreativos = async () => {
    if (!prodNombre) { setError('Ingresá el nombre del producto'); return }
    if (angulos.length === 0) { setError('Seleccioná al menos 1 ángulo'); return }
    const data = await call('creativos_completos', {
      producto: prodNombre, precio: prodPrecio, categoria: prodCat,
      margen: prodMargen, angulos, formato,
    })
    if (data) { setCreativos(data); setTabCreativo(0) }
  }

  const generarVariantes = async () => {
    if (!prodNombre || !anguloVariante) { setError('Completá producto y ángulo'); return }
    const data = await call('copy_variantes', {
      producto: prodNombre, precio: prodPrecio,
      angulo: anguloVariante, formato: formatoVariante,
    })
    if (data) { setVariantes(data); setTabVariante(0) }
  }

  // ─── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen pb-24 sm:pb-8">
      <Navbar />
      <main className="max-w-lg mx-auto px-4 py-6">

        {/* Header */}
        <div className="mb-6 animate-fadein">
          <div className="flex items-center gap-2 mb-1">
            <span className="w-1.5 h-1.5 rounded-full bg-lime animate-pulse" />
            <p className="text-muted mono text-[10px] uppercase tracking-wider">Meta Ads Pro</p>
          </div>
          <h1 className="text-2xl font-bold text-white leading-tight">
            Constructor de campañas
          </h1>
          <p className="text-soft text-sm mt-1">
            10 años de experiencia destilados. Estructura, creativos y copies que venden.
          </p>
        </div>

        {/* Selector de modo */}
        <div className="grid grid-cols-3 gap-1.5 mb-6 p-1 card rounded-xl animate-slidein">
          {([
            { id: 'estructura', icon: '◈', label: 'Campaña',    sub: 'Estructura completa' },
            { id: 'creativos',  icon: '◉', label: 'Creativos',  sub: 'Anuncios y copies' },
            { id: 'variantes',  icon: '≡', label: 'Variantes',  sub: '5 versiones del copy' },
          ] as { id: Modo; icon: string; label: string; sub: string }[]).map(m => (
            <button key={m.id} onClick={() => { setModo(m.id); setError('') }}
              className={`py-2.5 px-2 rounded-lg transition-all text-center ${
                modo === m.id ? 'bg-lime/15 border border-lime/30' : 'hover:bg-white/4'
              }`}>
              <span className={`mono text-base block mb-0.5 ${modo === m.id ? 'text-lime' : 'text-muted'}`}>{m.icon}</span>
              <p className={`text-xs font-semibold ${modo === m.id ? 'text-lime' : 'text-soft'}`}>{m.label}</p>
              <p className="text-muted text-[9px]">{m.sub}</p>
            </button>
          ))}
        </div>

        {/* Selector de producto — siempre visible */}
        <div className="mb-5 animate-slidein delay-1">
          {productos.length > 0 && (
            <div className="mb-2">
              <p className="text-soft text-xs mb-2">Tus productos</p>
              <div className="flex gap-1.5 flex-wrap">
                {productos.map(p => (
                  <button key={p.id} onClick={() => seleccionarProducto(p)}
                    className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
                      prodId === p.id ? 'border-lime/50 bg-lime/10 text-lime' : 'border-dim text-muted hover:border-muted'
                    }`}>
                    {p.nombre.length > 22 ? p.nombre.slice(0, 22) + '…' : p.nombre}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className="card p-3 space-y-2">
            <input value={prodNombre} onChange={e => setProdNombre(e.target.value)}
              placeholder="Nombre del producto *"
              className="input w-full px-3 py-2.5 text-sm" />
            <div className="grid grid-cols-3 gap-2">
              <input value={prodPrecio} onChange={e => setProdPrecio(e.target.value)}
                placeholder="Precio Gs." className="input w-full px-2 py-2 text-sm mono" />
              <input value={prodMargen} onChange={e => setProdMargen(e.target.value)}
                placeholder="Margen %" className="input w-full px-2 py-2 text-sm mono" />
              <input value={prodCat} onChange={e => setProdCat(e.target.value)}
                placeholder="Categoría" className="input w-full px-2 py-2 text-sm" />
            </div>
          </div>
        </div>

        {error && (
          <p className="text-red-400 text-xs mb-4 p-3 bg-red-500/10 rounded-xl border border-red-500/20">
            {error}
          </p>
        )}

        {/* ═══ MODO: ESTRUCTURA DE CAMPAÑA ════════════════════════════════════ */}
        {modo === 'estructura' && (
          <div className="animate-fadein">
            <div className="card p-4 mb-4 space-y-3">
              <p className="text-soft text-xs font-semibold mono">Parámetros de la campaña</p>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-muted text-[10px] block mb-1">Presupuesto diario (USD) *</label>
                  <input value={presupuesto} onChange={e => setPresupuesto(e.target.value)}
                    placeholder="15" className="input w-full px-3 py-2 text-sm mono" />
                </div>
                <div>
                  <label className="text-muted text-[10px] block mb-1">Tu nivel en Meta Ads</label>
                  <select value={nivel} onChange={e => setNivel(e.target.value)}
                    className="input w-full px-3 py-2 text-sm">
                    {NIVELES.map(n => <option key={n} value={n}>{n}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-muted text-[10px] block mb-1">Objetivo de esta campaña</label>
                <input value={objetivo} onChange={e => setObjetivo(e.target.value)}
                  placeholder="Ej: primeras ventas, validar producto, escalar"
                  className="input w-full px-3 py-2 text-sm" />
              </div>
            </div>

            <button onClick={generarEstructura} disabled={loading || !prodNombre}
              className="btn-lime w-full py-3 text-sm mb-6">
              {loading ? 'Construyendo campaña...' : 'Generar estructura completa →'}
            </button>

            {loading && <Spinner />}

            {estructura && !loading && (
              <div className="space-y-4 animate-slidein">

                {/* Diagnóstico */}
                <div className="card-hi p-4">
                  <p className="text-muted mono text-[10px] mb-2">DIAGNÓSTICO</p>
                  <p className="text-white text-sm leading-relaxed">{estructura.diagnostico}</p>
                  <div className="flex gap-2 mt-3 flex-wrap">
                    <Pill label={estructura.tipo_campana} color="lime" />
                    <Pill label={estructura.objetivo_meta} color="blue" />
                    <Pill label={estructura.presupuesto.tipo} color="violet" />
                  </div>
                </div>

                {/* Presupuesto */}
                <div className="card p-4">
                  <p className="text-muted mono text-[10px] mb-3">PRESUPUESTO Y ESCALA</p>
                  <div className="space-y-2 text-sm">
                    <p className="text-soft"><span className="text-white font-semibold">Tipo:</span> {estructura.presupuesto.tipo}</p>
                    <p className="text-soft"><span className="text-white font-semibold">Distribución:</span> {estructura.presupuesto.distribucion}</p>
                    <div className="bg-neon/5 border border-neon/20 p-3 rounded-lg mt-2">
                      <p className="text-muted text-[10px] mono mb-1">CUÁNDO ESCALAR</p>
                      <p className="text-neon text-xs">{estructura.presupuesto.cuando_escalar}</p>
                    </div>
                  </div>
                </div>

                {/* Ad Sets */}
                <div className="card p-4">
                  <p className="text-muted mono text-[10px] mb-3">AD SETS — {estructura.ad_sets?.length} configurados</p>
                  <div className="space-y-3">
                    {estructura.ad_sets?.map((as, i) => (
                      <div key={i} className="bg-black/20 p-3 rounded-xl border border-white/5">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <p className="text-white text-xs font-semibold">{as.nombre}</p>
                            <div className="flex gap-1.5 mt-1 flex-wrap">
                              <Pill label={as.tipo} color={as.tipo.includes('Retargeting') ? 'amber' : as.tipo.includes('Broad') ? 'neon' : 'blue'} />
                              <Pill label={as.presupuesto_pct} color="dim" />
                            </div>
                          </div>
                          <Pill label={as.cuando_activar} color="violet" />
                        </div>
                        <div className="space-y-1 mb-2">
                          <p className="text-soft text-xs"><span className="text-muted">Edad:</span> {as.audiencia.edad} · <span className="text-muted">Género:</span> {as.audiencia.genero}</p>
                          <p className="text-soft text-xs"><span className="text-muted">Tamaño:</span> {as.audiencia.tamaño_estimado}</p>
                          {as.audiencia.intereses?.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-1">
                              {as.audiencia.intereses.map((int, j) => (
                                <Pill key={j} label={int} color="dim" />
                              ))}
                            </div>
                          )}
                          {as.audiencia.exclusiones?.length > 0 && (
                            <p className="text-muted text-[10px]">
                              Excluir: {as.audiencia.exclusiones.join(', ')}
                            </p>
                          )}
                        </div>
                        <p className="text-soft text-[11px] border-t border-white/5 pt-2 mt-2 italic">
                          → {as.nota_estrategica}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Config técnica */}
                <div className="card p-4">
                  <p className="text-muted mono text-[10px] mb-3">CONFIGURACIÓN TÉCNICA</p>
                  <div className="space-y-2 text-xs">
                    {[
                      { l: 'Evento de optimización', v: estructura.configuracion_tecnica.evento_optimizacion },
                      { l: 'Ventana de atribución',  v: estructura.configuracion_tecnica.ventana_atribucion },
                      { l: 'Placement',               v: estructura.configuracion_tecnica.placement },
                      { l: 'Advantage+ audience',     v: estructura.configuracion_tecnica.advantage_plus },
                    ].map(row => (
                      <div key={row.l} className="flex items-start gap-2 py-1.5 border-b border-white/5 last:border-0">
                        <span className="text-muted flex-shrink-0 w-32">{row.l}</span>
                        <span className="text-soft leading-relaxed">{row.v}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 p-3 bg-blue-500/5 border border-blue-500/20 rounded-lg">
                    <p className="text-muted text-[10px] mono mb-1">PÍXEL</p>
                    <p className="text-soft text-xs">{estructura.configuracion_tecnica.pixel}</p>
                  </div>
                </div>

                {/* Fase de aprendizaje */}
                <div className="card p-4">
                  <p className="text-muted mono text-[10px] mb-3">FASE DE APRENDIZAJE — {estructura.fase_aprendizaje.duracion}</p>
                  <div className="space-y-3">
                    <div>
                      <p className="text-red-400 text-[10px] font-bold mb-1.5">🚫 NO HACER</p>
                      {estructura.fase_aprendizaje.que_no_hacer?.map((x, i) => (
                        <p key={i} className="text-soft text-xs mb-1">→ {x}</p>
                      ))}
                    </div>
                    <div>
                      <p className="text-neon text-[10px] font-bold mb-1.5">✓ SEÑALES BUENAS</p>
                      {estructura.fase_aprendizaje.señales_buenas?.map((x, i) => (
                        <p key={i} className="text-soft text-xs mb-1">→ {x}</p>
                      ))}
                    </div>
                    <div>
                      <p className="text-amber-400 text-[10px] font-bold mb-1.5">⚠ SEÑALES MALAS</p>
                      {estructura.fase_aprendizaje.señales_malas?.map((x, i) => (
                        <p key={i} className="text-soft text-xs mb-1">→ {x}</p>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Reglas de escala */}
                <div className="card p-4">
                  <p className="text-muted mono text-[10px] mb-3">REGLAS DE ESCALADO</p>
                  <div className="grid grid-cols-3 gap-2 mb-3">
                    <div className="bg-neon/5 border border-neon/20 p-2.5 rounded-lg text-center">
                      <p className="text-muted text-[9px] mono">ESCALAR</p>
                      <p className="text-neon font-bold text-lg mono">{estructura.reglas_escala.roas_escalar}x</p>
                    </div>
                    <div className="bg-amber-500/5 border border-amber-500/20 p-2.5 rounded-lg text-center">
                      <p className="text-muted text-[9px] mono">PAUSAR</p>
                      <p className="text-amber-400 font-bold text-lg mono">{estructura.reglas_escala.roas_pausar}x</p>
                    </div>
                    <div className="bg-red-500/5 border border-red-500/20 p-2.5 rounded-lg text-center">
                      <p className="text-muted text-[9px] mono">FREQ MÁX</p>
                      <p className="text-red-400 font-bold text-lg mono">{estructura.reglas_escala.frecuencia_maxima}</p>
                    </div>
                  </div>
                  <p className="text-soft text-xs leading-relaxed">{estructura.reglas_escala.como_escalar}</p>
                </div>

                {/* Errores críticos */}
                <div className="card p-4 border border-red-500/15 bg-red-500/3">
                  <p className="text-red-400 mono text-[10px] mb-2">⚠ ERRORES CRÍTICOS A EVITAR</p>
                  {estructura.errores_criticos?.map((e, i) => (
                    <div key={i} className="flex items-start gap-2 mb-1.5">
                      <span className="text-red-400 flex-shrink-0 text-xs">✗</span>
                      <p className="text-soft text-xs">{e}</p>
                    </div>
                  ))}
                </div>

              </div>
            )}
          </div>
        )}

        {/* ═══ MODO: CREATIVOS COMPLETOS ══════════════════════════════════════ */}
        {modo === 'creativos' && (
          <div className="animate-fadein">
            <div className="card p-4 mb-4 space-y-4">
              {/* Ángulos */}
              <div>
                <p className="text-soft text-xs mb-2 font-semibold">Ángulos a explorar (máx. 4)</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {ANGULOS_OPCIONES.map(a => (
                    <button key={a.id} onClick={() => toggleAngulo(a.label)}
                      className={`flex items-center gap-2 p-2.5 rounded-xl border text-left transition-all ${
                        angulos.includes(a.label)
                          ? 'border-lime/40 bg-lime/8'
                          : 'border-dim hover:border-muted'
                      }`}>
                      <span className="text-sm">{a.emoji}</span>
                      <div>
                        <p className={`text-xs font-medium ${angulos.includes(a.label) ? 'text-lime' : 'text-soft'}`}>
                          {a.label}
                        </p>
                      </div>
                      {angulos.includes(a.label) && (
                        <span className="ml-auto text-lime text-[10px]">✓</span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Formato */}
              <div>
                <p className="text-soft text-xs mb-2 font-semibold">Formato principal</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {FORMATOS.map(f => (
                    <button key={f.id} onClick={() => setFormato(f.id)}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        formato === f.id ? 'border-lime/40 bg-lime/8' : 'border-dim hover:border-muted'
                      }`}>
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className={`mono text-sm ${formato === f.id ? 'text-lime' : 'text-muted'}`}>{f.icon}</span>
                        <p className={`text-xs font-semibold ${formato === f.id ? 'text-lime' : 'text-white'}`}>{f.label}</p>
                      </div>
                      <p className="text-muted text-[10px]">{f.desc}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button onClick={generarCreativos} disabled={loading || !prodNombre || angulos.length === 0}
              className="btn-lime w-full py-3 text-sm mb-6">
              {loading ? 'Generando creativos...' : `Generar ${angulos.length || '?'} creativos completos →`}
            </button>

            {loading && <Spinner />}

            {creativos && !loading && (
              <div className="space-y-4 animate-slidein">

                {/* Estrategia */}
                <div className="card-hi p-4">
                  <p className="text-muted mono text-[10px] mb-2">ESTRATEGIA CREATIVA</p>
                  <p className="text-white text-sm leading-relaxed">{creativos.estrategia_creativa}</p>
                  <p className="text-soft text-xs mt-3 border-t border-white/5 pt-3">
                    <span className="text-lime font-semibold">Orden de testing: </span>
                    {creativos.orden_testing}
                  </p>
                </div>

                {/* Tabs de creativos */}
                <div>
                  <div className="flex gap-1 mb-3 overflow-x-auto pb-1">
                    {creativos.creativos?.map((c, i) => (
                      <button key={i} onClick={() => setTabCreativo(i)}
                        className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs border transition-all ${
                          tabCreativo === i ? 'border-lime/40 bg-lime/10 text-lime font-semibold' : 'border-dim text-muted'
                        }`}>
                        #{c.prioridad} {c.angulo}
                      </button>
                    ))}
                  </div>

                  {creativos.creativos?.[tabCreativo] && (() => {
                    const c = creativos.creativos[tabCreativo]
                    return (
                      <div className="space-y-3">
                        {/* Info del creativo */}
                        <div className="card p-4">
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <div className="flex gap-1.5 flex-wrap mb-1">
                                <Pill label={c.angulo} color="lime" />
                                <Pill label={c.formato} color="blue" />
                                <Pill label={`Prioridad #${c.prioridad}`} color="violet" />
                              </div>
                              <p className="text-muted text-[10px] mt-1">{c.por_que_primero}</p>
                            </div>
                          </div>

                          {/* Copy */}
                          <CopyBlock
                            label="TEXTO PRINCIPAL (125 chars visibles)"
                            text={c.copy.texto_principal}
                            copiado={!!copiados[`tp_${tabCreativo}`]}
                            onCopy={() => copiar(`tp_${tabCreativo}`, c.copy.texto_principal)}
                          />
                          <div className="grid grid-cols-2 gap-2 mb-3">
                            <CopyBlock
                              label="TITULAR"
                              text={c.copy.titular}
                              copiado={!!copiados[`tit_${tabCreativo}`]}
                              onCopy={() => copiar(`tit_${tabCreativo}`, c.copy.titular)}
                            />
                            <CopyBlock
                              label="DESCRIPCIÓN"
                              text={c.copy.descripcion}
                              copiado={!!copiados[`desc_${tabCreativo}`]}
                              onCopy={() => copiar(`desc_${tabCreativo}`, c.copy.descripcion)}
                            />
                          </div>

                          <div className="flex items-center gap-2 mb-3">
                            <p className="text-muted text-[10px]">Botón CTA:</p>
                            <Pill label={c.copy.cta_boton} color="amber" />
                          </div>

                          {c.copy.copy_completo && c.copy.copy_completo !== c.copy.texto_principal && (
                            <CopyBlock
                              label="COPY LARGO (opcional)"
                              text={c.copy.copy_completo}
                              copiado={!!copiados[`cl_${tabCreativo}`]}
                              onCopy={() => copiar(`cl_${tabCreativo}`, c.copy.copy_completo)}
                            />
                          )}

                          {/* Botón copiar todo */}
                          <button
                            onClick={() => copiar(`all_${tabCreativo}`,
                              `TEXTO: ${c.copy.texto_principal}\n\nTITULAR: ${c.copy.titular}\nDESCRIPCIÓN: ${c.copy.descripcion}\nCTA: ${c.copy.cta_boton}`
                            )}
                            className={`w-full py-2 rounded-xl text-xs border transition-all ${
                              copiados[`all_${tabCreativo}`]
                                ? 'border-neon/30 bg-neon/5 text-neon'
                                : 'border-dim text-muted hover:border-muted hover:text-soft'
                            }`}>
                            {copiados[`all_${tabCreativo}`] ? '✓ Todo copiado' : 'Copiar todo el copy'}
                          </button>
                        </div>

                        {/* Visual */}
                        <div className="card p-4">
                          <p className="text-muted mono text-[10px] mb-3">CREATIVO VISUAL</p>
                          <div className="space-y-2 text-xs">
                            <div className="flex items-start gap-2">
                              <span className="text-muted flex-shrink-0 w-20">Tipo:</span>
                              <Pill label={c.creativo_visual.tipo} color="dim" />
                            </div>
                            <div className="flex items-start gap-2">
                              <span className="text-muted flex-shrink-0 w-20">Tamaño:</span>
                              <Pill label={c.creativo_visual.formato_tamaño} color="dim" />
                            </div>
                            <div className="flex items-start gap-2">
                              <span className="text-muted flex-shrink-0 w-20">Colores:</span>
                              <span className="text-soft">{c.creativo_visual.colores_sugeridos}</span>
                            </div>
                          </div>
                          <div className="mt-3 p-3 bg-black/25 rounded-lg border border-white/5">
                            <p className="text-muted text-[10px] mono mb-1">QUÉ MOSTRAR</p>
                            <p className="text-soft text-xs leading-relaxed">{c.creativo_visual.descripcion}</p>
                          </div>
                          {c.creativo_visual.texto_en_imagen && (
                            <div className="mt-2 p-2.5 bg-lime/5 border border-lime/15 rounded-lg">
                              <p className="text-muted text-[10px] mono mb-0.5">TEXTO EN LA IMAGEN</p>
                              <p className="text-lime text-xs font-semibold">"{c.creativo_visual.texto_en_imagen}"</p>
                            </div>
                          )}
                          {c.hook_visual_3seg && (
                            <div className="mt-2 p-2.5 bg-violet-500/5 border border-violet-500/15 rounded-lg">
                              <p className="text-muted text-[10px] mono mb-0.5">HOOK VISUAL — PRIMEROS 3 SEGUNDOS</p>
                              <p className="text-violet-300 text-xs">{c.hook_visual_3seg}</p>
                            </div>
                          )}
                        </div>

                        {/* Ad set */}
                        <div className="card p-3 flex items-center gap-2">
                          <span className="text-muted text-xs">Lanzar en:</span>
                          <Pill label={c.ad_set_recomendado} color="neon" />
                        </div>
                      </div>
                    )
                  })()}
                </div>

                {/* Carrusel */}
                {creativos.carrusel_especifico && (
                  <div className="card p-4">
                    <p className="text-muted mono text-[10px] mb-2">ESTRUCTURA DE CARRUSEL</p>
                    <p className="text-soft text-xs mb-3 italic">{creativos.carrusel_especifico.cuando_usar}</p>
                    <div className="space-y-1.5 mb-3">
                      {creativos.carrusel_especifico.estructura?.map((t, i) => (
                        <div key={i} className="flex items-start gap-3 bg-black/20 p-2.5 rounded-lg">
                          <span className="tag-lime px-2 py-0.5 mono text-[10px] flex-shrink-0">#{t.tarjeta}</span>
                          <div>
                            <Pill label={t.tipo} color="dim" />
                            <p className="text-soft text-xs mt-1">{t.contenido}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                    <CopyBlock
                      label="COPY DEL CARRUSEL"
                      text={creativos.carrusel_especifico.copy_carrusel}
                      copiado={!!copiados['carrusel']}
                      onCopy={() => copiar('carrusel', creativos.carrusel_especifico.copy_carrusel)}
                    />
                  </div>
                )}

                {/* Métricas */}
                <div className="card p-4">
                  <p className="text-muted mono text-[10px] mb-3">QUÉ MEDIR Y CUÁNDO ACTUAR</p>
                  <div className="space-y-3">
                    <div>
                      <p className="text-amber-400 text-[10px] font-bold mb-1.5">PRIMERAS 48H (no tocar nada)</p>
                      {creativos.metricas_a_vigilar?.primeras_48h?.map((m, i) => (
                        <p key={i} className="text-soft text-xs mb-1">→ {m}</p>
                      ))}
                    </div>
                    <div>
                      <p className="text-neon text-[10px] font-bold mb-1.5">DÍA 4 EN ADELANTE</p>
                      {creativos.metricas_a_vigilar?.dia_4_en_adelante?.map((m, i) => (
                        <p key={i} className="text-soft text-xs mb-1">→ {m}</p>
                      ))}
                    </div>
                  </div>
                </div>

              </div>
            )}
          </div>
        )}

        {/* ═══ MODO: VARIANTES DE COPY ════════════════════════════════════════ */}
        {modo === 'variantes' && (
          <div className="animate-fadein">
            <div className="card p-4 mb-4 space-y-3">
              <div>
                <p className="text-soft text-xs mb-2 font-semibold">Ángulo base</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {ANGULOS_OPCIONES.map(a => (
                    <button key={a.id} onClick={() => setAnguloVariante(a.label)}
                      className={`flex items-center gap-2 p-2.5 rounded-xl border text-left transition-all ${
                        anguloVariante === a.label ? 'border-lime/40 bg-lime/8' : 'border-dim hover:border-muted'
                      }`}>
                      <span className="text-sm">{a.emoji}</span>
                      <p className={`text-xs ${anguloVariante === a.label ? 'text-lime font-semibold' : 'text-soft'}`}>
                        {a.label}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-soft text-xs mb-1.5 font-semibold">Formato</p>
                <div className="flex gap-1.5 flex-wrap">
                  {FORMATOS.map(f => (
                    <button key={f.id} onClick={() => setFormatoVariante(f.id)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs transition-all ${
                        formatoVariante === f.id ? 'border-lime/40 bg-lime/10 text-lime' : 'border-dim text-muted hover:border-muted'
                      }`}>
                      <span className="mono">{f.icon}</span> {f.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button onClick={generarVariantes} disabled={loading || !prodNombre || !anguloVariante}
              className="btn-lime w-full py-3 text-sm mb-6">
              {loading ? 'Generando 5 variantes...' : 'Generar 5 variantes para testear →'}
            </button>

            {loading && <Spinner />}

            {variantes && !loading && (
              <div className="space-y-4 animate-slidein">

                {/* Hipótesis */}
                <div className="card-hi p-4">
                  <p className="text-muted mono text-[10px] mb-1">QUÉ VAS A APRENDER</p>
                  <p className="text-white text-sm leading-relaxed">{variantes.hipotesis_general}</p>
                  <div className="mt-3 p-2.5 bg-lime/5 border border-lime/15 rounded-lg">
                    <p className="text-muted text-[9px] mono mb-0.5">GANADOR PROBABLE</p>
                    <p className="text-lime text-xs">{variantes.ganador_probable}</p>
                  </div>
                </div>

                {/* Tabs */}
                <div>
                  <div className="flex gap-1 mb-3 overflow-x-auto pb-1">
                    {variantes.variantes?.map((v, i) => (
                      <button key={i} onClick={() => setTabVariante(i)}
                        className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs border transition-all ${
                          tabVariante === i ? 'border-lime/40 bg-lime/10 text-lime font-bold' : 'border-dim text-muted'
                        }`}>
                        V{v.id}
                      </button>
                    ))}
                  </div>

                  {variantes.variantes?.[tabVariante] && (() => {
                    const v = variantes.variantes[tabVariante]
                    return (
                      <div className="card p-4 space-y-3">
                        <div className="flex items-start justify-between">
                          <p className="text-white text-sm font-semibold">{v.nombre}</p>
                          <div className="flex gap-1.5">
                            <Pill label={v.tono} color="violet" />
                            <Pill label={`Urgencia ${v.nivel_urgencia}`}
                              color={v.nivel_urgencia === 'alto' ? 'red' : v.nivel_urgencia === 'medio' ? 'amber' : 'dim'} />
                          </div>
                        </div>

                        <CopyBlock
                          label="COPY COMPLETO"
                          text={v.texto_principal}
                          copiado={!!copiados[`v_${tabVariante}`]}
                          onCopy={() => copiar(`v_${tabVariante}`, v.texto_principal)}
                        />

                        <CopyBlock
                          label="TITULAR"
                          text={v.titular}
                          copiado={!!copiados[`vt_${tabVariante}`]}
                          onCopy={() => copiar(`vt_${tabVariante}`, v.titular)}
                        />

                        <div className="bg-amber-500/5 border border-amber-500/15 p-3 rounded-lg">
                          <p className="text-muted text-[10px] mono mb-1">QUÉ TESTEA ESTA VARIANTE</p>
                          <p className="text-amber-300 text-xs">{v.que_testea}</p>
                        </div>
                      </div>
                    )
                  })()}
                </div>

              </div>
            )}
          </div>
        )}

      </main>
    </div>
  )
}
