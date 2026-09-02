'use client'
export const dynamic = 'force-dynamic'
import { useState, useEffect, useMemo } from 'react'
import Navbar from '@/components/Navbar'
import Link from 'next/link'
import { createClient } from '@/lib/supabase'

const FX = 6350
const TASA = 0.75
const ENVIO = 38000
const META_DIA = 100 // USD/día para $3k/mes

const CATS = ['Salud y bienestar','Hogar','Belleza','Fitness','Mascotas','Bebés','Electrónica','Ropa','Otro']
const ESTADOS = ['evaluando','activo','pausado','descartado'] as const
const PRECIOS_MAGICOS = [89000,97000,107000,117000,127000,137000,147000,157000,167000,177000,197000,217000,237000,257000,297000]

type Estado = typeof ESTADOS[number]
type Producto = {
  id:string; nombre:string; descripcion:string; categoria:string; url_dropi:string
  costo_dropi:number; costo_envio:number; precio_venta:number; precio_tachado:number
  estado:Estado; notas:string; margen_bruto:number
  pedidos_total:number; pedidos_entregados:number; gasto_ads_usd:number
}

function calcPrecioIdeal(costo:number, envio:number) {
  const total = costo + envio
  const minPrecio = Math.ceil(total / 0.45)
  return PRECIOS_MAGICOS.find(p => p >= minPrecio) || PRECIOS_MAGICOS[PRECIOS_MAGICOS.length-1]
}

function calcMargen(precio:number, costo:number, envio:number) {
  const mb = precio - costo - envio
  const pct = precio > 0 ? mb / precio * 100 : 0
  const usd = mb / FX
  const viable = pct >= 40 && usd >= 6
  return { mb, pct, usd, viable }
}

function calcPedidosDia(margenUSD:number) {
  const ganPorPedido = margenUSD - (margenUSD / 1.5 / TASA)
  return Math.ceil(META_DIA / Math.max(ganPorPedido, 0.01))
}

const ESTADO_CFG: Record<Estado, { label:string; color:string }> = {
  evaluando: { label:'Evaluando', color:'#FBBF24' },
  activo:    { label:'Activo',    color:'#34D399' },
  pausado:   { label:'Pausado',   color:'#9892B8' },
  descartado:{ label:'Descartado',color:'#F87171' },
}

function Badge({ estado }:{ estado:Estado }) {
  const c = ESTADO_CFG[estado]
  return <span style={{ fontSize:10, fontWeight:600, padding:'2px 8px', borderRadius:5, background:`${c.color}18`, color:c.color }}>{c.label}</span>
}

