'use client'
export const dynamic = 'force-dynamic'
import { useState } from 'react'
import Navbar from '@/components/Navbar'

async function callClaude(prompt:string):Promise<string> {
  const r = await fetch('/api/claude',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:[{role:'user',content:prompt}]})})
  const d = await r.json(); return d.text||''
}

type Insight = { patron_ganador:string; angulos_top:string[]; estructura_ideal:string; palabras_clave:string[]; que_evitar:string[]; siguiente_accion:string; roas_proyectado:string }

export default function CopyIntelligencePage() {
  const [copies, setCopies] = useState([{copy:'',roas:'',ctr:'',estado:'ganador'},{copy:'',roas:'',ctr:'',estado:'perdedor'}])
  const [loading, setLoading] = useState(false)
  const [insight, setInsight] = useState<Insight|null>(null)
  const [error, setError] = useState('')

  const addCopy = () => setCopies(c=>[...c,{copy:'',roas:'',ctr:'',estado:'ganador'}])
  const update = (i:number,k:string,v:string) => setCopies(c=>c.map((x,j)=>j===i?{...x,[k]:v}:x))

  const analizar = async () => {
    const filled = copies.filter(c=>c.copy.trim().length>10)
    if (filled.length<2){setError('Necesitás al menos 2 copies con texto'); return}
    setLoading(true); setError('')
    const resumen = filled.map((c,i)=>`Copy ${i+1} (${c.estado.toUpperCase()}):\nCopy: "${c.copy}"\nROAS: ${c.roas||'—'}x | CTR: ${c.ctr||'—'}%`).join('\n\n---\n\n')
    const res = await callClaude(`Sos un experto en copywriting para dropshipping COD en Paraguay con 10 años de experiencia.

Analizá estos copies con sus métricas REALES de performance:

${resumen}

Encontrá el PATRÓN que separa los ganadores de los perdedores. Respondé SOLO con JSON válido:
{
  "patron_ganador": "qué tienen en común los copies ganadores — el patrón exacto en 2-3 oraciones",
  "angulos_top": ["ángulo 1 que más convierte", "ángulo 2", "ángulo 3"],
  "estructura_ideal": "la estructura exacta del copy ganador para este producto/mercado",
  "palabras_clave": ["palabra/frase que aparece en ganadores", "otra", "otra", "otra"],
  "que_evitar": ["elemento de los perdedores a evitar", "otro", "otro"],
  "siguiente_accion": "qué copy crear ahora mismo basado en estos aprendizajes — sé específico",
  "roas_proyectado": "si aplicás estos aprendizajes, ROAS proyectado y por qué"
}`)
    try {
      const clean = res.replace(/```json|```/g,'').trim()
      setInsight(JSON.parse(clean))
    } catch { setError('Error procesando. Intentá de nuevo.') }
    setLoading(false)
  }

  return (
    <div className="pb-nav">
      <Navbar/>
      <main style={{ maxWidth:520,margin:'0 auto',padding:'1.5rem 1rem' }}>
        <div className="ani-f" style={{ marginBottom:'1.25rem' }}>
          <p className="lbl" style={{ marginBottom:4 }}>Análisis e Inteligencia</p>
          <h1 style={{ fontSize:22,fontWeight:700,color:'var(--t1)' }}>Copy Intelligence</h1>
          <p style={{ fontSize:13,color:'var(--t2)',marginTop:4 }}>Pegá tus copies con sus métricas reales. La IA encuentra el patrón que separa los ganadores de los perdedores y te dice qué escribir ahora.</p>
        </div>

        <div style={{ display:'flex',flexDirection:'column',gap:10,marginBottom:14 }}>
          {copies.map((c,i)=>(
            <div key={i} className="card" style={{ padding:'14px 16px' }}>
              <div style={{ display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:10 }}>
                <p style={{ fontSize:12,fontWeight:700,color:'var(--t2)' }}>COPY {i+1}</p>
                <div style={{ display:'flex',gap:6 }}>
                  {['ganador','perdedor','neutro'].map(e=>(
                    <button key={e} onClick={()=>update(i,'estado',e)} style={{
                      padding:'3px 8px',borderRadius:5,border:`1px solid ${c.estado===e?(e==='ganador'?'rgba(52,211,153,.4)':e==='perdedor'?'rgba(248,113,113,.4)':'var(--brd2)'):'var(--brd)'}`,
                      background:c.estado===e?(e==='ganador'?'rgba(52,211,153,.12)':e==='perdedor'?'rgba(248,113,113,.1)':'rgba(255,255,255,.05)'):'transparent',
                      color:c.estado===e?(e==='ganador'?'#6EE7B7':e==='perdedor'?'#FCA5A5':'var(--t2)'):'var(--t3)',
                      fontSize:10,fontWeight:600,cursor:'pointer',fontFamily:'inherit',
                    }}>{e}</button>
                  ))}
                </div>
              </div>
              <textarea value={c.copy} onChange={e=>update(i,'copy',e.target.value)} placeholder="Pegá el copy completo acá..." rows={3} className="inp" style={{ marginBottom:8 }}/>
              <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:8 }}>
                <div>
                  <p style={{ fontSize:10,color:'var(--t3)',marginBottom:3,fontWeight:600 }}>ROAS</p>
                  <input value={c.roas} onChange={e=>update(i,'roas',e.target.value)} placeholder="2.4" className="inp" style={{ fontFamily:'monospace' }}/>
                </div>
                <div>
                  <p style={{ fontSize:10,color:'var(--t3)',marginBottom:3,fontWeight:600 }}>CTR %</p>
                  <input value={c.ctr} onChange={e=>update(i,'ctr',e.target.value)} placeholder="1.8" className="inp" style={{ fontFamily:'monospace' }}/>
                </div>
              </div>
            </div>
          ))}
        </div>

        <button onClick={addCopy} className="btn btn-ghost" style={{ width:'100%',padding:'9px',fontSize:13,marginBottom:10 }}>+ Agregar copy</button>

        {error && <p style={{ color:'var(--bad)',fontSize:12,marginBottom:10,padding:'8px 12px',background:'rgba(248,113,113,.08)',borderRadius:8 }}>{error}</p>}

        <button onClick={analizar} disabled={loading} className="btn btn-primary" style={{ width:'100%',padding:'12px',fontSize:14,marginBottom:24 }}>
          {loading ? 'Analizando patrones...' : 'Analizar patrones ganadores →'}
        </button>

        {insight && (
          <div style={{ display:'flex',flexDirection:'column',gap:12 }} className="ani-s">
            <div className="card-vio" style={{ padding:'1rem' }}>
              <p className="lbl" style={{ marginBottom:8 }}>Patrón ganador</p>
              <p style={{ fontSize:14,color:'var(--t1)',lineHeight:1.65 }}>{insight.patron_ganador}</p>
            </div>
            <div className="card" style={{ padding:'1rem' }}>
              <p className="lbl" style={{ marginBottom:8 }}>Ángulos top</p>
              {insight.angulos_top?.map((a,i)=>(
                <div key={i} style={{ display:'flex',gap:8,marginBottom:6,alignItems:'flex-start' }}>
                  <span style={{ width:18,height:18,borderRadius:5,background:'rgba(124,92,252,.15)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:9,fontWeight:700,color:'var(--vio3)',flexShrink:0 }}>{i+1}</span>
                  <p style={{ fontSize:13,color:'var(--t2)' }}>{a}</p>
                </div>
              ))}
            </div>
            <div className="card" style={{ padding:'1rem' }}>
              <p className="lbl" style={{ marginBottom:8 }}>Estructura ideal</p>
              <p style={{ fontSize:13,color:'var(--t2)',lineHeight:1.6 }}>{insight.estructura_ideal}</p>
            </div>
            <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:10 }}>
              <div className="card" style={{ padding:'1rem' }}>
                <p className="lbl" style={{ marginBottom:8 }}>Palabras clave ✓</p>
                {insight.palabras_clave?.map((p,i)=><p key={i} style={{ fontSize:12,color:'var(--good)',marginBottom:3 }}>"{p}"</p>)}
              </div>
              <div className="card" style={{ padding:'1rem' }}>
                <p className="lbl" style={{ marginBottom:8 }}>Evitar ✗</p>
                {insight.que_evitar?.map((p,i)=><p key={i} style={{ fontSize:12,color:'var(--bad)',marginBottom:3 }}>"{p}"</p>)}
              </div>
            </div>
            <div className="card" style={{ padding:'1rem',background:'rgba(124,92,252,.07)',border:'1px solid rgba(124,92,252,.2)' }}>
              <p className="lbl" style={{ marginBottom:6 }}>Siguiente acción</p>
              <p style={{ fontSize:13,color:'var(--t1)',lineHeight:1.6 }}>{insight.siguiente_accion}</p>
              <p style={{ fontSize:13,color:'var(--vio3)',marginTop:8,fontWeight:600 }}>Proyección: {insight.roas_proyectado}</p>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
