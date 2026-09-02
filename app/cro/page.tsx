'use client'
export const dynamic = 'force-dynamic'
import { useState } from 'react'
import Navbar from '@/components/Navbar'

async function callClaude(p:string):Promise<string>{const r=await fetch('/api/claude',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:[{role:'user',content:p}]})});const d=await r.json();return d.text||''}

type CROOut={diagnostico:string;puntuacion_actual:number;mejoras:{prioridad:number;elemento:string;problema:string;solucion:string;impacto:string;como_implementar:string}[];copy_headline:string;copy_subheadline:string;elementos_confianza:string[];cta_ideal:string;estructura_ideal:string}

export default function CROPage(){
  const [producto,setProducto]=useState('')
  const [precio,setPrecio]=useState('')
  const [descripcionActual,setDescripcionActual]=useState('')
  const [problemasPrinc,setProblemasPrinc]=useState('')
  const [loading,setLoading]=useState(false)
  const [output,setOutput]=useState<CROOut|null>(null)

  const analizar=async()=>{
    if(!producto)return;setLoading(true)
    const res=await callClaude(`Sos experto en CRO (Conversion Rate Optimization) para landing pages de dropshipping COD en Paraguay.
PRODUCTO: ${producto}
PRECIO: Gs. ${precio||'a definir'}
DESCRIPCIÓN ACTUAL: ${descripcionActual||'no proporcionada'}
PROBLEMAS DETECTADOS: ${problemasPrinc||'no especificados'}

Contexto crítico:
- Compradores Paraguay COD: desconfían de comprar online, tienen miedo al fraude
- El precio tachado + "pagás al recibir" son los 2 elementos más importantes
- La landing/descripción en Dropi compite con la foto y el video del anuncio
- Velocidad de decisión: tienen máximo 30 segundos antes de cerrar

Analizá y dá recomendaciones concretas. Respondé SOLO con JSON:
{"diagnostico":"diagnóstico en 2 oraciones de los problemas principales","puntuacion_actual":60,"mejoras":[{"prioridad":1,"elemento":"headline","problema":"el problema específico","solucion":"la solución exacta","impacto":"qué mejora en conversión","como_implementar":"pasos concretos"}],"copy_headline":"el headline ideal para este producto en Paraguay","copy_subheadline":"subheadline de apoyo","elementos_confianza":["elemento 1 que genera confianza COD","elemento 2","elemento 3"],"cta_ideal":"texto exacto del botón CTA","estructura_ideal":"estructura ideal de la página en orden"}`)
    try{setOutput(JSON.parse(res.replace(/```json|```/g,'').trim()))}catch{alert('Error. Intentá de nuevo.')}
    setLoading(false)
  }

  const IMPACTO_C:Record<string,string>={'alto':'var(--good)','medio':'var(--warn)','bajo':'var(--t3)'}

  return(
    <div className="pb-nav"><Navbar/>
    <main style={{maxWidth:520,margin:'0 auto',padding:'1.5rem 1rem'}}>
      <div className="ani-f" style={{marginBottom:'1.25rem'}}>
        <p className="lbl" style={{marginBottom:4}}>Ventas y Conversión</p>
        <h1 style={{fontSize:22,fontWeight:700,color:'var(--t1)'}}>CRO — Landing Page</h1>
        <p style={{fontSize:13,color:'var(--t2)',marginTop:4}}>Optimizar la descripción y página del producto en Dropi para convertir más visitantes en compradores COD.</p>
      </div>
      <div className="card" style={{padding:'1rem',marginBottom:14}}>
        <div style={{display:'flex',flexDirection:'column',gap:12}}>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
            <div>
              <p style={{fontSize:11,color:'var(--t3)',marginBottom:5,fontWeight:600}}>PRODUCTO *</p>
              <input value={producto} onChange={e=>setProducto(e.target.value)} placeholder="Masajeador de cuello" className="inp"/>
            </div>
            <div>
              <p style={{fontSize:11,color:'var(--t3)',marginBottom:5,fontWeight:600}}>PRECIO Gs.</p>
              <input value={precio} onChange={e=>setPrecio(e.target.value)} placeholder="150.000" className="inp" style={{fontFamily:'monospace'}}/>
            </div>
          </div>
          <div>
            <p style={{fontSize:11,color:'var(--t3)',marginBottom:5,fontWeight:600}}>DESCRIPCIÓN ACTUAL (opcional)</p>
            <textarea value={descripcionActual} onChange={e=>setDescripcionActual(e.target.value)} placeholder="Pegá la descripción actual del producto en Dropi..." rows={3} className="inp"/>
          </div>
          <div>
            <p style={{fontSize:11,color:'var(--t3)',marginBottom:5,fontWeight:600}}>PROBLEMAS QUE NOTÁS (opcional)</p>
            <input value={problemasPrinc} onChange={e=>setProblemasPrinc(e.target.value)} placeholder="Ej: mucho tráfico pero pocas órdenes..." className="inp"/>
          </div>
        </div>
      </div>
      <button onClick={analizar} disabled={loading||!producto} className="btn btn-primary" style={{width:'100%',padding:'12px',fontSize:14,marginBottom:24}}>
        {loading?'Analizando página...':'Analizar y optimizar →'}
      </button>
      {output&&(
        <div className="ani-s" style={{display:'flex',flexDirection:'column',gap:12}}>
          <div className="card" style={{padding:'1rem',display:'flex',gap:14,alignItems:'center',background:'rgba(0,0,0,.3)'}}>
            <div style={{textAlign:'center',flexShrink:0}}>
              <p style={{fontSize:32,fontWeight:700,color:output.puntuacion_actual>=70?'var(--good)':output.puntuacion_actual>=50?'var(--warn)':'var(--bad)'}}>{output.puntuacion_actual}</p>
              <p style={{fontSize:10,color:'var(--t3)'}}>/ 100</p>
            </div>
            <p style={{fontSize:13,color:'var(--t2)',lineHeight:1.6}}>{output.diagnostico}</p>
          </div>
          <div className="card-vio" style={{padding:'1rem'}}>
            <p className="lbl" style={{marginBottom:8}}>Copy ideal</p>
            <p style={{fontSize:16,fontWeight:700,color:'var(--t1)',marginBottom:4}}>{output.copy_headline}</p>
            <p style={{fontSize:13,color:'var(--t2)',marginBottom:10}}>{output.copy_subheadline}</p>
            <div style={{background:'rgba(124,92,252,.15)',borderRadius:8,padding:'8px 14px',display:'inline-block'}}>
              <p style={{fontSize:13,fontWeight:700,color:'var(--vio3)'}}>→ {output.cta_ideal}</p>
            </div>
          </div>
          {output.elementos_confianza?.length>0&&(
            <div className="card" style={{padding:'1rem'}}>
              <p className="lbl" style={{marginBottom:8}}>Elementos de confianza para COD</p>
              {output.elementos_confianza.map((e,i)=>(
                <div key={i} style={{display:'flex',gap:8,marginBottom:6}}>
                  <span style={{color:'var(--good)',flexShrink:0}}>✓</span>
                  <p style={{fontSize:13,color:'var(--t2)'}}>{e}</p>
                </div>
              ))}
            </div>
          )}
          <div className="card" style={{padding:'1rem'}}>
            <p className="lbl" style={{marginBottom:10}}>Mejoras por prioridad</p>
            {output.mejoras?.map((m,i)=>(
              <div key={i} style={{marginBottom:12,paddingBottom:12,borderBottom:i<output.mejoras.length-1?'1px solid var(--brd)':'none'}}>
                <div style={{display:'flex',justifyContent:'space-between',marginBottom:6}}>
                  <div style={{display:'flex',gap:8,alignItems:'center'}}>
                    <span style={{width:20,height:20,borderRadius:5,background:'rgba(124,92,252,.15)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:10,fontWeight:700,color:'var(--vio3)',flexShrink:0}}>#{m.prioridad}</span>
                    <p style={{fontWeight:700,fontSize:13,color:'var(--t1)'}}>{m.elemento}</p>
                  </div>
                  <span style={{fontSize:10,color:IMPACTO_C[m.impacto?.toLowerCase()]||'var(--t3)',fontWeight:600}}>Impacto: {m.impacto}</span>
                </div>
                <p style={{fontSize:12,color:'var(--bad)',marginBottom:4}}>✗ {m.problema}</p>
                <p style={{fontSize:12,color:'var(--good)',marginBottom:6}}>✓ {m.solucion}</p>
                <div style={{background:'rgba(0,0,0,.25)',borderRadius:8,padding:'8px 10px'}}>
                  <p style={{fontSize:11,color:'var(--t3)',marginBottom:3,fontWeight:600}}>CÓMO IMPLEMENTAR</p>
                  <p style={{fontSize:12,color:'var(--t2)'}}>{m.como_implementar}</p>
                </div>
              </div>
            ))}
          </div>
          {output.estructura_ideal&&(
            <div className="card" style={{padding:'1rem'}}>
              <p className="lbl" style={{marginBottom:8}}>Estructura ideal de la página</p>
              <p style={{fontSize:13,color:'var(--t2)',lineHeight:1.7}}>{output.estructura_ideal}</p>
            </div>
          )}
        </div>
      )}
    </main></div>
  )
}
