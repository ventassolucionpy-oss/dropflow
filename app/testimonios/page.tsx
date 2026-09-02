'use client'
export const dynamic = 'force-dynamic'
import { useState } from 'react'
import Navbar from '@/components/Navbar'

async function callClaude(prompt:string):Promise<string> {
  const r = await fetch('/api/claude',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:[{role:'user',content:prompt}]})})
  const d = await r.json(); return d.text||''
}

type Testimonio = { nombre:string; ciudad:string; ocupacion:string; resultado:string; texto_corto:string; texto_largo:string; emoji:string; credibilidad_tip:string }
type Output = { testimonios:Testimonio[]; nota_uso:string }

export default function TestimoniosPage() {
  const [producto, setProducto] = useState('')
  const [beneficio, setBeneficio] = useState('')
  const [audiencia, setAudiencia] = useState('')
  const [precio, setPrecio] = useState('')
  const [cantidad, setCantidad] = useState('3')
  const [loading, setLoading] = useState(false)
  const [output, setOutput] = useState<Output|null>(null)
  const [copiado, setCopiado] = useState<string|null>(null)

  const generar = async () => {
    if (!producto||!beneficio) return
    setLoading(true)
    const res = await callClaude(`Sos experto en copywriting para dropshipping COD en Paraguay.
Generá ${cantidad} testimonios ULTRA CREÍBLES para usar en anuncios de Meta Ads.

PRODUCTO: ${producto}
BENEFICIO PRINCIPAL: ${beneficio}
AUDIENCIA: ${audiencia||'clase media paraguaya, 30-50 años'}
PRECIO: ${precio?`Gs. ${precio}`:'a definir'}

REGLAS de testimonios que convierten en Paraguay:
- Nombres paraguayos reales (María, Carlos, Patricia, Jorge, Sandra, Luis, etc.)
- Ciudades específicas (Asunción, Luque, San Lorenzo, Lambaré, Fernando de la Mora, Encarnación, CDE)
- Ocupaciones creíbles y comunes (enfermera, secretaria, contador, mecánico, ama de casa, comerciante)
- Resultado ESPECÍFICO con número o tiempo (no "mejoré mucho" sino "en 3 días ya no sentía el dolor")
- Tono coloquial paraguayo — no formal, no muy argento
- Mencionar el COD sutilmente ("pedí sin pagar nada, me llegó y ahí pagué")
- Versión corta (para imagen) y versión larga (para copy)

Respondé SOLO con JSON válido:
{
  "testimonios": [
    {
      "nombre": "nombre completo paraguayo",
      "ciudad": "ciudad específica de Paraguay",
      "ocupacion": "ocupación",
      "resultado": "resultado específico en 10 palabras",
      "texto_corto": "testimonio de 2 líneas para imagen — máx 120 caracteres",
      "texto_largo": "testimonio completo de 4-5 oraciones con el journey del cliente",
      "emoji": "1 emoji que va con el resultado",
      "credibilidad_tip": "detalle específico que hace el testimonio más creíble"
    }
  ],
  "nota_uso": "cómo usar estos testimonios en los anuncios para máxima conversión"
}`)
    try {
      const clean = res.replace(/```json|```/g,'').trim()
      setOutput(JSON.parse(clean))
    } catch { alert('Error generando. Intentá de nuevo.') }
    setLoading(false)
  }

  const copiar = (key:string, text:string) => {
    navigator.clipboard.writeText(text)
    setCopiado(key)
    setTimeout(()=>setCopiado(null),2000)
  }

  return (
    <div className="pb-nav">
      <Navbar/>
      <main style={{ maxWidth:520,margin:'0 auto',padding:'1.5rem 1rem' }}>
        <div className="ani-f" style={{ marginBottom:'1.25rem' }}>
          <p className="lbl" style={{ marginBottom:4 }}>Copies y Creativos</p>
          <h1 style={{ fontSize:22,fontWeight:700,color:'var(--t1)' }}>Generador de Testimonios</h1>
          <p style={{ fontSize:13,color:'var(--t2)',marginTop:4 }}>Testimonios creíbles con nombres, ciudades y ocupaciones paraguayas reales. Los testimonios específicos convierten 40% más que los genéricos.</p>
        </div>

        <div className="card" style={{ padding:'1rem',marginBottom:14 }}>
          <div style={{ display:'flex',flexDirection:'column',gap:12 }}>
            <div>
              <p style={{ fontSize:11,color:'var(--t3)',marginBottom:5,fontWeight:600 }}>PRODUCTO *</p>
              <input value={producto} onChange={e=>setProducto(e.target.value)} placeholder="Ej: Masajeador eléctrico de cuello" className="inp"/>
            </div>
            <div>
              <p style={{ fontSize:11,color:'var(--t3)',marginBottom:5,fontWeight:600 }}>BENEFICIO PRINCIPAL *</p>
              <input value={beneficio} onChange={e=>setBeneficio(e.target.value)} placeholder="Ej: Alivio del dolor de cuello en días" className="inp"/>
            </div>
            <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:10 }}>
              <div>
                <p style={{ fontSize:11,color:'var(--t3)',marginBottom:5,fontWeight:600 }}>AUDIENCIA</p>
                <input value={audiencia} onChange={e=>setAudiencia(e.target.value)} placeholder="Ej: Mujeres 35-55" className="inp"/>
              </div>
              <div>
                <p style={{ fontSize:11,color:'var(--t3)',marginBottom:5,fontWeight:600 }}>PRECIO Gs.</p>
                <input value={precio} onChange={e=>setPrecio(e.target.value)} placeholder="150.000" className="inp" style={{ fontFamily:'monospace' }}/>
              </div>
            </div>
            <div>
              <p style={{ fontSize:11,color:'var(--t3)',marginBottom:5,fontWeight:600 }}>CANTIDAD</p>
              <div style={{ display:'flex',gap:6 }}>
                {['2','3','4','5'].map(n=>(
                  <button key={n} onClick={()=>setCantidad(n)} className="btn btn-ghost" style={{
                    flex:1,padding:'7px 0',fontSize:13,fontWeight:700,
                    background:cantidad===n?'rgba(124,92,252,.15)':'transparent',
                    color:cantidad===n?'var(--vio3)':'var(--t3)',
                    borderColor:cantidad===n?'rgba(124,92,252,.35)':'var(--brd2)',
                  }}>{n}</button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <button onClick={generar} disabled={loading||!producto||!beneficio} className="btn btn-primary" style={{ width:'100%',padding:'12px',fontSize:14,marginBottom:24 }}>
          {loading?'Generando testimonios...':'Generar testimonios →'}
        </button>

        {output && (
          <div className="ani-s">
            {output.nota_uso && (
              <div style={{ background:'rgba(124,92,252,.07)',border:'1px solid rgba(124,92,252,.2)',borderRadius:12,padding:'12px 14px',marginBottom:16 }}>
                <p style={{ fontSize:11,fontWeight:700,color:'var(--vio3)',marginBottom:4 }}>Cómo usarlos</p>
                <p style={{ fontSize:12,color:'var(--t2)',lineHeight:1.6 }}>{output.nota_uso}</p>
              </div>
            )}
            <div style={{ display:'flex',flexDirection:'column',gap:12 }}>
              {output.testimonios?.map((t,i)=>(
                <div key={i} className="card" style={{ padding:'1rem' }}>
                  <div style={{ display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:10 }}>
                    <div>
                      <p style={{ fontWeight:700,color:'var(--t1)',fontSize:14 }}>{t.emoji} {t.nombre}</p>
                      <p style={{ fontSize:11,color:'var(--t3)' }}>{t.ciudad} · {t.ocupacion}</p>
                    </div>
                    <span style={{ fontSize:10,padding:'3px 8px',borderRadius:5,background:'rgba(52,211,153,.1)',color:'#6EE7B7',fontWeight:600 }}>{t.resultado}</span>
                  </div>
                  <div style={{ marginBottom:10 }}>
                    <p style={{ fontSize:10,color:'var(--t3)',marginBottom:5,fontWeight:600 }}>VERSIÓN CORTA (para imagen)</p>
                    <div className="cblock" style={{ marginBottom:6 }}>"{t.texto_corto}"</div>
                    <button onClick={()=>copiar(`s${i}`,t.texto_corto)} className="btn btn-ghost" style={{ width:'100%',padding:'6px',fontSize:11 }}>
                      {copiado===`s${i}`?'✓ Copiado':'Copiar versión corta'}
                    </button>
                  </div>
                  <div style={{ marginBottom:10 }}>
                    <p style={{ fontSize:10,color:'var(--t3)',marginBottom:5,fontWeight:600 }}>VERSIÓN LARGA (para copy)</p>
                    <div className="cblock" style={{ marginBottom:6,fontSize:13 }}>"{t.texto_largo}"</div>
                    <button onClick={()=>copiar(`l${i}`,t.texto_largo)} className="btn btn-ghost" style={{ width:'100%',padding:'6px',fontSize:11 }}>
                      {copiado===`l${i}`?'✓ Copiado':'Copiar versión larga'}
                    </button>
                  </div>
                  {t.credibilidad_tip && (
                    <p style={{ fontSize:11,color:'var(--vio3)',marginTop:4 }}>💡 {t.credibilidad_tip}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
