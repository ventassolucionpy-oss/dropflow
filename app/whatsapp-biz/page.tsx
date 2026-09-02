'use client'
export const dynamic = 'force-dynamic'
import { useState } from 'react'
import Navbar from '@/components/Navbar'

async function callClaude(prompt:string):Promise<string> {
  const r = await fetch('/api/claude',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:[{role:'user',content:prompt}]})})
  const d = await r.json(); return d.text||''
}

type Flujo = { titulo:string; descripcion:string; mensajes:{paso:number;momento:string;texto:string;objetivo:string}[]; consejo:string }

const TIPOS = [
  { id:'seguimiento', label:'Seguimiento de pedido', desc:'Confirmar y mantener caliente hasta la entrega' },
  { id:'reactivar', label:'Reactivar interesado', desc:'Para quien vio el anuncio pero no compró' },
  { id:'rechazo', label:'Recuperar rechazo', desc:'Cliente que rechazó el pedido al llegar' },
  { id:'upsell', label:'Upsell post-compra', desc:'Ofrecer producto complementario' },
  { id:'respuestas', label:'Respuestas rápidas', desc:'Scripts para preguntas frecuentes COD' },
]

export default function WhatsappBizPage() {
  const [tipo, setTipo] = useState('seguimiento')
  const [producto, setProducto] = useState('')
  const [precio, setPrecio] = useState('')
  const [loading, setLoading] = useState(false)
  const [flujo, setFlujo] = useState<Flujo|null>(null)
  const [copiado, setCopiado] = useState<string|null>(null)

  const generar = async () => {
    if (!producto) return
    setLoading(true)
    const tipoLabel = TIPOS.find(t=>t.id===tipo)?.label||tipo
    const res = await callClaude(`Sos experto en ventas COD y WhatsApp Business para dropshipping en Paraguay.

Generá un flujo de mensajes de WhatsApp para: "${tipoLabel}"
PRODUCTO: ${producto}
PRECIO: ${precio?`Gs. ${precio}`:'a definir'}

Contexto Paraguay COD:
- El cliente pagó en efectivo al recibir (o va a hacerlo)
- La tasa de rechazo es ~25% — reducirla es prioridad
- Tono: amigable, cercano, no corporativo, lenguaje paraguayo
- No más de 3 mensajes en el flujo (WhatsApp bombardeado = bloqueo)
- Los mensajes cortos convierten más

Respondé SOLO con JSON válido:
{
  "titulo": "nombre del flujo",
  "descripcion": "cuándo y cómo usar este flujo",
  "mensajes": [
    {
      "paso": 1,
      "momento": "cuándo enviar este mensaje (ej: cuando se confirma el pedido)",
      "texto": "el mensaje completo listo para copiar con emojis",
      "objetivo": "qué logra este mensaje"
    }
  ],
  "consejo": "tip clave para que este flujo funcione en Paraguay"
}`)
    try {
      const clean = res.replace(/```json|```/g,'').trim()
      setFlujo(JSON.parse(clean))
    } catch { alert('Error. Intentá de nuevo.') }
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
          <p className="lbl" style={{ marginBottom:4 }}>Ventas y Conversión</p>
          <h1 style={{ fontSize:22,fontWeight:700,color:'var(--t1)' }}>WhatsApp Business</h1>
          <p style={{ fontSize:13,color:'var(--t2)',marginTop:4 }}>Flujos de mensajes para reducir rechazos, recuperar clientes y aumentar ventas en Paraguay COD.</p>
        </div>

        <div style={{ background:'rgba(52,211,153,.07)',border:'1px solid rgba(52,211,153,.2)',borderRadius:12,padding:'12px 14px',marginBottom:16 }}>
          <p style={{ fontSize:12,color:'var(--good)',fontWeight:600,marginBottom:4 }}>💡 Impacto en el negocio</p>
          <p style={{ fontSize:12,color:'var(--t2)',lineHeight:1.6 }}>Un buen seguimiento por WhatsApp puede reducir la tasa de rechazo del 25% al 10-15%. En 30 pedidos/mes eso es 4-5 ventas más por mes sin gastar más en ads.</p>
        </div>

        <div className="card" style={{ padding:'1rem',marginBottom:14 }}>
          <p style={{ fontSize:11,color:'var(--t3)',marginBottom:8,fontWeight:600 }}>TIPO DE FLUJO</p>
          <div style={{ display:'flex',flexDirection:'column',gap:6,marginBottom:14 }}>
            {TIPOS.map(t=>(
              <button key={t.id} onClick={()=>setTipo(t.id)} style={{
                display:'flex',alignItems:'center',justifyContent:'space-between',
                padding:'10px 12px',borderRadius:10,border:`1px solid ${tipo===t.id?'rgba(124,92,252,.35)':'var(--brd)'}`,
                background:tipo===t.id?'rgba(124,92,252,.1)':'transparent',cursor:'pointer',fontFamily:'inherit',
              }}>
                <div style={{ textAlign:'left' }}>
                  <p style={{ fontSize:13,fontWeight:600,color:tipo===t.id?'var(--vio3)':'var(--t1)' }}>{t.label}</p>
                  <p style={{ fontSize:11,color:'var(--t3)' }}>{t.desc}</p>
                </div>
                {tipo===t.id && <span style={{ width:6,height:6,borderRadius:'50%',background:'var(--vio)',flexShrink:0 }}/>}
              </button>
            ))}
          </div>
          <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:10 }}>
            <div>
              <p style={{ fontSize:11,color:'var(--t3)',marginBottom:5,fontWeight:600 }}>PRODUCTO *</p>
              <input value={producto} onChange={e=>setProducto(e.target.value)} placeholder="Masajeador de cuello" className="inp"/>
            </div>
            <div>
              <p style={{ fontSize:11,color:'var(--t3)',marginBottom:5,fontWeight:600 }}>PRECIO Gs.</p>
              <input value={precio} onChange={e=>setPrecio(e.target.value)} placeholder="150.000" className="inp" style={{ fontFamily:'monospace' }}/>
            </div>
          </div>
        </div>

        <button onClick={generar} disabled={loading||!producto} className="btn btn-primary" style={{ width:'100%',padding:'12px',fontSize:14,marginBottom:24 }}>
          {loading?'Generando flujo...':'Generar flujo WhatsApp →'}
        </button>

        {flujo && (
          <div className="ani-s">
            <div className="card-vio" style={{ padding:'1rem',marginBottom:12 }}>
              <p style={{ fontWeight:700,color:'var(--t1)',marginBottom:4 }}>{flujo.titulo}</p>
              <p style={{ fontSize:12,color:'var(--t2)' }}>{flujo.descripcion}</p>
            </div>
            <div style={{ display:'flex',flexDirection:'column',gap:10 }}>
              {flujo.mensajes?.map((m,i)=>(
                <div key={i} className="card" style={{ padding:'1rem' }}>
                  <div style={{ display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:8 }}>
                    <div style={{ display:'flex',gap:8,alignItems:'center' }}>
                      <span style={{ width:24,height:24,borderRadius:6,background:'rgba(124,92,252,.15)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:11,fontWeight:700,color:'var(--vio3)',flexShrink:0 }}>{m.paso}</span>
                      <p style={{ fontSize:11,color:'var(--t3)' }}>{m.momento}</p>
                    </div>
                  </div>
                  <div className="cblock" style={{ marginBottom:8,whiteSpace:'pre-wrap' }}>{m.texto}</div>
                  <p style={{ fontSize:11,color:'var(--vio3)',marginBottom:8 }}>→ {m.objetivo}</p>
                  <button onClick={()=>copiar(`m${i}`,m.texto)} className="btn btn-ghost" style={{ width:'100%',padding:'7px',fontSize:12 }}>
                    {copiado===`m${i}`?'✓ Copiado':'Copiar mensaje'}
                  </button>
                </div>
              ))}
            </div>
            {flujo.consejo && (
              <div style={{ background:'rgba(251,191,36,.07)',border:'1px solid rgba(251,191,36,.2)',borderRadius:12,padding:'12px 14px',marginTop:12 }}>
                <p style={{ fontSize:12,color:'var(--warn)' }}>💡 {flujo.consejo}</p>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
