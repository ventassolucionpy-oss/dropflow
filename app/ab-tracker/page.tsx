'use client'
export const dynamic = 'force-dynamic'
import { useState, useEffect } from 'react'
import Navbar from '@/components/Navbar'
import { createClient } from '@/lib/supabase'

type Variante = { id:string; nombre:string; descripcion:string; impresiones:number; clicks:number; conversiones:number; gasto:number; ingresos:number; estado:'en_prueba'|'ganadora'|'perdedora'|'pausada' }
type Test = { id:string; nombre:string; producto_nombre:string; estado:'activo'|'pausado'|'finalizado'; fecha_inicio:string; variantes:Variante[] }

const EST_CFG = {
  en_prueba:{ label:'En prueba', c:'var(--warn)' },
  ganadora:{ label:'Ganadora',  c:'var(--good)' },
  perdedora:{ label:'Perdedora', c:'var(--bad)' },
  pausada:{ label:'Pausada',   c:'var(--t3)' },
}

async function callClaude(prompt:string) {
  const r = await fetch('/api/claude',{ method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ messages:[{role:'user',content:prompt}] }) })
  const d = await r.json(); return d.text||''
}

export default function ABTrackerPage() {
  const supabase = createClient()
  const [tests, setTests] = useState<Test[]>([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [selected, setSelected] = useState<Test|null>(null)
  const [analisis, setAnalisis] = useState<Record<string,string>>({})
  const [analizando, setAnalizando] = useState<string|null>(null)
  const [form, setForm] = useState({ nombre:'', producto_nombre:'', variantes:[
    { nombre:'Variante A', descripcion:'' }, { nombre:'Variante B', descripcion:'' }
  ]})
  const [saving, setSaving] = useState(false)

  useEffect(()=>{ cargar() },[])

  const cargar = async () => {
    setLoading(true)
    const { data:{user} } = await supabase.auth.getUser()
    if (!user) return
    const { data } = await supabase.from('ab_tests').select('*,ab_variants(*)').eq('user_id',user.id).order('created_at',{ascending:false})
    setTests((data||[]).map((t:any)=>({ ...t, variantes:t.ab_variants||[] })))
    setLoading(false)
  }

  const crearTest = async () => {
    if (!form.nombre) return
    setSaving(true)
    const { data:{user} } = await supabase.auth.getUser()
    if (!user) { setSaving(false); return }
    const { data:test } = await supabase.from('ab_tests').insert({ user_id:user.id, nombre:form.nombre, producto_nombre:form.producto_nombre, estado:'activo', fecha_inicio:new Date().toISOString().split('T')[0] }).select().single()
    if (test) {
      for (const v of form.variantes) {
        await supabase.from('ab_variants').insert({ test_id:test.id, nombre:v.nombre, descripcion:v.descripcion, impresiones:0, clicks:0, conversiones:0, gasto:0, ingresos:0, estado:'en_prueba' })
      }
    }
    await cargar(); setModal(false); setSaving(false)
  }

  const updateMetric = async (varId:string, field:string, val:number) => {
    await supabase.from('ab_variants').update({ [field]:val }).eq('id',varId)
    setTests(ts=>ts.map(t=>({ ...t, variantes:t.variantes.map(v=>v.id===varId?{...v,[field]:val}:v) })))
  }

  const setGanadora = async (testId:string, varId:string) => {
    const t = tests.find(x=>x.id===testId)
    if (!t) return
    for (const v of t.variantes) {
      await supabase.from('ab_variants').update({ estado: v.id===varId?'ganadora':'perdedora' }).eq('id',v.id)
    }
    await supabase.from('ab_tests').update({ estado:'finalizado' }).eq('id',testId)
    await cargar()
  }

  const analizarTest = async (t:Test) => {
    if (!t.variantes.some(v=>v.conversiones>0)) { alert('Necesitás al menos una conversión para analizar'); return }
    setAnalizando(t.id)
    const resumen = t.variantes.map(v=>{
      const ctr = v.impresiones>0?(v.clicks/v.impresiones*100).toFixed(2):'0'
      const cpa = v.conversiones>0?(v.gasto/v.conversiones).toFixed(2):'—'
      const roas = v.gasto>0?(v.ingresos/v.gasto).toFixed(2):'0'
      return `${v.nombre}: CTR ${ctr}% | CPA $${cpa} | ROAS ${roas}x | ${v.conversiones} conv | $${v.gasto} gastado | Estado: ${v.estado}`
    }).join('\n')
    const res = await callClaude(`Analizá este test A/B de Meta Ads para dropshipping COD en Paraguay:\n\nTest: "${t.nombre}"\nProducto: "${t.producto_nombre}"\n\nRESULTADOS:\n${resumen}\n\nDá un análisis BRUTAL en 5-6 oraciones: cuál gana, por qué, qué diferencia hace la variante ganadora y qué hacer ahora. Sin rodeos.`)
    setAnalisis(a=>({...a,[t.id]:res}))
    setAnalizando(null)
  }

  return (
    <div className="pb-nav">
      <Navbar/>
      <main style={{ maxWidth:520, margin:'0 auto', padding:'1.5rem 1rem' }}>
        <div className="ani-f" style={{ marginBottom:'1.5rem' }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
            <div>
              <p className="lbl" style={{ marginBottom:4 }}>Análisis</p>
              <h1 style={{ fontSize:22, fontWeight:700, color:'var(--t1)' }}>A/B Tracker</h1>
              <p style={{ fontSize:13, color:'var(--t2)', marginTop:4 }}>Comparar variantes de copies, creativos o audiencias para encontrar al ganador con datos reales.</p>
            </div>
            <button onClick={()=>setModal(true)} className="btn btn-primary" style={{ padding:'8px 16px', fontSize:13, flexShrink:0, marginLeft:12 }}>+ Nuevo test</button>
          </div>
        </div>

        {loading ? <div className="card" style={{ height:100, opacity:.4 }}/> : tests.length===0 ? (
          <div className="card-vio" style={{ padding:'2rem', textAlign:'center' }}>
            <p style={{ fontWeight:700, marginBottom:8 }}>Sin tests activos</p>
            <p style={{ fontSize:13, color:'var(--t2)', marginBottom:16 }}>Creá un test A/B para comparar 2 versiones de tu anuncio y que los datos decidan el ganador.</p>
            <button onClick={()=>setModal(true)} className="btn btn-primary" style={{ padding:'9px 20px', fontSize:13 }}>Crear primer test</button>
          </div>
        ) : (
          <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
            {tests.map(t=>(
              <div key={t.id} className="card ani-s">
                <div style={{ padding:'14px 16px' }}>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:12 }}>
                    <div>
                      <p style={{ fontWeight:700, color:'var(--t1)', marginBottom:2 }}>{t.nombre}</p>
                      {t.producto_nombre && <p style={{ fontSize:12, color:'var(--t3)' }}>{t.producto_nombre}</p>}
                    </div>
                    <span className="tag" style={{ fontSize:10, background: t.estado==='activo'?'rgba(52,211,153,.12)':t.estado==='finalizado'?'rgba(124,92,252,.15)':'rgba(255,255,255,.05)', color: t.estado==='activo'?'#6EE7B7':t.estado==='finalizado'?'var(--vio3)':'var(--t3)' }}>
                      {t.estado}
                    </span>
                  </div>

                  {/* Variantes */}
                  <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                    {t.variantes.map(v=>{
                      const ctr = v.impresiones>0?(v.clicks/v.impresiones*100).toFixed(2):'—'
                      const cpa = v.conversiones>0?(v.gasto/v.conversiones).toFixed(2):'—'
                      const roas = v.gasto>0?(v.ingresos/v.gasto).toFixed(2):'—'
                      const est = EST_CFG[v.estado]
                      return (
                        <div key={v.id} style={{ background:'rgba(0,0,0,.25)', borderRadius:10, padding:'10px 12px', border:`1px solid ${v.estado==='ganadora'?'rgba(52,211,153,.25)':v.estado==='perdedora'?'rgba(248,113,113,.15)':'var(--brd)'}` }}>
                          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:8 }}>
                            <p style={{ fontWeight:600, fontSize:13, color:'var(--t1)' }}>{v.nombre}</p>
                            <span style={{ fontSize:10, fontWeight:600, color:est.c }}>{est.label}</span>
                          </div>
                          {v.descripcion && <p style={{ fontSize:11, color:'var(--t3)', marginBottom:8, fontStyle:'italic' }}>"{v.descripcion}"</p>}
                          <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:6, marginBottom:8 }}>
                            {[['CTR',ctr+'%'],['CPA','$'+cpa],['ROAS',roas+'x'],['Conv.',String(v.conversiones)]].map(([l,val])=>(
                              <div key={l} style={{ textAlign:'center' }}>
                                <p style={{ fontSize:13, fontWeight:700, color:'var(--t1)' }}>{val}</p>
                                <p style={{ fontSize:9, color:'var(--t3)' }}>{l}</p>
                              </div>
                            ))}
                          </div>
                          {t.estado==='activo' && (
                            <div style={{ display:'grid', gridTemplateColumns:'repeat(2,1fr)', gap:6 }}>
                              {[{field:'conversiones',label:'Conversiones',val:v.conversiones},{field:'gasto',label:'Gasto USD',val:v.gasto}].map(f=>(
                                <div key={f.field}>
                                  <p style={{ fontSize:9, color:'var(--t3)', marginBottom:3 }}>{f.label}</p>
                                  <input type="number" defaultValue={f.val} onBlur={e=>updateMetric(v.id,f.field,parseFloat(e.target.value)||0)}
                                    className="inp" style={{ fontSize:12, padding:'4px 8px' }}/>
                                </div>
                              ))}
                            </div>
                          )}
                          {t.estado==='activo' && v.estado==='en_prueba' && (
                            <button onClick={()=>setGanadora(t.id,v.id)} className="btn btn-ghost" style={{ width:'100%', padding:'6px', fontSize:11, marginTop:8 }}>
                              ✓ Marcar como ganadora
                            </button>
                          )}
                        </div>
                      )
                    })}
                  </div>

                  {/* Análisis IA */}
                  <div style={{ marginTop:12 }}>
                    <button onClick={()=>analizarTest(t)} disabled={analizando===t.id} className="btn btn-ghost" style={{ width:'100%', padding:'8px', fontSize:12 }}>
                      {analizando===t.id ? 'Analizando...' : '✦ Analizar con IA — ¿quién gana?'}
                    </button>
                    {analisis[t.id] && (
                      <div style={{ marginTop:10, background:'rgba(124,92,252,.07)', border:'1px solid rgba(124,92,252,.2)', borderRadius:10, padding:'12px' }}>
                        <p style={{ fontSize:11, fontWeight:700, color:'var(--vio3)', marginBottom:6 }}>Análisis IA</p>
                        <p style={{ fontSize:12, color:'var(--t2)', lineHeight:1.6 }}>{analisis[t.id]}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {modal && (
        <div onClick={e=>{ if(e.target===e.currentTarget)setModal(false) }} style={{ position:'fixed',inset:0,zIndex:100,background:'rgba(0,0,0,.7)',display:'flex',alignItems:'flex-end',justifyContent:'center' }}>
          <div style={{ background:'var(--card)',border:'1px solid var(--brd)',borderRadius:'20px 20px 0 0',width:'100%',maxWidth:520,padding:'1.5rem 1.25rem',maxHeight:'80vh',overflowY:'auto' }}>
            <h3 style={{ fontSize:17,fontWeight:700,color:'var(--t1)',marginBottom:'1rem' }}>Nuevo test A/B</h3>
            <div style={{ display:'flex',flexDirection:'column',gap:12 }}>
              <div>
                <p style={{ fontSize:11,color:'var(--t3)',marginBottom:5,fontWeight:600 }}>NOMBRE DEL TEST *</p>
                <input value={form.nombre} onChange={e=>setForm(f=>({...f,nombre:e.target.value}))} placeholder="Ej: Hook dolor vs Hook precio — Masajeador" className="inp"/>
              </div>
              <div>
                <p style={{ fontSize:11,color:'var(--t3)',marginBottom:5,fontWeight:600 }}>PRODUCTO</p>
                <input value={form.producto_nombre} onChange={e=>setForm(f=>({...f,producto_nombre:e.target.value}))} placeholder="Ej: Masajeador de cuello" className="inp"/>
              </div>
              {form.variantes.map((v,i)=>(
                <div key={i}>
                  <p style={{ fontSize:11,color:'var(--t3)',marginBottom:5,fontWeight:600 }}>VARIANTE {String.fromCharCode(65+i)}</p>
                  <input value={v.nombre} onChange={e=>setForm(f=>({...f,variantes:f.variantes.map((x,j)=>j===i?{...x,nombre:e.target.value}:x)}))} placeholder="Nombre" className="inp" style={{ marginBottom:6 }}/>
                  <textarea value={v.descripcion} onChange={e=>setForm(f=>({...f,variantes:f.variantes.map((x,j)=>j===i?{...x,descripcion:e.target.value}:x)}))} placeholder="Descripción del copy o creativo..." rows={2} className="inp"/>
                </div>
              ))}
              <div style={{ display:'flex',gap:8 }}>
                <button onClick={()=>setModal(false)} className="btn btn-ghost" style={{ flex:1,padding:'11px 0',fontSize:14 }}>Cancelar</button>
                <button onClick={crearTest} disabled={saving||!form.nombre} className="btn btn-primary" style={{ flex:2,padding:'11px 0',fontSize:14 }}>{saving?'Creando...':'Crear test'}</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
