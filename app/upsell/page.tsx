'use client'
export const dynamic = 'force-dynamic'
import { useState } from 'react'
import Navbar from '@/components/Navbar'

async function callClaude(p:string):Promise<string>{const r=await fetch('/api/claude',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:[{role:'user',content:p}]})});const d=await r.json();return d.text||''}

type UpsellOut={estrategia_principal:string;upsells:{nombre:string;precio_sugerido:string;copy_oferta:string;momento:string;razon:string}[];bundles:{nombre:string;productos:string;precio_bundle:string;ahorro:string;copy:string}[];copy_post_compra:string;impacto_estimado:string}

export default function UpsellPage(){
  const [producto,setProducto]=useState('')
  const [precio,setPrecio]=useState('')
  const [loading,setLoading]=useState(false)
  const [output,setOutput]=useState<UpsellOut|null>(null)
  const [copiado,setCopiado]=useState<string|null>(null)

  const generar=async()=>{
    if(!producto)return;setLoading(true)
    const res=await callClaude(`Sos experto en e-commerce COD Paraguay con foco en aumentar el ticket promedio.
Producto principal: "${producto}" — Precio: Gs. ${precio||'a definir'}

Generá estrategias de upsell y bundle ESPECÍFICAS para dropshipping COD en Paraguay.
Considerá: cliente ya compró o está a punto de comprar, paga en efectivo al recibir.

Respondé SOLO con JSON:
{"estrategia_principal":"cuál es la mejor estrategia para este producto y por qué","upsells":[{"nombre":"nombre del upsell","precio_sugerido":"precio en Gs","copy_oferta":"copy exacto para ofrecer el upsell","momento":"cuándo hacer el upsell","razon":"por qué este upsell funciona con este producto"}],"bundles":[{"nombre":"nombre del bundle","productos":"qué incluye","precio_bundle":"precio total Gs","ahorro":"cuánto ahorra vs comprar por separado","copy":"copy para presentar el bundle"}],"copy_post_compra":"mensaje post-compra para hacer upsell por WhatsApp","impacto_estimado":"si el 30% acepta el upsell, qué impacto tiene en el ingreso mensual"}`)
    try{setOutput(JSON.parse(res.replace(/```json|```/g,'').trim()))}catch{alert('Error. Intentá de nuevo.')}
    setLoading(false)
  }

  const copiar=(k:string,t:string)=>{navigator.clipboard.writeText(t);setCopiado(k);setTimeout(()=>setCopiado(null),2000)}

  return(
    <div className="pb-nav"><Navbar/>
    <main style={{maxWidth:520,margin:'0 auto',padding:'1.5rem 1rem'}}>
      <div className="ani-f" style={{marginBottom:'1.25rem'}}>
        <p className="lbl" style={{marginBottom:4}}>Producto</p>
        <h1 style={{fontSize:22,fontWeight:700,color:'var(--t1)'}}>Upsell & Bundles</h1>
        <p style={{fontSize:13,color:'var(--t2)',marginTop:4}}>Aumentar el ticket promedio COD es la forma más fácil de llegar a $3k/mes sin gastar más en ads. Un 30% de upsell acceptance puede sumar $300-500 USD más por mes.</p>
      </div>
      <div className="card" style={{padding:'1rem',marginBottom:14}}>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
          <div>
            <p style={{fontSize:11,color:'var(--t3)',marginBottom:5,fontWeight:600}}>PRODUCTO PRINCIPAL *</p>
            <input value={producto} onChange={e=>setProducto(e.target.value)} placeholder="Masajeador de cuello" className="inp"/>
          </div>
          <div>
            <p style={{fontSize:11,color:'var(--t3)',marginBottom:5,fontWeight:600}}>PRECIO Gs.</p>
            <input value={precio} onChange={e=>setPrecio(e.target.value)} placeholder="150.000" className="inp" style={{fontFamily:'monospace'}}/>
          </div>
        </div>
      </div>
      <button onClick={generar} disabled={loading||!producto} className="btn btn-primary" style={{width:'100%',padding:'12px',fontSize:14,marginBottom:24}}>
        {loading?'Generando estrategia...':'Generar estrategia de upsell →'}
      </button>
      {output&&(
        <div className="ani-s" style={{display:'flex',flexDirection:'column',gap:12}}>
          <div className="card-vio" style={{padding:'1rem'}}>
            <p className="lbl" style={{marginBottom:6}}>Estrategia principal</p>
            <p style={{fontSize:13,color:'var(--t1)',lineHeight:1.6}}>{output.estrategia_principal}</p>
            {output.impacto_estimado&&<p style={{fontSize:12,color:'var(--good)',marginTop:8,fontWeight:600}}>📈 {output.impacto_estimado}</p>}
          </div>
          {output.upsells?.length>0&&(
            <div className="card" style={{padding:'1rem'}}>
              <p className="lbl" style={{marginBottom:10}}>Upsells recomendados</p>
              {output.upsells.map((u,i)=>(
                <div key={i} style={{marginBottom:12,paddingBottom:12,borderBottom:i<output.upsells.length-1?'1px solid var(--brd)':'none'}}>
                  <div style={{display:'flex',justifyContent:'space-between',marginBottom:6}}>
                    <p style={{fontWeight:700,color:'var(--t1)',fontSize:13}}>{u.nombre}</p>
                    <span style={{fontSize:13,fontWeight:700,color:'var(--good)',fontFamily:'monospace'}}>{u.precio_sugerido}</span>
                  </div>
                  <p style={{fontSize:11,color:'var(--t3)',marginBottom:6}}>Momento: {u.momento}</p>
                  <div className="cblock" style={{fontSize:12,marginBottom:6}}>{u.copy_oferta}</div>
                  <button onClick={()=>copiar(`u${i}`,u.copy_oferta)} className="btn btn-ghost" style={{width:'100%',padding:'6px',fontSize:11}}>
                    {copiado===`u${i}`?'✓ Copiado':'Copiar copy'}
                  </button>
                </div>
              ))}
            </div>
          )}
          {output.bundles?.length>0&&(
            <div className="card" style={{padding:'1rem'}}>
              <p className="lbl" style={{marginBottom:10}}>Bundles</p>
              {output.bundles.map((b,i)=>(
                <div key={i} style={{marginBottom:12,paddingBottom:12,borderBottom:i<output.bundles.length-1?'1px solid var(--brd)':'none'}}>
                  <div style={{display:'flex',justifyContent:'space-between',marginBottom:4}}>
                    <p style={{fontWeight:700,color:'var(--t1)',fontSize:13}}>{b.nombre}</p>
                    <div style={{textAlign:'right'}}>
                      <p style={{fontSize:13,fontWeight:700,color:'var(--good)',fontFamily:'monospace'}}>{b.precio_bundle}</p>
                      <p style={{fontSize:10,color:'var(--t3)'}}>Ahorrás: {b.ahorro}</p>
                    </div>
                  </div>
                  <p style={{fontSize:11,color:'var(--t3)',marginBottom:6}}>Incluye: {b.productos}</p>
                  <div className="cblock" style={{fontSize:12,marginBottom:6}}>{b.copy}</div>
                  <button onClick={()=>copiar(`b${i}`,b.copy)} className="btn btn-ghost" style={{width:'100%',padding:'6px',fontSize:11}}>
                    {copiado===`b${i}`?'✓ Copiado':'Copiar copy'}
                  </button>
                </div>
              ))}
            </div>
          )}
          {output.copy_post_compra&&(
            <div className="card" style={{padding:'1rem'}}>
              <p className="lbl" style={{marginBottom:8}}>Copy post-compra WhatsApp</p>
              <div className="cblock" style={{marginBottom:8}}>{output.copy_post_compra}</div>
              <button onClick={()=>copiar('pc',output.copy_post_compra)} className="btn btn-ghost" style={{width:'100%',padding:'7px',fontSize:12}}>
                {copiado==='pc'?'✓ Copiado':'Copiar mensaje'}
              </button>
            </div>
          )}
        </div>
      )}
    </main></div>
  )
}
