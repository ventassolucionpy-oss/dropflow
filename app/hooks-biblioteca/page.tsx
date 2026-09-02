'use client'
export const dynamic = 'force-dynamic'
import { useState } from 'react'
import Navbar from '@/components/Navbar'

type Hook = { id:string; texto:string; angulo:string; categoria:string; formato:string; estrella:boolean; notas:string }

const HOOKS_BASE:Hook[] = [
  { id:'1', angulo:'Dolor', categoria:'Salud', formato:'Pregunta', estrella:true, notas:'CTR 3.2% — Masajeador Paraguay',
    texto:'¿Cuánto tiempo más vas a aguantar ese dolor de cuello antes de hacer algo?' },
  { id:'2', angulo:'Curiosidad', categoria:'General', formato:'Dato sorpresivo', estrella:true, notas:'',
    texto:'El 80% de los paraguayos que trabajan en escritorio tienen este problema y no lo saben.' },
  { id:'3', angulo:'Precio', categoria:'General', formato:'Comparación', estrella:false, notas:'',
    texto:'Por lo que gastás en pastillas un mes, podés eliminar el dolor para siempre.' },
  { id:'4', angulo:'Social Proof', categoria:'General', formato:'Testimonio', estrella:true, notas:'',
    texto:'María de Asunción lo pidió un martes. El jueves ya no sentía el dolor que la molestaba hace 2 años.' },
  { id:'5', angulo:'Urgencia', categoria:'General', formato:'Escasez', estrella:false, notas:'',
    texto:'Quedan 12 unidades con envío gratis a Asunción. Después del lunes vuelve al precio normal.' },
  { id:'6', angulo:'Aspiracional', categoria:'Belleza', formato:'Resultado', estrella:false, notas:'',
    texto:'Imaginate levantarte mañana y que tu piel luzca como hace 10 años. Sin cremas caras. Sin cirugías.' },
  { id:'7', angulo:'Miedo', categoria:'Salud', formato:'Consecuencia', estrella:true, notas:'',
    texto:'Si seguís ignorando esto, en 6 meses puede convertirse en algo mucho más serio.' },
  { id:'8', angulo:'Autoridad', categoria:'Salud', formato:'Experto', estrella:false, notas:'',
    texto:'Lo que los kinesiólogos recomiendan a sus pacientes cuando no pueden atenderlos todos los días.' },
]

const ANGULOS = ['Todos','Dolor','Curiosidad','Precio','Social Proof','Urgencia','Aspiracional','Miedo','Autoridad']
const FORMATOS = ['Todos','Pregunta','Dato sorpresivo','Comparación','Testimonio','Escasez','Resultado','Consecuencia','Experto']

