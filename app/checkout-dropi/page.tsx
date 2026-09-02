'use client'
export const dynamic = 'force-dynamic'
import { useState } from 'react'
import Navbar from '@/components/Navbar'

async function callClaude(p:string):Promise<string>{const r=await fetch('/api/claude',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:[{role:'user',content:p}]})});const d=await r.json();return d.text||''}
type Out={titulo_producto:string;descripcion_corta:string;descripcion_larga:string;bullet_points:string[];garantia:string;urgencia:string;faq:string[];consejo_fotos:string;consejo_precio_tachado:string}

export default function CheckoutDropiPage(){
  const [producto,setProducto]=useState('')
  const [beneficio,setBeneficio]=useState('')
  const [precio,setPrecio]=useState('')
  const [precioTachado,setPrecioTachado]=useState('')
  const [loading,setLoading]=useState(false)
  const [output,setOutput]=useState<Out|null>(null)
  const [copiado,setCopiado]=useState<string|null>(null)

  const generar=async()=>{
    if(!producto||!beneficio)return;setLoading(true)
    const res=await callClaude(`Sos experto en optimizar páginas de producto en Dropi para dropshipping COD Paraguay.
PRODUCTO: ${producto}
BENEFICIO PRINCIPAL: ${beneficio}
PRECIO: Gs. ${precio||'a definir'}
PRECIO TACHADO: ${precioTachado?`Gs. ${precioTachado}`:'no definido'}

Creá todos los textos optimizados para la página del producto en Dropi.
El objetivo: máxima conversión COD. El cliente NO paga por adelantado — eso hay que aprovecharlo.

Respondé SOLO con JSON:
{"titulo_producto":"título optimizado para el producto (max 60 chars)","descripcion_corta":"descripción de 2-3 líneas para el snippet/preview","descripcion_larga":"descripción completa con formato — puede incluir saltos de línea","bullet_points":["✓ beneficio 1 específico","✓ beneficio 2","✓ beneficio 3","✓ beneficio 4","✓ beneficio 5"],"garantia":"texto de garantía/política de devolución que reduce el miedo al fraude","urgencia":"texto de urgencia/escasez creíble","faq":["Pregunta frecuente 1: respuesta","Pregunta 2: respuesta","Pregunta 3: respuesta"],"consejo_fotos":"qué tipo de fotos agregar para maximizar conversión","consejo_precio_tachado":"cómo usar el precio tachado estratégicamente"}`)
    try{setOutput(JSON.parse(res.replace(/```json|```/g,'').trim()))}catch{alert('Error. Intentá de nuevo.')}
    setLoading(false)
  }

  const copiar=(k:string,t:string)=>{navigator.clipboard.writeText(t);setCopiado(k);setTimeout(()=>setCopiado(null),2000)}

  return(
    <div className="pb-nav"><Navbar/>
    <main style={{maxWidth:520,margin:'0 auto',padding:'1.5rem 1rem'}}>
      <div className="ani-f" style={{marginBottom:'1.25rem'}}>
        <p className="lbl" style={{marginBottom:4}}>Producto</p>
        <h1 style={{fontSize:22,fontWeight:700,color:'var(--t1)'}}>Checkout Dropi</h1>
        <p style={{fontSize:13,color:'var(--t2)',marginTop:4}}>Optimizar el título, descripción y elementos de confianza de tu producto en Dropi para máxima conversión COD.</p>
      </div>
      <div className="card" style={{padding:'1rem',marginBottom:14}}>
        <div style={{display:'flex',flexDirection:'column',gap:12}}>
          <div>
            <p style={{fontSize:11,color:'var(--t3)',marginBottom:5,fontWeight:600}}>PRODUCTO *</p>
            <input value={producto} onChange={e=>setProducto(e.target.value)} placeholder="Masajeador eléctrico de cuello y hombros" className="inp"/>
          </div>
          <div>
            <p style={{fontSize:11,color:'var(--t3)',marginBottom:5,fontWeight:600}}>BENEFICIO PRINCIPAL *</p>
            <input value={beneficio} onChange={e=>setBeneficio(e.target.value)} placeholder="Alivia el dolor de cuello en minutos" className="inp"/>
          </div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
            <div>
              <p style={{fontSize:11,color:'var(--t3)',marginBottom:5,fontWeight:600}}>PRECIO Gs.</p>
              <input value={precio} onChange={e=>setPrecio(e.target.value)} placeholder="150.000" className="inp" style={{fontFamily:'monospace'}}/>
            </div>
            <div>
              <p style={{fontSize:11,color:'var(--t3)',marginBottom:5,fontWeight:600}}>PRECIO TACHADO Gs.</p>
              <input value={precioTachado} onChange={e=>setPrecioTachado(e.target.value)} placeholder="220.000" className="inp" style={{fontFamily:'monospace'}}/>
            </div>
          </div>
        </div>
      </div>
      <button onClick={generar} disabled={loading||!producto||!beneficio} className="btn btn-primary" style={{width:'100%',padding:'12px',fontSize:14,marginBottom:24}}>
        {loading?'Optimizando checkout...':'Optimizar página en Dropi →'}
      </button>
      {output&&(
        <div className="ani-s" style={{display:'flex',flexDirection:'column',gap:10}}>
          {[
            {lbl:'TÍTULO DEL PRODUCTO',key:'titulo',text:output.titulo_producto},
            {lbl:'DESCRIPCIÓN CORTA',key:'dcorta',text:output.descripcion_corta},
          ].map(({lbl,key,text})=>(
            <div key={key} className="card" style={{padding:'1rem'}}>
              <p className="lbl" style={{marginBottom:8}}>{lbl}</p>
              <div className="cblock" style={{marginBottom:8}}>{text}</div>
              <button onClick={()=>copiar(key,text)} className="btn btn-ghost" style={{width:'100%',padding:'7px',fontSize:12}}>{copiado===key?'✓ Copiado':'Copiar'}</button>
            </div>
          ))}
          <div className="card" style={{padding:'1rem'}}>
            <p className="lbl" style={{marginBottom:8}}>DESCRIPCIÓN LARGA</p>
            <div className="cblock" style={{marginBottom:8,whiteSpace:'pre-wrap',fontSize:13}}>{output.descripcion_larga}</div>
            <button onClick={()=>copiar('dl',output.descripcion_larga)} className="btn btn-ghost" style={{width:'100%',padding:'7px',fontSize:12}}>{copiado==='dl'?'✓ Copiado':'Copiar'}</button>
          </div>
          <div className="card" style={{padding:'1rem'}}>
            <p className="lbl" style={{marginBottom:8}}>BULLET POINTS</p>
            <div className="cblock" style={{marginBottom:8}}>{output.bullet_points?.join('\n')}</div>
            <button onClick={()=>copiar('bp',output.bullet_points?.join('\n'))} className="btn btn-ghost" style={{width:'100%',padding:'7px',fontSize:12}}>{copiado==='bp'?'✓ Copiado':'Copiar'}</button>
          </div>
          {[
            {lbl:'GARANTÍA / POLÍTICA',key:'gar',text:output.garantia},
            {lbl:'URGENCIA / ESCASEZ',key:'urg',text:output.urgencia},
          ].map(({lbl,key,text})=>(
            <div key={key} className="card" style={{padding:'1rem'}}>
              <p className="lbl" style={{marginBottom:8}}>{lbl}</p>
              <div className="cblock" style={{marginBottom:8}}>{text}</div>
              <button onClick={()=>copiar(key,text)} className="btn btn-ghost" style={{width:'100%',padding:'7px',fontSize:12}}>{copiado===key?'✓ Copiado':'Copiar'}</button>
            </div>
          ))}
          {output.faq?.length>0&&(
            <div className="card" style={{padding:'1rem'}}>
              <p className="lbl" style={{marginBottom:8}}>FAQ (preguntas frecuentes)</p>
              {output.faq.map((q,i)=><p key={i} style={{fontSize:12,color:'var(--t2)',marginBottom:8,lineHeight:1.5}}>{q}</p>)}
              <button onClick={()=>copiar('faq',output.faq.join('\n\n'))} className="btn btn-ghost" style={{width:'100%',padding:'7px',fontSize:12}}>{copiado==='faq'?'✓ Copiado':'Copiar FAQ'}</button>
            </div>
          )}
          <div style={{background:'rgba(251,191,36,.07)',border:'1px solid rgba(251,191,36,.2)',borderRadius:12,padding:'12px 14px'}}>
            <p style={{fontSize:11,fontWeight:700,color:'var(--warn)',marginBottom:6}}>💡 Fotos</p>
            <p style={{fontSize:12,color:'var(--t2)'}}>{output.consejo_fotos}</p>
          </div>
          <div style={{background:'rgba(52,211,153,.07)',border:'1px solid rgba(52,211,153,.2)',borderRadius:12,padding:'12px 14px'}}>
            <p style={{fontSize:11,fontWeight:700,color:'var(--good)',marginBottom:6}}>💰 Precio tachado</p>
            <p style={{fontSize:12,color:'var(--t2)'}}>{output.consejo_precio_tachado}</p>
          </div>
        </div>
      )}
    </main></div>
  )
}
