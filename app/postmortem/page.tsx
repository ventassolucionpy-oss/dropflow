'use client'
export const dynamic = 'force-dynamic'
import { useState } from 'react'
import Navbar from '@/components/Navbar'

async function callClaude(p:string):Promise<string>{const r=await fetch('/api/claude',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:[{role:'user',content:p}]})});const d=await r.json();return d.text||''}
type Out={diagnostico_principal:string;que_salio_bien:string[];que_fallo:string[];causa_raiz:string;aprendizajes:string[];que_hacer_diferente:string[];proxima_campana:string;metricas_objetivo:string;veredicto:string}

export default function PostmortemPage(){
  const [producto,setProducto]=useState('')
  const [duracion,setDuracion]=useState('')
  const [presupuesto,setPresupuesto]=useState('')
  const [gastoTotal,setGastoTotal]=useState('')
  const [roas,setRoas]=useState('')
  const [conversiones,setConversiones]=useState('')
  const [tasaEntrega,setTasaEntrega]=useState('75')
  const [ctr,setCtr]=useState('')
  const [frecuencia,setFrecuencia]=useState('')
  const [motivo,setMotivo]=useState('')
  const [loading,setLoading]=useState(false)
  const [output,setOutput]=useState<Out|null>(null)

  const analizar=async()=>{
    if(!producto)return;setLoading(true)
    const res=await callClaude(`Sos un media buyer senior con 10 años en Meta Ads para dropshipping COD Paraguay.
Realizá el post-mortem de esta campaña finalizada.

CAMPAÑA:
Producto: ${producto}
Duración: ${duracion||'no especificada'}
Presupuesto diario: $${presupuesto||'no especificado'} USD
Gasto total: $${gastoTotal||'no especificado'} USD
ROAS final: ${roas||'no especificado'}x
Conversiones totales: ${conversiones||'no especificadas'}
Tasa de entrega COD: ${tasaEntrega}%
CTR promedio: ${ctr||'no especificado'}%
Frecuencia final: ${frecuencia||'no especificada'}
Por qué terminó: ${motivo||'no especificado'}

Analizá con ojo crítico qué salió bien, qué falló, la causa raíz real y qué hacer diferente.

Respondé SOLO con JSON:
{"diagnostico_principal":"diagnóstico general en 2 oraciones — brutal y honesto","que_salio_bien":["cosa positiva 1","cosa 2"],"que_fallo":["fallo 1 específico","fallo 2","fallo 3"],"causa_raiz":"la causa raíz real del problema principal — no la superficial","aprendizajes":["aprendizaje accionable 1","aprendizaje 2","aprendizaje 3"],"que_hacer_diferente":["qué cambiar en la próxima campaña 1","cambio 2","cambio 3"],"proxima_campana":"descripción concreta de cómo debería ser la próxima campaña basada en estos aprendizajes","metricas_objetivo":"las métricas objetivo específicas para la próxima campaña","veredicto":"veredicto final: valió la pena / aprendizaje valioso / error evitable — con 1 oración de justificación"}`)
    try{setOutput(JSON.parse(res.replace(/```json|```/g,'').trim()))}catch{alert('Error. Intentá de nuevo.')}
    setLoading(false)
  }

  return(
    <div className="pb-nav"><Navbar/>
    <main style={{maxWidth:520,margin:'0 auto',padding:'1.5rem 1rem'}}>
      <div className="ani-f" style={{marginBottom:'1.25rem'}}>
        <p className="lbl" style={{marginBottom:4}}>Análisis e Inteligencia</p>
        <h1 style={{fontSize:22,fontWeight:700,color:'var(--t1)'}}>Post-mortem de Campaña</h1>
        <p style={{fontSize:13,color:'var(--t2)',marginTop:4}}>Aprendé de cada campaña que terminó. Los mejores media buyers no son los que nunca fallan — son los que aprenden de cada fallo.</p>
      </div>
      <div className="card" style={{padding:'1rem',marginBottom:14}}>
        <div style={{display:'flex',flexDirection:'column',gap:12}}>
          <div>
            <p style={{fontSize:11,color:'var(--t3)',marginBottom:5,fontWeight:600}}>PRODUCTO / CAMPAÑA *</p>
            <input value={producto} onChange={e=>setProducto(e.target.value)} placeholder="Ej: Masajeador de cuello — Campaña Julio" className="inp"/>
          </div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
            <div>
              <p style={{fontSize:11,color:'var(--t3)',marginBottom:5,fontWeight:600}}>DURACIÓN</p>
              <input value={duracion} onChange={e=>setDuracion(e.target.value)} placeholder="14 días" className="inp"/>
            </div>
            <div>
              <p style={{fontSize:11,color:'var(--t3)',marginBottom:5,fontWeight:600}}>PRESUPUESTO/DÍA USD</p>
              <input value={presupuesto} onChange={e=>setPresupuesto(e.target.value)} placeholder="15" className="inp" style={{fontFamily:'monospace'}}/>
            </div>
            <div>
              <p style={{fontSize:11,color:'var(--t3)',marginBottom:5,fontWeight:600}}>GASTO TOTAL USD</p>
              <input value={gastoTotal} onChange={e=>setGastoTotal(e.target.value)} placeholder="210" className="inp" style={{fontFamily:'monospace'}}/>
            </div>
            <div>
              <p style={{fontSize:11,color:'var(--t3)',marginBottom:5,fontWeight:600}}>ROAS FINAL</p>
              <input value={roas} onChange={e=>setRoas(e.target.value)} placeholder="2.1" className="inp" style={{fontFamily:'monospace'}}/>
            </div>
            <div>
              <p style={{fontSize:11,color:'var(--t3)',marginBottom:5,fontWeight:600}}>CONVERSIONES</p>
              <input value={conversiones} onChange={e=>setConversiones(e.target.value)} placeholder="28" className="inp" style={{fontFamily:'monospace'}}/>
            </div>
            <div>
              <p style={{fontSize:11,color:'var(--t3)',marginBottom:5,fontWeight:600}}>CTR %</p>
              <input value={ctr} onChange={e=>setCtr(e.target.value)} placeholder="1.4" className="inp" style={{fontFamily:'monospace'}}/>
            </div>
            <div>
              <p style={{fontSize:11,color:'var(--t3)',marginBottom:5,fontWeight:600}}>FRECUENCIA FINAL</p>
              <input value={frecuencia} onChange={e=>setFrecuencia(e.target.value)} placeholder="2.8" className="inp" style={{fontFamily:'monospace'}}/>
            </div>
            <div>
              <p style={{fontSize:11,color:'var(--t3)',marginBottom:5,fontWeight:600}}>TASA ENTREGA %</p>
              <input value={tasaEntrega} onChange={e=>setTasaEntrega(e.target.value)} placeholder="75" className="inp" style={{fontFamily:'monospace'}}/>
            </div>
          </div>
          <div>
            <p style={{fontSize:11,color:'var(--t3)',marginBottom:5,fontWeight:600}}>¿POR QUÉ TERMINÓ?</p>
            <input value={motivo} onChange={e=>setMotivo(e.target.value)} placeholder="Ej: ROAS cayó, presupuesto agotado, fatiga del creativo..." className="inp"/>
          </div>
        </div>
      </div>
      <button onClick={analizar} disabled={loading||!producto} className="btn btn-primary" style={{width:'100%',padding:'12px',fontSize:14,marginBottom:24}}>
        {loading?'Analizando campaña...':'Generar post-mortem →'}
      </button>
      {output&&(
        <div className="ani-s" style={{display:'flex',flexDirection:'column',gap:12}}>
          <div className="card" style={{padding:'1rem',border:'1px solid var(--brd2)'}}>
            <p className="lbl" style={{marginBottom:6}}>Diagnóstico</p>
            <p style={{fontSize:14,color:'var(--t1)',lineHeight:1.6,marginBottom:10}}>{output.diagnostico_principal}</p>
            <div style={{background:'rgba(124,92,252,.1)',borderRadius:8,padding:'8px 12px'}}>
              <p style={{fontSize:12,color:'var(--vio3)',fontWeight:600}}>Veredicto: {output.veredicto}</p>
            </div>
          </div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
            <div className="card" style={{padding:'1rem'}}>
              <p className="lbl" style={{marginBottom:8}}>Salió bien ✓</p>
              {output.que_salio_bien?.map((x,i)=><p key={i} style={{fontSize:12,color:'var(--good)',marginBottom:5,lineHeight:1.5}}>{x}</p>)}
            </div>
            <div className="card" style={{padding:'1rem'}}>
              <p className="lbl" style={{marginBottom:8}}>Falló ✗</p>
              {output.que_fallo?.map((x,i)=><p key={i} style={{fontSize:12,color:'var(--bad)',marginBottom:5,lineHeight:1.5}}>{x}</p>)}
            </div>
          </div>
          <div className="card" style={{padding:'1rem'}}>
            <p className="lbl" style={{marginBottom:6}}>Causa raíz real</p>
            <p style={{fontSize:13,color:'var(--t1)',lineHeight:1.6,fontStyle:'italic'}}>"{ output.causa_raiz}"</p>
          </div>
          <div className="card" style={{padding:'1rem'}}>
            <p className="lbl" style={{marginBottom:8}}>Aprendizajes accionables</p>
            {output.aprendizajes?.map((a,i)=>(
              <div key={i} style={{display:'flex',gap:8,marginBottom:7}}>
                <span style={{width:20,height:20,borderRadius:5,background:'rgba(124,92,252,.15)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:10,fontWeight:700,color:'var(--vio3)',flexShrink:0}}>{i+1}</span>
                <p style={{fontSize:12,color:'var(--t2)',lineHeight:1.5}}>{a}</p>
              </div>
            ))}
          </div>
          <div className="card-vio" style={{padding:'1rem'}}>
            <p className="lbl" style={{marginBottom:8}}>Próxima campaña</p>
            <p style={{fontSize:13,color:'var(--t1)',lineHeight:1.6,marginBottom:10}}>{output.proxima_campana}</p>
            <div style={{background:'rgba(0,0,0,.3)',borderRadius:8,padding:'8px 12px'}}>
              <p style={{fontSize:11,color:'var(--t3)',marginBottom:3,fontWeight:600}}>MÉTRICAS OBJETIVO</p>
              <p style={{fontSize:12,color:'var(--vio3)'}}>{output.metricas_objetivo}</p>
            </div>
          </div>
        </div>
      )}
    </main></div>
  )
}