export default function ProductosPage() {
  const supabase = createClient()
  const [prods, setProds] = useState<Producto[]>([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [editando, setEditando] = useState<Producto|null>(null)
  const [saving, setSaving] = useState(false)
  const [expandido, setExpandido] = useState<string|null>(null)
  const [filtro, setFiltro] = useState<Estado|'todos'>('todos')

  // Form state
  const [nombre, setNombre] = useState('')
  const [desc, setDesc] = useState('')
  const [cat, setCat] = useState(CATS[0])
  const [url, setUrl] = useState('')
  const [costo, setCosto] = useState('')
  const [envio, setEnvio] = useState(String(ENVIO))
  const [precio, setPrecio] = useState('')
  const [tachado, setTachado] = useState('')
  const [estado, setEstado] = useState<Estado>('evaluando')
  const [notas, setNotas] = useState('')

  const costoN = parseInt(costo.replace(/\D/g,''))||0
  const envioN = parseInt(envio.replace(/\D/g,''))||0
  const precioN = parseInt(precio.replace(/\D/g,''))||0

  // Auto-calc precio ideal
  const precioIdeal = costoN>0 ? calcPrecioIdeal(costoN, envioN) : 0
  const precioTachadoSug = precioN>0 ? Math.round(precioN*1.35/1000)*1000 : 0
  const preview = precioN>0 ? calcMargen(precioN, costoN, envioN) : null
  const pedidosDia = preview ? calcPedidosDia(preview.usd) : null

  useEffect(() => { cargar() }, [])

  const cargar = async () => {
    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { data } = await supabase.from('productos').select('*').eq('user_id', user.id).order('created_at',{ascending:false})
    setProds(data||[])
    setLoading(false)
  }

  const abrirModal = (p?:Producto) => {
    if (p) {
      setEditando(p); setNombre(p.nombre); setDesc(p.descripcion||''); setCat(p.categoria||CATS[0])
      setUrl(p.url_dropi||''); setCosto(String(p.costo_dropi)); setEnvio(String(p.costo_envio||ENVIO))
      setPrecio(String(p.precio_venta)); setTachado(String(p.precio_tachado||'')); setEstado(p.estado); setNotas(p.notas||'')
    } else {
      setEditando(null); setNombre(''); setDesc(''); setCat(CATS[0]); setUrl('')
      setCosto(''); setEnvio(String(ENVIO)); setPrecio(''); setTachado(''); setEstado('evaluando'); setNotas('')
    }
    setModal(true)
  }

  const cerrarModal = () => { setModal(false); setEditando(null) }

  const guardar = async () => {
    if (!nombre||!costo||!precio) return
    setSaving(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { setSaving(false); return }
    const payload = {
      user_id: user.id, nombre, descripcion: desc, categoria: cat, url_dropi: url,
      costo_dropi: costoN, costo_envio: envioN, precio_venta: precioN,
      precio_tachado: parseInt(tachado)||precioTachadoSug, estado, notas,
    }
    if (editando) {
      await supabase.from('productos').update(payload).eq('id',editando.id).eq('user_id',user.id)
    } else {
      await supabase.from('productos').insert(payload)
    }
    await cargar(); cerrarModal(); setSaving(false)
  }

  const eliminar = async (id:string) => {
    if (!confirm('¿Eliminar este producto?')) return
    await supabase.from('productos').delete().eq('id',id)
    setProds(p=>p.filter(x=>x.id!==id))
  }

  const filtrados = filtro==='todos' ? prods : prods.filter(p=>p.estado===filtro)
  const activos = prods.filter(p=>p.estado==='activo').length
  const enEval = prods.filter(p=>p.estado==='evaluando').length

  return (
    <div className="pb-nav">
      <Navbar/>
      <main style={{ maxWidth:520, margin:'0 auto', padding:'1.5rem 1rem' }}>

        {/* Header */}
        <div className="ani-f" style={{ marginBottom:'1.5rem' }}>
          <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between' }}>
            <div>
              <p className="lbl" style={{ marginBottom:4 }}>Paso 1 · Base del negocio</p>
              <h1 style={{ fontSize:22, fontWeight:700, color:'var(--t1)', lineHeight:1.2 }}>Mis Productos</h1>
              <p style={{ fontSize:13, color:'var(--t2)', marginTop:4 }}>Registrá el costo Dropi una vez. La herramienta calcula precio ideal y margen real automáticamente.</p>
            </div>
            <button onClick={()=>abrirModal()} className="btn btn-primary" style={{ padding:'8px 16px', fontSize:13, flexShrink:0, marginLeft:12 }}>+ Agregar</button>
          </div>

          {/* Stats */}
          {prods.length>0 && (
            <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:8, marginTop:16 }}>
              {[
                { l:'Total', v:prods.length },
                { l:'Activos', v:activos, c:'var(--good)' },
                { l:'Evaluando', v:enEval, c:'var(--warn)' },
              ].map(s=>(
                <div key={s.l} className="card" style={{ padding:'12px', textAlign:'center' }}>
                  <p style={{ fontSize:20, fontWeight:700, color:(s as any).c||'var(--t1)' }}>{s.v}</p>
                  <p style={{ fontSize:10, color:'var(--t3)', marginTop:2 }}>{s.l}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Guía si no hay productos */}
        {!loading && prods.length===0 && (
          <div className="card-vio ani-s" style={{ padding:'2rem', textAlign:'center', marginBottom:24 }}>
            <div style={{ fontSize:32, marginBottom:12 }}>📦</div>
            <p style={{ fontWeight:700, color:'var(--t1)', marginBottom:8 }}>Empezá registrando tu primer producto</p>
            <p style={{ fontSize:13, color:'var(--t2)', lineHeight:1.6, marginBottom:20 }}>
              Ingresá el costo de Dropi una sola vez. DropFlow calculará automáticamente el precio de venta ideal,
              el margen real y cuántos pedidos diarios necesitás para llegar a $3.000/mes.
              Luego, todos los módulos de campaña y análisis usarán este producto automáticamente.
            </p>
            <button onClick={()=>abrirModal()} className="btn btn-primary" style={{ padding:'10px 24px', fontSize:14 }}>
              Agregar primer producto →
            </button>
          </div>
        )}

        {/* Filtros */}
        {prods.length>1 && (
          <div style={{ display:'flex', gap:6, marginBottom:16, flexWrap:'wrap' }}>
            {(['todos',...ESTADOS] as const).map(f=>(
              <button key={f} onClick={()=>setFiltro(f)} className="btn btn-ghost" style={{
                padding:'5px 12px', fontSize:11, fontWeight:600,
                background: filtro===f ? 'rgba(124,92,252,.15)' : 'transparent',
                color: filtro===f ? 'var(--vio3)' : 'var(--t3)',
                borderColor: filtro===f ? 'rgba(124,92,252,.35)' : 'var(--brd2)',
              }}>
                {f==='todos' ? 'Todos' : ESTADO_CFG[f as Estado].label}
              </button>
            ))}
          </div>
        )}

        {/* Lista de productos */}
        {loading ? (
          <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
            {[1,2].map(i=><div key={i} className="card" style={{ height:80, opacity:.4 }} />)}
          </div>
        ) : (
          <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
            {filtrados.map((p,i)=>{
              const m = calcMargen(p.precio_venta, p.costo_dropi, p.costo_envio||ENVIO)
              const exp = expandido===p.id
              return (
                <div key={p.id} className={`card ani-s d${Math.min(i+1,4)}`} style={{ overflow:'hidden' }}>
                  <div style={{ padding:'14px 16px', cursor:'pointer' }} onClick={()=>setExpandido(exp?null:p.id)}>
                    <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:8 }}>
                      <div style={{ flex:1, minWidth:0 }}>
                        <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:4, flexWrap:'wrap' }}>
                          <p style={{ fontWeight:600, fontSize:14, color:'var(--t1)', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis', maxWidth:180 }}>{p.nombre}</p>
                          <Badge estado={p.estado}/>
                          {p.categoria && <span className="tag tag-dim" style={{ fontSize:10 }}>{p.categoria}</span>}
                        </div>
                        <div style={{ display:'flex', gap:16, flexWrap:'wrap' }}>
                          <span style={{ fontSize:12, color:'var(--t3)' }}>Costo <span style={{ color:'var(--t2)', fontWeight:600 }}>Gs. {p.costo_dropi.toLocaleString('es-PY')}</span></span>
                          <span style={{ fontSize:12, color:'var(--t3)' }}>Venta <span style={{ color:'var(--t1)', fontWeight:700 }}>Gs. {p.precio_venta.toLocaleString('es-PY')}</span></span>
                        </div>
                      </div>
                      <div style={{ textAlign:'right', flexShrink:0 }}>
                        <p style={{ fontSize:18, fontWeight:700, color: m.viable ? 'var(--good)' : 'var(--warn)' }}>{m.pct.toFixed(0)}%</p>
                        <p style={{ fontSize:10, color:'var(--t3)' }}>margen</p>
                      </div>
                    </div>
                  </div>

                  {exp && (
                    <div style={{ borderTop:'1px solid var(--brd)', padding:'14px 16px', background:'rgba(0,0,0,.2)' }}>
                      {/* Análisis completo */}
                      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:8, marginBottom:14 }}>
                        {[
                          { l:'Margen USD', v:`$${m.usd.toFixed(2)}`, c: m.usd>=6?'var(--good)':'var(--warn)' },
                          { l:'ROAS mínimo', v:`${(p.precio_venta/m.mb).toFixed(1)}x`, c:'var(--t1)' },
                          { l:'Pedidos/día p/$3k', v: m.usd>0 ? String(calcPedidosDia(m.usd)) : '—', c:'var(--t1)' },
                        ].map(s=>(
                          <div key={s.l} style={{ background:'rgba(0,0,0,.3)', borderRadius:8, padding:'8px 10px', textAlign:'center' }}>
                            <p style={{ fontSize:14, fontWeight:700, color:s.c }}>{s.v}</p>
                            <p style={{ fontSize:9, color:'var(--t3)', marginTop:2 }}>{s.l}</p>
                          </div>
                        ))}
                      </div>

                      {/* Viabilidad */}
                      {!m.viable && (
                        <div style={{ background:'rgba(251,191,36,.08)', border:'1px solid rgba(251,191,36,.2)', borderRadius:8, padding:'8px 12px', marginBottom:12 }}>
                          <p style={{ fontSize:11, color:'var(--warn)' }}>
                            ⚠ {m.pct<40 ? `Margen ${m.pct.toFixed(0)}% — necesitás ≥40% para cubrir ads y rechazos COD` : `Margen $${m.usd.toFixed(2)} USD — necesitás mínimo $6 USD por venta entregada`}
                          </p>
                        </div>
                      )}

                      {/* Precio tachado */}
                      {p.precio_tachado>0 && (
                        <p style={{ fontSize:12, color:'var(--t3)', marginBottom:10 }}>
                          Precio tachado: <span style={{ color:'var(--t2)', textDecoration:'line-through' }}>Gs. {p.precio_tachado.toLocaleString('es-PY')}</span>
                        </p>
                      )}

                      {p.notas && <p style={{ fontSize:12, color:'var(--t2)', marginBottom:12, fontStyle:'italic' }}>"{p.notas}"</p>}

                      {/* URL Dropi */}
                      {p.url_dropi && (
                        <a href={p.url_dropi} target="_blank" rel="noreferrer" style={{ fontSize:11, color:'var(--vio3)', display:'block', marginBottom:12, textOverflow:'ellipsis', overflow:'hidden', whiteSpace:'nowrap' }}>
                          🔗 Ver en Dropi →
                        </a>
                      )}

                      {/* Acciones */}
                      <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                        <Link href={`/meta-ads?prod=${p.id}`} className="btn btn-primary" style={{ padding:'7px 14px', fontSize:12 }}>
                          Crear campaña →
                        </Link>
                        <Link href={`/copies?prod=${p.id}`} className="btn btn-ghost" style={{ padding:'7px 14px', fontSize:12 }}>
                          Generar copies
                        </Link>
                        <Link href={`/rentabilidad?prod=${p.id}`} className="btn btn-ghost" style={{ padding:'7px 14px', fontSize:12 }}>
                          Proyección
                        </Link>
                        <button onClick={()=>abrirModal(p)} className="btn btn-ghost" style={{ padding:'7px 14px', fontSize:12 }}>Editar</button>
                        <button onClick={()=>eliminar(p.id)} className="btn btn-danger" style={{ padding:'7px 14px', fontSize:12 }}>Eliminar</button>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}

        {/* Guía de integración */}
        {prods.length>0 && (
          <div className="card ani-f" style={{ padding:'1rem', marginTop:20 }}>
            <p className="lbl" style={{ marginBottom:8 }}>Cómo usar los productos en toda la herramienta</p>
            {[
              { step:'1', text:'En Meta Ads Pro → seleccionás el producto → carga costo y precio automáticamente', href:'/meta-ads' },
              { step:'2', text:'En Copies → elegís el producto → el copy se adapta al precio y categoría', href:'/copies' },
              { step:'3', text:'En War Room y Trackear → registrás resultados por producto', href:'/trackear' },
              { step:'4', text:'En Rentabilidad → la proyección usa los márgenes reales', href:'/rentabilidad' },
            ].map(s=>(
              <Link key={s.step} href={s.href} style={{ display:'flex', gap:10, padding:'8px 0', borderBottom:'1px solid var(--brd)', textDecoration:'none', alignItems:'flex-start' }}
                onMouseEnter={e=>e.currentTarget.style.opacity='.8'} onMouseLeave={e=>e.currentTarget.style.opacity='1'}>
                <span style={{ width:20, height:20, borderRadius:5, background:'rgba(124,92,252,.15)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:10, fontWeight:700, color:'var(--vio3)', flexShrink:0 }}>{s.step}</span>
                <p style={{ fontSize:12, color:'var(--t2)', lineHeight:1.5 }}>{s.text}</p>
              </Link>
            ))}
          </div>
        )}
      </main>

      {/* Modal */}
      {modal && (
        <div onClick={e=>{ if(e.target===e.currentTarget)cerrarModal() }} style={{
          position:'fixed', inset:0, zIndex:100, background:'rgba(0,0,0,.7)',
          display:'flex', alignItems:'flex-end', justifyContent:'center', padding:0,
        }}>
          <div style={{
            background:'var(--card)', border:'1px solid var(--brd)', borderRadius:'20px 20px 0 0',
            width:'100%', maxWidth:520, maxHeight:'90vh', overflowY:'auto', padding:'1.5rem 1.25rem',
          }}>
            <h2 style={{ fontSize:17, fontWeight:700, color:'var(--t1)', marginBottom:'1.25rem' }}>
              {editando ? 'Editar producto' : '+ Nuevo producto'}
            </h2>

            <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
              <div>
                <p style={{ fontSize:11, color:'var(--t3)', marginBottom:5, fontWeight:600 }}>NOMBRE DEL PRODUCTO *</p>
                <input value={nombre} onChange={e=>setNombre(e.target.value)} placeholder="Ej: Masajeador eléctrico de cuello y hombros" className="inp"/>
              </div>

              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
                <div>
                  <p style={{ fontSize:11, color:'var(--t3)', marginBottom:5, fontWeight:600 }}>CATEGORÍA</p>
                  <select value={cat} onChange={e=>setCat(e.target.value)} className="inp">
                    {CATS.map(c=><option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <p style={{ fontSize:11, color:'var(--t3)', marginBottom:5, fontWeight:600 }}>ESTADO</p>
                  <select value={estado} onChange={e=>setEstado(e.target.value as Estado)} className="inp">
                    {ESTADOS.map(e=><option key={e} value={e}>{ESTADO_CFG[e].label}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <p style={{ fontSize:11, color:'var(--t3)', marginBottom:5, fontWeight:600 }}>URL EN DROPI</p>
                <input value={url} onChange={e=>setUrl(e.target.value)} placeholder="https://dropi.co/..." className="inp"/>
              </div>

              {/* Sección de costos — la más importante */}
              <div style={{ background:'rgba(124,92,252,.06)', border:'1px solid rgba(124,92,252,.18)', borderRadius:12, padding:'1rem' }}>
                <p style={{ fontSize:11, color:'var(--vio3)', fontWeight:700, marginBottom:12, letterSpacing:'.05em' }}>💰 ESTRUCTURA DE PRECIOS</p>

                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginBottom:10 }}>
                  <div>
                    <p style={{ fontSize:11, color:'var(--t3)', marginBottom:5, fontWeight:600 }}>COSTO EN DROPI (Gs.) *</p>
                    <input value={costo} onChange={e=>{ setCosto(e.target.value) }} placeholder="70.000" className="inp" style={{ fontFamily:'monospace' }}/>
                    {costoN>0 && <p style={{ fontSize:10, color:'var(--t3)', marginTop:3 }}>≈ ${(costoN/FX).toFixed(2)} USD</p>}
                  </div>
                  <div>
                    <p style={{ fontSize:11, color:'var(--t3)', marginBottom:5, fontWeight:600 }}>COSTO ENVÍO (Gs.)</p>
                    <input value={envio} onChange={e=>setEnvio(e.target.value)} placeholder="38.000" className="inp" style={{ fontFamily:'monospace' }}/>
                  </div>
                </div>

                {/* Precio ideal calculado */}
                {precioIdeal>0 && !precioN && (
                  <div style={{ background:'rgba(52,211,153,.08)', border:'1px solid rgba(52,211,153,.2)', borderRadius:8, padding:'8px 12px', marginBottom:10 }}>
                    <p style={{ fontSize:10, color:'var(--good)', fontWeight:700, marginBottom:4 }}>✓ PRECIO DE VENTA IDEAL CALCULADO</p>
                    <div style={{ display:'flex', alignItems:'center', gap:10, flexWrap:'wrap' }}>
                      <p style={{ fontSize:20, fontWeight:700, color:'var(--good)' }}>Gs. {precioIdeal.toLocaleString('es-PY')}</p>
                      <button onClick={()=>{ setPrecio(String(precioIdeal)); setTachado(String(Math.round(precioIdeal*1.35/1000)*1000)) }}
                        className="btn btn-ghost" style={{ padding:'4px 10px', fontSize:11 }}>
                        Usar este precio
                      </button>
                    </div>
                    <p style={{ fontSize:10, color:'var(--t3)', marginTop:3 }}>
                      Margen: {((precioIdeal-costoN-envioN)/precioIdeal*100).toFixed(0)}% · ${((precioIdeal-costoN-envioN)/FX).toFixed(2)} USD por venta
                    </p>
                  </div>
                )}

                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
                  <div>
                    <p style={{ fontSize:11, color:'var(--t3)', marginBottom:5, fontWeight:600 }}>PRECIO DE VENTA (Gs.) *</p>
                    <input value={precio} onChange={e=>setPrecio(e.target.value)} placeholder="150.000" className="inp" style={{ fontFamily:'monospace' }}/>
                    {precioN>0 && <p style={{ fontSize:10, color:'var(--t3)', marginTop:3 }}>≈ ${(precioN/FX).toFixed(2)} USD</p>}
                  </div>
                  <div>
                    <p style={{ fontSize:11, color:'var(--t3)', marginBottom:5, fontWeight:600 }}>PRECIO TACHADO (Gs.)</p>
                    <input value={tachado} onChange={e=>setTachado(e.target.value)} placeholder="Auto" className="inp" style={{ fontFamily:'monospace' }}/>
                    {precioN>0 && !tachado && <p style={{ fontSize:10, color:'var(--t3)', marginTop:3 }}>Sugerido: Gs. {precioTachadoSug.toLocaleString('es-PY')}</p>}
                  </div>
                </div>

                {/* Preview de margen en tiempo real */}
                {preview && (
                  <div style={{ marginTop:12, padding:'10px', background:'rgba(0,0,0,.3)', borderRadius:8 }}>
                    <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:8 }}>
                      {[
                        { l:'Margen', v:`${preview.pct.toFixed(0)}%`, c: preview.viable?'var(--good)':'var(--warn)' },
                        { l:'USD/venta', v:`$${preview.usd.toFixed(2)}`, c: preview.usd>=6?'var(--good)':'var(--warn)' },
                        { l:'Ped/día p/$3k', v: pedidosDia ? String(pedidosDia) : '—', c:'var(--t1)' },
                      ].map(s=>(
                        <div key={s.l} style={{ textAlign:'center' }}>
                          <p style={{ fontSize:16, fontWeight:700, color:s.c }}>{s.v}</p>
                          <p style={{ fontSize:9, color:'var(--t3)' }}>{s.l}</p>
                        </div>
                      ))}
                    </div>
                    {!preview.viable && (
                      <p style={{ fontSize:11, color:'var(--warn)', marginTop:8, textAlign:'center' }}>
                        ⚠ {preview.pct<40 ? 'Margen bajo — aumentar precio o reducir costo' : 'Margen USD bajo — producto muy barato para anunciar'}
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div>
                <p style={{ fontSize:11, color:'var(--t3)', marginBottom:5, fontWeight:600 }}>DESCRIPCIÓN / NOTAS</p>
                <textarea value={notas} onChange={e=>setNotas(e.target.value)} placeholder="Qué hace el producto, notas sobre el testeo, aprendizajes..." rows={2} className="inp"/>
              </div>

              <div style={{ display:'flex', gap:8 }}>
                <button onClick={cerrarModal} className="btn btn-ghost" style={{ flex:1, padding:'11px 0', fontSize:14 }}>Cancelar</button>
                <button onClick={guardar} disabled={saving||!nombre||!costo||!precio} className="btn btn-primary" style={{ flex:2, padding:'11px 0', fontSize:14 }}>
                  {saving ? 'Guardando...' : editando ? 'Guardar cambios' : 'Agregar producto'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