export default function HooksBibliotecaPage() {
  const [hooks, setHooks] = useState<Hook[]>(HOOKS_BASE)
  const [filtroAngulo, setFiltroAngulo] = useState('Todos')
  const [filtroFormato, setFiltroFormato] = useState('Todos')
  const [soloEstrellas, setSoloEstrellas] = useState(false)
  const [busqueda, setBusqueda] = useState('')
  const [modal, setModal] = useState(false)
  const [copiado, setCopiado] = useState<string|null>(null)
  const [form, setForm] = useState({ texto:'', angulo:'Dolor', categoria:'General', formato:'Pregunta', notas:'' })

  const filtrados = hooks.filter(h => {
    if (soloEstrellas && !h.estrella) return false
    if (filtroAngulo !== 'Todos' && h.angulo !== filtroAngulo) return false
    if (filtroFormato !== 'Todos' && h.formato !== filtroFormato) return false
    if (busqueda && !h.texto.toLowerCase().includes(busqueda.toLowerCase())) return false
    return true
  })

  const toggleEstrella = (id:string) => setHooks(hs => hs.map(h => h.id===id ? {...h, estrella:!h.estrella} : h))

  const copiar = (id:string, texto:string) => {
    navigator.clipboard.writeText(texto)
    setCopiado(id)
    setTimeout(() => setCopiado(null), 2000)
  }

  const agregar = () => {
    if (!form.texto.trim()) return
    const nuevo:Hook = { id:Date.now().toString(), ...form, estrella:false }
    setHooks(h => [nuevo, ...h])
    setModal(false)
    setForm({ texto:'', angulo:'Dolor', categoria:'General', formato:'Pregunta', notas:'' })
  }

  const ANGULO_C:Record<string,string> = {
    'Dolor':'var(--bad)','Curiosidad':'var(--warn)','Precio':'var(--good)','Social Proof':'#93C5FD',
    'Urgencia':'var(--warn)','Aspiracional':'var(--vio3)','Miedo':'var(--bad)','Autoridad':'var(--good)',
  }

  return (
    <div className="pb-nav">
      <Navbar/>
      <main style={{ maxWidth:520, margin:'0 auto', padding:'1.5rem 1rem' }}>
        <div className="ani-f" style={{ marginBottom:'1.25rem' }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
            <div>
              <p className="lbl" style={{ marginBottom:4 }}>Copies y Creativos</p>
              <h1 style={{ fontSize:22, fontWeight:700, color:'var(--t1)' }}>Biblioteca de Hooks</h1>
              <p style={{ fontSize:13, color:'var(--t2)', marginTop:4 }}>Hooks ganadores guardados, filtrados por ángulo y formato. Agregá los tuyos cuando encuentres uno que funcione.</p>
            </div>
            <button onClick={()=>setModal(true)} className="btn btn-primary" style={{ padding:'8px 14px', fontSize:13, flexShrink:0, marginLeft:10 }}>+ Agregar</button>
          </div>
        </div>

        {/* Búsqueda */}
        <input value={busqueda} onChange={e=>setBusqueda(e.target.value)}
          placeholder="Buscar en la biblioteca..." className="inp" style={{ marginBottom:12 }}/>

        {/* Filtros */}
        <div style={{ display:'flex', gap:6, marginBottom:8, overflowX:'auto', paddingBottom:4 }}>
          {ANGULOS.map(a => (
            <button key={a} onClick={()=>setFiltroAngulo(a)} className="btn btn-ghost" style={{
              padding:'4px 10px', fontSize:11, flexShrink:0,
              background: filtroAngulo===a ? 'rgba(124,92,252,.15)' : 'transparent',
              color: filtroAngulo===a ? 'var(--vio3)' : 'var(--t3)',
              borderColor: filtroAngulo===a ? 'rgba(124,92,252,.35)' : 'var(--brd2)',
            }}>{a}</button>
          ))}
        </div>
        <div style={{ display:'flex', gap:6, marginBottom:14, overflowX:'auto', paddingBottom:4 }}>
          <button onClick={()=>setSoloEstrellas(!soloEstrellas)} className="btn btn-ghost" style={{
            padding:'4px 10px', fontSize:11, flexShrink:0,
            background: soloEstrellas ? 'rgba(251,191,36,.12)' : 'transparent',
            color: soloEstrellas ? 'var(--warn)' : 'var(--t3)',
            borderColor: soloEstrellas ? 'rgba(251,191,36,.3)' : 'var(--brd2)',
          }}>⭐ Solo favoritos</button>
          {FORMATOS.slice(1).map(f => (
            <button key={f} onClick={()=>setFiltroFormato(filtroFormato===f?'Todos':f)} className="btn btn-ghost" style={{
              padding:'4px 10px', fontSize:11, flexShrink:0,
              background: filtroFormato===f ? 'rgba(124,92,252,.15)' : 'transparent',
              color: filtroFormato===f ? 'var(--vio3)' : 'var(--t3)',
              borderColor: filtroFormato===f ? 'rgba(124,92,252,.35)' : 'var(--brd2)',
            }}>{f}</button>
          ))}
        </div>

        <p style={{ fontSize:11, color:'var(--t3)', marginBottom:10 }}>{filtrados.length} hooks</p>

        <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
          {filtrados.map(h => (
            <div key={h.id} className="card ani-s" style={{ padding:'14px 16px' }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:8 }}>
                <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
                  <span className="tag" style={{ fontSize:10, background:`${ANGULO_C[h.angulo]||'var(--vio)'}18`, color:ANGULO_C[h.angulo]||'var(--vio3)' }}>{h.angulo}</span>
                  <span className="tag tag-dim" style={{ fontSize:10 }}>{h.formato}</span>
                  {h.categoria !== 'General' && <span className="tag tag-dim" style={{ fontSize:10 }}>{h.categoria}</span>}
                </div>
                <div style={{ display:'flex', gap:6 }}>
                  <button onClick={()=>toggleEstrella(h.id)} style={{ background:'none', border:'none', cursor:'pointer', fontSize:16 }}>
                    {h.estrella ? '⭐' : '☆'}
                  </button>
                </div>
              </div>
              <p style={{ fontSize:14, color:'var(--t1)', lineHeight:1.55, marginBottom:10, fontStyle:'italic' }}>"{h.texto}"</p>
              {h.notas && <p style={{ fontSize:11, color:'var(--t3)', marginBottom:8 }}>📊 {h.notas}</p>}
              <button onClick={()=>copiar(h.id, h.texto)} className="btn btn-ghost" style={{ width:'100%', padding:'7px', fontSize:12 }}>
                {copiado===h.id ? '✓ Copiado' : 'Copiar hook'}
              </button>
            </div>
          ))}
        </div>

        {filtrados.length===0 && (
          <div style={{ textAlign:'center', padding:'2rem', color:'var(--t3)' }}>
            <p style={{ fontSize:13 }}>Sin resultados con estos filtros</p>
          </div>
        )}
      </main>

      {modal && (
        <div onClick={e=>{if(e.target===e.currentTarget)setModal(false)}} style={{ position:'fixed',inset:0,zIndex:100,background:'rgba(0,0,0,.7)',display:'flex',alignItems:'flex-end',justifyContent:'center' }}>
          <div style={{ background:'var(--card)',border:'1px solid var(--brd)',borderRadius:'20px 20px 0 0',width:'100%',maxWidth:520,padding:'1.5rem 1.25rem' }}>
            <h3 style={{ fontSize:17,fontWeight:700,color:'var(--t1)',marginBottom:'1rem' }}>Agregar hook</h3>
            <div style={{ display:'flex',flexDirection:'column',gap:12 }}>
              <div>
                <p style={{ fontSize:11,color:'var(--t3)',marginBottom:5,fontWeight:600 }}>HOOK *</p>
                <textarea value={form.texto} onChange={e=>setForm(f=>({...f,texto:e.target.value}))} placeholder="Escribí o pegá el hook acá..." rows={3} className="inp"/>
              </div>
              <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:10 }}>
                <div>
                  <p style={{ fontSize:11,color:'var(--t3)',marginBottom:5,fontWeight:600 }}>ÁNGULO</p>
                  <select value={form.angulo} onChange={e=>setForm(f=>({...f,angulo:e.target.value}))} className="inp">
                    {ANGULOS.slice(1).map(a=><option key={a}>{a}</option>)}
                  </select>
                </div>
                <div>
                  <p style={{ fontSize:11,color:'var(--t3)',marginBottom:5,fontWeight:600 }}>FORMATO</p>
                  <select value={form.formato} onChange={e=>setForm(f=>({...f,formato:e.target.value}))} className="inp">
                    {FORMATOS.slice(1).map(f=><option key={f}>{f}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <p style={{ fontSize:11,color:'var(--t3)',marginBottom:5,fontWeight:600 }}>NOTAS (CTR, producto, etc.)</p>
                <input value={form.notas} onChange={e=>setForm(f=>({...f,notas:e.target.value}))} placeholder="Ej: CTR 2.8% con masajeador" className="inp"/>
              </div>
              <div style={{ display:'flex',gap:8 }}>
                <button onClick={()=>setModal(false)} className="btn btn-ghost" style={{ flex:1,padding:'11px 0',fontSize:14 }}>Cancelar</button>
                <button onClick={agregar} disabled={!form.texto.trim()} className="btn btn-primary" style={{ flex:2,padding:'11px 0',fontSize:14 }}>Agregar</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
