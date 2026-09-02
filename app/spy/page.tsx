'use client'
export const dynamic = 'force-dynamic'
import { useState } from 'react'
import Navbar from '@/components/Navbar'

async function callClaude(p:string):Promise<string>{const r=await fetch('/api/claude',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:[{role:'user',content:p}]})});const d=await r.json();return d.text||''}
type Out={fortalezas:string[];debilidades:string[];angulo_que_usan:string;por_que_funciona:string;como_superarlo:string;copy_mejorado:string;estrategia_diferenciacion:string;alerta_saturacion:string}

export default function SpyPage(){
  const [adCopy,setAdCopy]=useState('')
  const [producto,setProducto]=useState('')
  const [contexto,setContexto]=useState('')
  const [loading,setLoading]=useState(false)
  const [output,setOutput]=useState<Out|null>(null)
  const [copiado,setCopiado]=useState(false)

  const analizar=async()=>{
    if(!adCopy)return;setLoading(true)
    const res=await callClaude(`Sos experto en spy de anuncios y copywriting para dropshipping COD en Paraguay.
Analizá este anuncio de la competencia:

COPY DEL ANUNCIO:
"${adCopy}"

PRODUCTO (si se sabe): ${producto||'similar al copy'}
CONTEXTO ADICIONAL: ${contexto||'ninguno'}

Hacé un análisis profundo y generá una versión mejorada. Respondé SOLO con JSON:
{
  "fortalezas": ["qué hace bien este anuncio", "fortaleza 2", "fortaleza 3"],
  "debilidades": ["qué falla o podría mejorar", "debilidad 2", "debilidad 3"],
  "angulo_que_usan": "el ángulo psicológico principal del anuncio",
  "por_que_funciona": "análisis de por qué este copy puede estar funcionando",
  "como_superarlo": "estrategia concreta para superarlo sin copiarlo",
  "copy_mejorado": "versión mejorada del copy — mismo ángulo, mejor ejecución, diferenciado",
  "estrategia_diferenciacion": "cómo diferenciarte de este competidor en tu campaña",
  "alerta_saturacion": "si este copy está muy visto en Paraguay, qué implica para tu estrategia"
}`)
    try{setOutput(JSON.parse(res.replace(/```json|```/g,'').trim()))}catch{alert('Error. Intentá de nuevo.')}
    setLoading(false)
  }

  return(
    <div className="pb-nav"><Navbar/>
    <main style={{maxWidth:520,margin:'0 auto',padding:'1.5rem 1rem'}}>
      <div className="ani-f" style={{marginBottom:'1.25rem'}}>
        <p className="lbl" style={{marginBottom:4}}>Copies y Creativos</p>
        <h1 style={{fontSize:22,fontWeight:700,color:'var(--t1)'}}>Spy de Competencia</h1>
        <p style={{fontSize:13,color:'var(--t2)',marginTop:4}}>Pegá el copy de un anuncio de la competencia. La IA lo desmonta, encuentra sus puntos débiles y genera una versión superadora.</p>
      </div>

      <div style={{background:'rgba(251,191,36,.07)',border:'1px solid rgba(251,191,36,.2)',borderRadius:12,padding:'12px 14px',marginBottom:16}}>
        <p style={{fontSize:12,color:'var(--warn)',fontWeight:600,marginBottom:4}}>Cómo encontrar anuncios de competidores</p>
        <p style={{fontSize:12,color:'var(--t2)',lineHeight:1.6}}>Ir a facebook.com/ads/library → Buscar tu categoría en Paraguay → Copiar los copies que más aparecen (más tiempo al aire = probablemente funcionando).</p>
      </div>

      <div className="card" style={{padding:'1rem',marginBottom:14}}>
        <div style={{display:'flex',flexDirection:'column',gap:12}}>
          <div>
            <p style={{fontSize:11,color:'var(--t3)',marginBottom:5,fontWeight:600}}>COPY DEL ANUNCIO A ANALIZAR *</p>
            <textarea value={adCopy} onChange={e=>setAdCopy(e.target.value)} placeholder="Pegá el copy completo del anuncio de tu competidor acá..." rows={5} className="inp"/>
          </div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
            <div>
              <p style={{fontSize:11,color:'var(--t3)',marginBottom:5,fontWeight:600}}>PRODUCTO (opcional)</p>
              <input value={producto} onChange={e=>setProducto(e.target.value)} placeholder="Masajeador de cuello" className="inp"/>
            </div>
            <div>
              <p style={{fontSize:11,color:'var(--t3)',marginBottom:5,fontWeight:600}}>CONTEXTO</p>
              <input value={contexto} onChange={e=>setContexto(e.target.value)} placeholder="Formato, audiencia..." className="inp"/>
            </div>
          </div>
        </div>
      </div>

      <button onClick={analizar} disabled={loading||!adCopy} className="btn btn-primary" style={{width:'100%',padding:'12px',fontSize:14,marginBottom:24}}>
        {loading?'Analizando anuncio...':'Analizar y superar →'}
      </button>

      {output&&(
        <div className="ani-s" style={{display:'flex',flexDirection:'column',gap:12}}>
          <div className="card" style={{padding:'1rem'}}>
            <p className="lbl" style={{marginBottom:8}}>Ángulo detectado</p>
            <p style={{fontSize:15,fontWeight:700,color:'var(--vio3)',marginBottom:6}}>{output.angulo_que_usan}</p>
            <p style={{fontSize:13,color:'var(--t2)',lineHeight:1.6}}>{output.por_que_funciona}</p>
          </div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
            <div className="card" style={{padding:'1rem'}}>
              <p className="lbl" style={{marginBottom:8,color:'var(--good)'}}>Fortalezas ✓</p>
              {output.fortalezas?.map((f,i)=><p key={i} style={{fontSize:12,color:'var(--t2)',marginBottom:5,lineHeight:1.4}}>→ {f}</p>)}
            </div>
            <div className="card" style={{padding:'1rem'}}>
              <p className="lbl" style={{marginBottom:8,color:'var(--bad)'}}>Debilidades ✗</p>
              {output.debilidades?.map((d,i)=><p key={i} style={{fontSize:12,color:'var(--t2)',marginBottom:5,lineHeight:1.4}}>→ {d}</p>)}
            </div>
          </div>
          <div className="card" style={{padding:'1rem'}}>
            <p className="lbl" style={{marginBottom:8}}>Cómo superarlo</p>
            <p style={{fontSize:13,color:'var(--t2)',lineHeight:1.6,marginBottom:8}}>{output.como_superarlo}</p>
            <p className="lbl" style={{marginBottom:8}}>Diferenciación</p>
            <p style={{fontSize:13,color:'var(--t2)',lineHeight:1.6}}>{output.estrategia_diferenciacion}</p>
          </div>
          <div className="card-vio" style={{padding:'1rem'}}>
            <p className="lbl" style={{marginBottom:8}}>Copy mejorado</p>
            <div className="cblock" style={{marginBottom:10,whiteSpace:'pre-wrap',fontSize:13}}>{output.copy_mejorado}</div>
            <button onClick={()=>{navigator.clipboard.writeText(output.copy_mejorado);setCopiado(true);setTimeout(()=>setCopiado(false),2000)}} className="btn btn-ghost" style={{width:'100%',padding:'8px',fontSize:13}}>
              {copiado?'✓ Copiado':'Copiar copy mejorado'}
            </button>
          </div>
          {output.alerta_saturacion&&(
            <div style={{background:'rgba(248,113,113,.07)',border:'1px solid rgba(248,113,113,.2)',borderRadius:12,padding:'12px 14px'}}>
              <p style={{fontSize:11,fontWeight:700,color:'var(--bad)',marginBottom:4}}>⚠ Alerta de saturación</p>
              <p style={{fontSize:12,color:'var(--t2)'}}>{output.alerta_saturacion}</p>
            </div>
          )}
        </div>
      )}
    </main></div>
  )
}
