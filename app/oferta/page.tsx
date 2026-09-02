'use client'
export const dynamic = 'force-dynamic'
import { useState } from 'react'
import Navbar from '@/components/Navbar'

async function callClaude(p:string):Promise<string>{const r=await fetch('/api/claude',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:[{role:'user',content:p}]})});const d=await r.json();return d.text||''}

type Out={nombre_oferta:string;propuesta_valor:string;elementos:{nombre:string;descripcion:string;valor_percibido:string}[];precio_ancla:string;precio_real:string;garantia:string;bonus:string[];urgencia:string;copy_oferta_completo:string;headline:string;por_que_funciona:string}

export default function OfertaPage(){
  const [producto,setProducto]=useState('')
  const [precio,setPrecio]=useState('')
  const [costo,setCosto]=useState('')
  const [problema,setProblema]=useState('')
  const [loading,setLoading]=useState(false)
  const [output,setOutput]=useState<Out|null>(null)
  const [copiado,setCopiado]=useState<string|null>(null)

  const generar=async()=>{
    if(!producto||!problema)return;setLoading(true)
    const res=await callClaude(`Sos experto en construcción de ofertas usando el framework de Alex Hormozi ($100M Offers) adaptado para dropshipping COD en Paraguay.

PRODUCTO: ${producto}
PROBLEMA QUE RESUELVE: ${problema}
PRECIO DE VENTA: Gs. ${precio||'a definir'}
COSTO DEL PRODUCTO: Gs. ${costo||'a definir'}

PRINCIPIOS DE HORMOZI a aplicar:
1. La oferta debe ser tan buena que sería estúpido no comprarla
2. Aumentar el valor percibido sin aumentar el costo
3. Dream outcome + Alta probabilidad + Bajo esfuerzo + Bajo tiempo = VALOR MASIVO
4. Apilado de bonos que complementen el producto principal
5. Garantía que elimina el riesgo del comprador
6. Urgencia y escasez reales y creíbles

CONTEXTO PARAGUAY COD:
- El comprador tiene miedo de pagar por adelantado (mitigado por COD)
- Sensible al precio pero compra si el valor percibido es alto
- Necesita sentir que "ganó" con la compra
- Los bonos físicos (accesorios, complementos) son más creíbles que los digitales

Respondé SOLO con JSON:
{
  "nombre_oferta": "nombre marketero de la oferta completa",
  "propuesta_valor": "la propuesta de valor en 1 oración poderosa",
  "elementos": [
    {"nombre": "producto principal o elemento", "descripcion": "qué es exactamente", "valor_percibido": "valor en Gs que el comprador le asigna"}
  ],
  "precio_ancla": "precio de referencia alto para anclar (Gs)",
  "precio_real": "precio de venta real (Gs)",
  "garantia": "garantía que elimina el riesgo — sé específico",
  "bonus": ["bono 1 concreto y creíble", "bono 2", "bono 3"],
  "urgencia": "elemento de urgencia real y creíble",
  "copy_oferta_completo": "el copy completo de la oferta listo para usar en el anuncio",
  "headline": "headline principal de la oferta",
  "por_que_funciona": "por qué esta oferta específica va a convertir en Paraguay COD"
}`)
    try{setOutput(JSON.parse(res.replace(/```json|```/g,'').trim()))}catch{alert('Error. Intentá de nuevo.')}
    setLoading(false)
  }

  const copiar=(k:string,t:string)=>{navigator.clipboard.writeText(t);setCopiado(k);setTimeout(()=>setCopiado(null),2000)}

  return(
    <div className="pb-nav"><Navbar/>
    <main style={{maxWidth:520,margin:'0 auto',padding:'1.5rem 1rem'}}>
      <div className="ani-f" style={{marginBottom:'1.25rem'}}>
        <p className="lbl" style={{marginBottom:4}}>Producto</p>
        <h1 style={{fontSize:22,fontWeight:700,color:'var(--t1)'}}>Constructor de Oferta</h1>
        <p style={{fontSize:13,color:'var(--t2)',marginTop:4}}>Framework Hormozi aplicado a dropshipping COD Paraguay. Construí una oferta tan buena que sea estúpido no comprarla.</p>
      </div>

      <div style={{background:'rgba(124,92,252,.07)',border:'1px solid rgba(124,92,252,.2)',borderRadius:12,padding:'12px 14px',marginBottom:16}}>
        <p style={{fontSize:12,color:'var(--vio3)',fontWeight:600,marginBottom:4}}>¿Qué es una oferta Hormozi?</p>
        <p style={{fontSize:12,color:'var(--t2)',lineHeight:1.6}}>No es solo el producto. Es el producto + bonos + garantía + precio ancla + urgencia, todo apilado para que el valor percibido sea 5-10x el precio. Clientes que sienten que "ganaron" no rechazan el pedido.</p>
      </div>

      <div className="card" style={{padding:'1rem',marginBottom:14}}>
        <div style={{display:'flex',flexDirection:'column',gap:12}}>
          <div>
            <p style={{fontSize:11,color:'var(--t3)',marginBottom:5,fontWeight:600}}>PRODUCTO *</p>
            <input value={producto} onChange={e=>setProducto(e.target.value)} placeholder="Masajeador eléctrico de cuello" className="inp"/>
          </div>
          <div>
            <p style={{fontSize:11,color:'var(--t3)',marginBottom:5,fontWeight:600}}>PROBLEMA QUE RESUELVE *</p>
            <input value={problema} onChange={e=>setProblema(e.target.value)} placeholder="Dolor crónico de cuello por trabajar en escritorio" className="inp"/>
          </div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
            <div>
              <p style={{fontSize:11,color:'var(--t3)',marginBottom:5,fontWeight:600}}>PRECIO VENTA Gs.</p>
              <input value={precio} onChange={e=>setPrecio(e.target.value)} placeholder="150.000" className="inp" style={{fontFamily:'monospace'}}/>
            </div>
            <div>
              <p style={{fontSize:11,color:'var(--t3)',marginBottom:5,fontWeight:600}}>COSTO DROPI Gs.</p>
              <input value={costo} onChange={e=>setCosto(e.target.value)} placeholder="70.000" className="inp" style={{fontFamily:'monospace'}}/>
            </div>
          </div>
        </div>
      </div>

      <button onClick={generar} disabled={loading||!producto||!problema} className="btn btn-primary" style={{width:'100%',padding:'12px',fontSize:14,marginBottom:24}}>
        {loading?'Construyendo oferta...':'Construir oferta irresistible →'}
      </button>

      {output&&(
        <div className="ani-s" style={{display:'flex',flexDirection:'column',gap:12}}>
          <div className="card-vio" style={{padding:'1rem'}}>
            <p className="lbl" style={{marginBottom:6}}>Nombre de la oferta</p>
            <p style={{fontSize:18,fontWeight:700,color:'var(--t1)',marginBottom:6}}>{output.nombre_oferta}</p>
            <p style={{fontSize:13,color:'var(--vio3)'}}>{output.propuesta_valor}</p>
          </div>

          {/* Precio ancla vs real */}
          <div className="card" style={{padding:'1rem',textAlign:'center'}}>
            <p className="lbl" style={{marginBottom:10}}>Estructura de precio</p>
            <div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:16}}>
              <div>
                <p style={{fontSize:13,color:'var(--t3)',textDecoration:'line-through'}}>{output.precio_ancla}</p>
                <p style={{fontSize:10,color:'var(--t3)'}}>valor percibido</p>
              </div>
              <span style={{fontSize:20,color:'var(--t3)'}}>→</span>
              <div>
                <p style={{fontSize:24,fontWeight:700,color:'var(--good)'}}>{output.precio_real}</p>
                <p style={{fontSize:10,color:'var(--t3)'}}>precio real</p>
              </div>
            </div>
          </div>

          {/* Elementos */}
          {output.elementos?.length>0&&(
            <div className="card" style={{padding:'1rem'}}>
              <p className="lbl" style={{marginBottom:10}}>Qué incluye la oferta</p>
              {output.elementos.map((e,i)=>(
                <div key={i} style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:10,paddingBottom:10,borderBottom:i<output.elementos.length-1?'1px solid var(--brd)':'none'}}>
                  <div style={{flex:1,paddingRight:12}}>
                    <p style={{fontWeight:600,fontSize:13,color:'var(--t1)',marginBottom:2}}>{e.nombre}</p>
                    <p style={{fontSize:11,color:'var(--t3)'}}>{e.descripcion}</p>
                  </div>
                  <span style={{fontSize:11,color:'var(--good)',fontWeight:700,flexShrink:0,fontFamily:'monospace'}}>Gs.{e.valor_percibido}</span>
                </div>
              ))}
            </div>
          )}

          {/* Bonus */}
          {output.bonus?.length>0&&(
            <div className="card" style={{padding:'1rem'}}>
              <p className="lbl" style={{marginBottom:8}}>Bonos incluidos 🎁</p>
              {output.bonus.map((b,i)=>(
                <div key={i} style={{display:'flex',gap:8,marginBottom:6}}>
                  <span style={{color:'var(--good)',flexShrink:0}}>+</span>
                  <p style={{fontSize:13,color:'var(--t2)'}}>{b}</p>
                </div>
              ))}
            </div>
          )}

          {/* Garantía y urgencia */}
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
            <div className="card" style={{padding:'1rem'}}>
              <p className="lbl" style={{marginBottom:6}}>Garantía</p>
              <p style={{fontSize:12,color:'var(--good)',lineHeight:1.5}}>{output.garantia}</p>
            </div>
            <div className="card" style={{padding:'1rem'}}>
              <p className="lbl" style={{marginBottom:6}}>Urgencia</p>
              <p style={{fontSize:12,color:'var(--warn)',lineHeight:1.5}}>{output.urgencia}</p>
            </div>
          </div>

          {/* Copy completo */}
          <div className="card" style={{padding:'1rem'}}>
            <p className="lbl" style={{marginBottom:8}}>Headline</p>
            <p style={{fontSize:16,fontWeight:700,color:'var(--t1)',marginBottom:12}}>{output.headline}</p>
            <p className="lbl" style={{marginBottom:8}}>Copy completo</p>
            <div className="cblock" style={{marginBottom:10,whiteSpace:'pre-wrap',fontSize:13}}>{output.copy_oferta_completo}</div>
            <button onClick={()=>copiar('copy',output.copy_oferta_completo)} className="btn btn-ghost" style={{width:'100%',padding:'8px',fontSize:13}}>
              {copiado==='copy'?'✓ Copiado':'Copiar copy completo'}
            </button>
          </div>

          <div style={{background:'rgba(124,92,252,.07)',border:'1px solid rgba(124,92,252,.2)',borderRadius:12,padding:'12px 14px'}}>
            <p style={{fontSize:11,fontWeight:700,color:'var(--vio3)',marginBottom:6}}>Por qué va a funcionar</p>
            <p style={{fontSize:12,color:'var(--t2)',lineHeight:1.6}}>{output.por_que_funciona}</p>
          </div>
        </div>
      )}
    </main></div>
  )
}
