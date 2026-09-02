'use client'
export const dynamic = 'force-dynamic'
import { useState } from 'react'
import Navbar from '@/components/Navbar'

async function callClaude(p:string):Promise<string>{const r=await fetch('/api/claude',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:[{role:'user',content:p}]})});const d=await r.json();return d.text||''}

type Email={asunto:string;preview:string;cuerpo:string;objetivo:string;momento:string}
type Output={nombre_secuencia:string;emails:Email[];tip:string}

const TIPOS=[
  {id:'bienvenida',label:'Bienvenida post-compra',desc:'Después de que el cliente hizo el pedido'},
  {id:'seguimiento',label:'Seguimiento de entrega',desc:'Durante el proceso de envío'},
  {id:'reactivacion',label:'Reactivación (sin compra)',desc:'Lead que se interesó pero no compró'},
  {id:'review',label:'Pedir reseña/testimonio',desc:'Después de la entrega exitosa'},
]

export default function EmailFlowsPage(){
  const [tipo,setTipo]=useState('bienvenida')
  const [producto,setProducto]=useState('')
  const [loading,setLoading]=useState(false)
  const [output,setOutput]=useState<Output|null>(null)
  const [copiado,setCopiado]=useState<string|null>(null)
  const [expandido,setExpandido]=useState<number|null>(null)

  const generar=async()=>{
    if(!producto)return;setLoading(true)
    const label=TIPOS.find(t=>t.id===tipo)?.label||tipo
    const res=await callClaude(`Sos experto en email marketing para e-commerce COD en Paraguay.
Generá una secuencia de emails para: "${label}"
PRODUCTO: ${producto}
MERCADO: Paraguay, compradores COD que pagan en efectivo al recibir

REGLAS:
- Asuntos cortos (máx 50 chars) — sin emojis en exceso
- Tono amigable pero directo — no corporativo
- 2-3 emails máx por secuencia
- Mencionar el método COD cuando sea relevante
- Llamados a la acción claros y específicos

Respondé SOLO con JSON:
{"nombre_secuencia":"nombre","emails":[{"asunto":"asunto del email","preview":"texto preview (45 chars)","cuerpo":"cuerpo completo del email","objetivo":"qué logra","momento":"cuándo enviarlo"}],"tip":"consejo clave para esta secuencia"}`)
    try{const c=res.replace(/```json|```/g,'').trim();setOutput(JSON.parse(c))}catch{alert('Error. Intentá de nuevo.')}
    setLoading(false)
  }

  const copiar=(key:string,text:string)=>{navigator.clipboard.writeText(text);setCopiado(key);setTimeout(()=>setCopiado(null),2000)}

  return(
    <div className="pb-nav"><Navbar/>
    <main style={{maxWidth:520,margin:'0 auto',padding:'1.5rem 1rem'}}>
      <div className="ani-f" style={{marginBottom:'1.25rem'}}>
        <p className="lbl" style={{marginBottom:4}}>Ventas y Conversión</p>
        <h1 style={{fontSize:22,fontWeight:700,color:'var(--t1)'}}>Email Flows</h1>
        <p style={{fontSize:13,color:'var(--t2)',marginTop:4}}>Secuencias de email para cada etapa del cliente — post-compra, seguimiento y reactivación.</p>
      </div>
      <div className="card" style={{padding:'1rem',marginBottom:14}}>
        <p style={{fontSize:11,color:'var(--t3)',marginBottom:8,fontWeight:600}}>TIPO DE SECUENCIA</p>
        <div style={{display:'flex',flexDirection:'column',gap:6,marginBottom:12}}>
          {TIPOS.map(t=>(
            <button key={t.id} onClick={()=>setTipo(t.id)} style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'10px 12px',borderRadius:10,border:`1px solid ${tipo===t.id?'rgba(124,92,252,.35)':'var(--brd)'}`,background:tipo===t.id?'rgba(124,92,252,.1)':'transparent',cursor:'pointer',fontFamily:'inherit'}}>
              <div style={{textAlign:'left'}}><p style={{fontSize:13,fontWeight:600,color:tipo===t.id?'var(--vio3)':'var(--t1)'}}>{t.label}</p><p style={{fontSize:11,color:'var(--t3)'}}>{t.desc}</p></div>
              {tipo===t.id&&<span style={{width:6,height:6,borderRadius:'50%',background:'var(--vio)',flexShrink:0}}/>}
            </button>
          ))}
        </div>
        <p style={{fontSize:11,color:'var(--t3)',marginBottom:5,fontWeight:600}}>PRODUCTO *</p>
        <input value={producto} onChange={e=>setProducto(e.target.value)} placeholder="Ej: Masajeador de cuello" className="inp"/>
      </div>
      <button onClick={generar} disabled={loading||!producto} className="btn btn-primary" style={{width:'100%',padding:'12px',fontSize:14,marginBottom:24}}>
        {loading?'Generando secuencia...':'Generar secuencia de emails →'}
      </button>
      {output&&(
        <div className="ani-s">
          <div className="card-vio" style={{padding:'1rem',marginBottom:12}}><p style={{fontWeight:700,color:'var(--t1)'}}>{output.nombre_secuencia}</p></div>
          {output.emails?.map((e,i)=>(
            <div key={i} className="card" style={{marginBottom:10,padding:'1rem'}}>
              <div onClick={()=>setExpandido(expandido===i?null:i)} style={{cursor:'pointer'}}>
                <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:4}}>
                  <p style={{fontWeight:700,color:'var(--t1)',fontSize:14}}>Email {i+1}</p>
                  <span style={{fontSize:10,color:'var(--t3)'}}>↕ {expandido===i?'ocultar':'ver'}</span>
                </div>
                <p style={{fontSize:12,color:'var(--vio3)',fontWeight:600,marginBottom:2}}>Asunto: {e.asunto}</p>
                <p style={{fontSize:11,color:'var(--t3)'}}>Preview: "{e.preview}"</p>
                <p style={{fontSize:11,color:'var(--t3)',marginTop:4}}>Enviar: {e.momento}</p>
              </div>
              {expandido===i&&(
                <div style={{marginTop:12,borderTop:'1px solid var(--brd)',paddingTop:12}}>
                  <div className="cblock" style={{marginBottom:10,whiteSpace:'pre-wrap',fontSize:13}}>{e.cuerpo}</div>
                  <p style={{fontSize:11,color:'var(--vio3)',marginBottom:8}}>Objetivo: {e.objetivo}</p>
                  <button onClick={()=>copiar(`e${i}`,`Asunto: ${e.asunto}\n\n${e.cuerpo}`)} className="btn btn-ghost" style={{width:'100%',padding:'7px',fontSize:12}}>
                    {copiado===`e${i}`?'✓ Copiado':'Copiar email completo'}
                  </button>
                </div>
              )}
            </div>
          ))}
          {output.tip&&<div style={{background:'rgba(251,191,36,.07)',border:'1px solid rgba(251,191,36,.2)',borderRadius:12,padding:'12px 14px',marginTop:4}}><p style={{fontSize:12,color:'var(--warn)'}}>💡 {output.tip}</p></div>}
        </div>
      )}
    </main></div>
  )
}
