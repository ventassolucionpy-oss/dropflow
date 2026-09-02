'use client'
export const dynamic = 'force-dynamic'
import { useState } from 'react'
import Navbar from '@/components/Navbar'

async function callClaude(p:string):Promise<string>{const r=await fetch('/api/claude',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:[{role:'user',content:p}]})});const d=await r.json();return d.text||''}
type Out={puntuacion:number;veredicto:'lanzar'|'revisar'|'descartar';resumen:string;fortalezas:string[];riesgos:string[];precio_ideal_py:string;precio_tachado:string;margen_estimado:string;angulos_copy:string[];palabras_busqueda:string[];decision_final:string}

export default function SourcingPage(){
  const [nombre,setNombre]=useState('')
  const [costoDropi,setCostoDropi]=useState('')
  const [descripcion,setDescripcion]=useState('')
  const [categoria,setCategoria]=useState('')
  const [disponibilidad,setDisponibilidad]=useState('disponible')
  const [loading,setLoading]=useState(false)
  const [output,setOutput]=useState<Out|null>(null)

  const analizar=async()=>{
    if(!nombre||!costoDropi)return;setLoading(true)
    const res=await callClaude(`Sos experto evaluador de productos para dropshipping COD en Paraguay con 10 años de experiencia.

Evaluá si este producto de Dropi vale la pena activar y vender:

NOMBRE: ${nombre}
COSTO EN DROPI: Gs. ${costoDropi}
DESCRIPCIÓN: ${descripcion||'no proporcionada'}
CATEGORÍA: ${categoria||'general'}
DISPONIBILIDAD: ${disponibilidad}

Criterios de evaluación para Paraguay COD:
- Margen mínimo viable: 40% (para cubrir ads + 25% de rechazos)
- Precio ideal de venta: Gs. 90.000 – 250.000 (sweetspot COD)
- ¿Se puede vender impulsivamente? (COD no funciona con productos de alta consideración)
- ¿El beneficio es obvio sin explicación? 
- ¿Funciona bien sin demo en video? (mejor si lo hace)
- ¿Tiene saturación en Paraguay?

Respondé SOLO con JSON:
{"puntuacion":75,"veredicto":"lanzar","resumen":"diagnóstico en 2 oraciones","fortalezas":["fortaleza 1","fortaleza 2","fortaleza 3"],"riesgos":["riesgo 1","riesgo 2"],"precio_ideal_py":"Gs. XXX.XXX","precio_tachado":"Gs. XXX.XXX","margen_estimado":"XX% — $X.XX USD por venta","angulos_copy":["ángulo 1 que más convierte para este producto","ángulo 2","ángulo 3"],"palabras_busqueda":["palabra clave 1 para la campaña","palabra 2","palabra 3"],"decision_final":"qué hacer exactamente: activar ya / esperar X / descartar porque X"}`)
    try{setOutput(JSON.parse(res.replace(/```json|```/g,'').trim()))}catch{alert('Error. Intentá de nuevo.')}
    setLoading(false)
  }

  const VEREDCTO_CFG={lanzar:{label:'✓ Lanzar',c:'var(--good)',bg:'rgba(52,211,153,.08)',bc:'rgba(52,211,153,.2)'},revisar:{label:'⚠ Revisar',c:'var(--warn)',bg:'rgba(251,191,36,.08)',bc:'rgba(251,191,36,.2)'},descartar:{label:'✗ Descartar',c:'var(--bad)',bg:'rgba(248,113,113,.08)',bc:'rgba(248,113,113,.2)'}}

  return(
    <div className="pb-nav"><Navbar/>
    <main style={{maxWidth:520,margin:'0 auto',padding:'1.5rem 1rem'}}>
      <div className="ani-f" style={{marginBottom:'1.25rem'}}>
        <p className="lbl" style={{marginBottom:4}}>Producto</p>
        <h1 style={{fontSize:22,fontWeight:700,color:'var(--t1)'}}>Evaluador Dropi</h1>
        <p style={{fontSize:13,color:'var(--t2)',marginTop:4}}>Antes de activar un producto en Dropi, pasalo por este análisis. La IA evalúa viabilidad, precio ideal y ángulos de copy en segundos.</p>
      </div>
      <div className="card" style={{padding:'1rem',marginBottom:14}}>
        <div style={{display:'flex',flexDirection:'column',gap:12}}>
          <div>
            <p style={{fontSize:11,color:'var(--t3)',marginBottom:5,fontWeight:600}}>NOMBRE DEL PRODUCTO EN DROPI *</p>
            <input value={nombre} onChange={e=>setNombre(e.target.value)} placeholder="Ej: Masajeador cervical eléctrico con calor" className="inp"/>
          </div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
            <div>
              <p style={{fontSize:11,color:'var(--t3)',marginBottom:5,fontWeight:600}}>COSTO DROPI (Gs.) *</p>
              <input value={costoDropi} onChange={e=>setCostoDropi(e.target.value)} placeholder="68.000" className="inp" style={{fontFamily:'monospace'}}/>
            </div>
            <div>
              <p style={{fontSize:11,color:'var(--t3)',marginBottom:5,fontWeight:600}}>CATEGORÍA</p>
              <input value={categoria} onChange={e=>setCategoria(e.target.value)} placeholder="Salud y bienestar" className="inp"/>
            </div>
          </div>
          <div>
            <p style={{fontSize:11,color:'var(--t3)',marginBottom:5,fontWeight:600}}>DESCRIPCIÓN (lo que dice Dropi)</p>
            <textarea value={descripcion} onChange={e=>setDescripcion(e.target.value)} placeholder="Pegá la descripción del producto de Dropi..." rows={3} className="inp"/>
          </div>
          <div>
            <p style={{fontSize:11,color:'var(--t3)',marginBottom:5,fontWeight:600}}>DISPONIBILIDAD</p>
            <div style={{display:'flex',gap:6}}>
              {['disponible','stock limitado','agotado'].map(d=>(
                <button key={d} onClick={()=>setDisponibilidad(d)} className="btn btn-ghost" style={{
                  flex:1,padding:'7px 4px',fontSize:11,fontWeight:600,
                  background:disponibilidad===d?'rgba(124,92,252,.15)':'transparent',
                  color:disponibilidad===d?'var(--vio3)':'var(--t3)',
                  borderColor:disponibilidad===d?'rgba(124,92,252,.35)':'var(--brd2)',
                }}>{d}</button>
              ))}
            </div>
          </div>
        </div>
      </div>
      <button onClick={analizar} disabled={loading||!nombre||!costoDropi} className="btn btn-primary" style={{width:'100%',padding:'12px',fontSize:14,marginBottom:24}}>
        {loading?'Evaluando producto...':'Evaluar con IA →'}
      </button>
      {output&&(()=>{
        const vc=VEREDCTO_CFG[output.veredicto]
        return(
          <div className="ani-s" style={{display:'flex',flexDirection:'column',gap:12}}>
            <div style={{background:vc.bg,border:`1px solid ${vc.bc}`,borderRadius:14,padding:'1rem',display:'flex',gap:14,alignItems:'center'}}>
              <div style={{textAlign:'center',flexShrink:0}}>
                <p style={{fontSize:32,fontWeight:700,color:vc.c}}>{output.puntuacion}</p>
                <p style={{fontSize:9,color:'var(--t3)'}}>/ 100</p>
              </div>
              <div>
                <p style={{fontWeight:800,color:vc.c,fontSize:16,marginBottom:4}}>{vc.label}</p>
                <p style={{fontSize:12,color:'var(--t2)',lineHeight:1.5}}>{output.resumen}</p>
              </div>
            </div>
            <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:8}}>
              {[
                {l:'Precio ideal',v:output.precio_ideal_py,c:'var(--good)'},
                {l:'Precio tachado',v:output.precio_tachado,c:'var(--t2)'},
                {l:'Margen',v:output.margen_estimado?.split('—')[0]?.trim(),c:'var(--vio3)'},
              ].map(s=>(
                <div key={s.l} className="card" style={{padding:'10px',textAlign:'center'}}>
                  <p style={{fontSize:12,fontWeight:700,color:s.c}}>{s.v}</p>
                  <p style={{fontSize:9,color:'var(--t3)',marginTop:2}}>{s.l}</p>
                </div>
              ))}
            </div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
              <div className="card" style={{padding:'1rem'}}>
                <p className="lbl" style={{marginBottom:8}}>Fortalezas ✓</p>
                {output.fortalezas?.map((f,i)=><p key={i} style={{fontSize:12,color:'var(--good)',marginBottom:5,lineHeight:1.4}}>{f}</p>)}
              </div>
              <div className="card" style={{padding:'1rem'}}>
                <p className="lbl" style={{marginBottom:8}}>Riesgos ✗</p>
                {output.riesgos?.map((r,i)=><p key={i} style={{fontSize:12,color:'var(--bad)',marginBottom:5,lineHeight:1.4}}>{r}</p>)}
              </div>
            </div>
            <div className="card" style={{padding:'1rem'}}>
              <p className="lbl" style={{marginBottom:8}}>Ángulos de copy sugeridos</p>
              {output.angulos_copy?.map((a,i)=>(
                <div key={i} style={{display:'flex',gap:8,marginBottom:6}}>
                  <span style={{width:18,height:18,borderRadius:4,background:'rgba(124,92,252,.15)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:9,fontWeight:700,color:'var(--vio3)',flexShrink:0}}>{i+1}</span>
                  <p style={{fontSize:12,color:'var(--t2)'}}>{a}</p>
                </div>
              ))}
            </div>
            <div className="card" style={{padding:'1rem'}}>
              <p className="lbl" style={{marginBottom:6}}>Palabras para la campaña</p>
              <div style={{display:'flex',flexWrap:'wrap',gap:6}}>
                {output.palabras_busqueda?.map((p,i)=><span key={i} className="tag tag-dim">{p}</span>)}
              </div>
            </div>
            <div style={{background:'rgba(124,92,252,.08)',border:'1px solid rgba(124,92,252,.25)',borderRadius:12,padding:'12px 14px'}}>
              <p style={{fontSize:11,fontWeight:700,color:'var(--vio3)',marginBottom:6}}>Decisión final</p>
              <p style={{fontSize:13,color:'var(--t1)',lineHeight:1.6}}>{output.decision_final}</p>
            </div>
          </div>
        )
      })()}
    </main></div>
  )
}
