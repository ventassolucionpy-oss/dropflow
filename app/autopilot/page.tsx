'use client'
export const dynamic = 'force-dynamic'
import { useState } from 'react'
import Navbar from '@/components/Navbar'
import Link from 'next/link'

type Regla = { id:string; nombre:string; activa:boolean; condicion:string; metrica:string; operador:string; valor:number; dias:number; acciones:string[]; color:string }

const REGLAS_DEFAULT:Regla[] = [
  { id:'1',nombre:'🚀 Escalar cuando ROAS es excelente',activa:true,condicion:'ROAS > 3.0x por 3 días consecutivos',metrica:'roas',operador:'>',valor:3.0,dias:3,acciones:['Subir presupuesto 25%','Notificar','Crear nuevas variantes de copy'],color:'rgba(52,211,153,.08)' },
  { id:'2',nombre:'⏸️ Pausar cuando ROAS es insostenible',activa:true,condicion:'ROAS < 1.5x por 2 días consecutivos',metrica:'roas',operador:'<',valor:1.5,dias:2,acciones:['Pausar campaña','Notificar urgente','Ir al War Room'],color:'rgba(248,113,113,.08)' },
  { id:'3',nombre:'⚠️ Alerta de fatiga de creativo',activa:true,condicion:'Frecuencia > 2.5 en cualquier ad set',metrica:'frecuencia',operador:'>',valor:2.5,dias:1,acciones:['Notificar','Sugerir crear nuevo copy','Ir al generador de copies'],color:'rgba(251,191,36,.08)' },
  { id:'4',nombre:'📈 Mantener escala conservadora',activa:false,condicion:'ROAS entre 2.5x y 3.0x por 5 días',metrica:'roas',operador:'entre',valor:2.5,dias:5,acciones:['Subir presupuesto 15%','Registrar en historial'],color:'rgba(96,165,250,.08)' },
  { id:'5',nombre:'🎯 Alerta tasa de entrega baja',activa:true,condicion:'Tasa de entrega < 65% (3 días)',metrica:'tasa_entrega',operador:'<',valor:65,dias:3,acciones:['Notificar','Revisar descripción del producto','Revisar públicos'],color:'rgba(251,191,36,.08)' },
]

export default function AutopilotPage() {
  const [reglas, setReglas] = useState<Regla[]>(REGLAS_DEFAULT)
  const [editando, setEditando] = useState<string|null>(null)

  const toggle = (id:string) => setReglas(rs=>rs.map(r=>r.id===id?{...r,activa:!r.activa}:r))

  return (
    <div className="pb-nav">
      <Navbar/>
      <main style={{ maxWidth:520,margin:'0 auto',padding:'1.5rem 1rem' }}>
        <div className="ani-f" style={{ marginBottom:'1.5rem' }}>
          <p className="lbl" style={{ marginBottom:4 }}>Campañas</p>
          <h1 style={{ fontSize:22,fontWeight:700,color:'var(--t1)' }}>Autopilot — Reglas</h1>
          <p style={{ fontSize:13,color:'var(--t2)',marginTop:4 }}>Configurá reglas que te alertan automáticamente cuándo escalar, pausar o crear nuevos creativos. Registrá las métricas diarias en Tracking y estas reglas se activan.</p>
        </div>

        <div style={{ background:'rgba(124,92,252,.07)',border:'1px solid rgba(124,92,252,.2)',borderRadius:12,padding:'12px 14px',marginBottom:20 }}>
          <p style={{ fontSize:12,color:'var(--vio3)',fontWeight:600,marginBottom:6 }}>Cómo funciona</p>
          <p style={{ fontSize:12,color:'var(--t2)',lineHeight:1.6 }}>Cargás los resultados del día en <Link href="/trackear" style={{ color:'var(--vio3)' }}>Tracking</Link>. Cada noche revisás estas reglas contra tus datos. Si alguna se activa, te dice exactamente qué hacer.</p>
        </div>

        <div style={{ display:'flex',flexDirection:'column',gap:10 }}>
          {reglas.map(r=>(
            <div key={r.id} className="card ani-s" style={{ background:r.activa?r.color:'transparent', border:`1px solid ${r.activa?'var(--brd2)':'var(--brd)'}` }}>
              <div style={{ padding:'14px 16px' }}>
                <div style={{ display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:8 }}>
                  <p style={{ fontWeight:700,fontSize:13,color:r.activa?'var(--t1)':'var(--t3)',flex:1,paddingRight:12 }}>{r.nombre}</p>
                  <button onClick={()=>toggle(r.id)} style={{
                    width:40,height:22,borderRadius:11,border:'none',cursor:'pointer',flexShrink:0,
                    background:r.activa?'var(--vio)':'var(--brd2)',transition:'all .2s',position:'relative',
                  }}>
                    <span style={{ position:'absolute',top:3,left:r.activa?20:3,width:16,height:16,borderRadius:'50%',background:'white',transition:'left .2s' }}/>
                  </button>
                </div>
                <div style={{ background:'rgba(0,0,0,.2)',borderRadius:8,padding:'8px 10px',marginBottom:8 }}>
                  <p style={{ fontSize:11,color:'var(--t2)',fontFamily:'monospace' }}>SI: {r.condicion}</p>
                </div>
                <p style={{ fontSize:10,color:'var(--t3)',fontWeight:700,marginBottom:4,letterSpacing:'.05em' }}>ENTONCES:</p>
                {r.acciones.map((a,i)=>(
                  <p key={i} style={{ fontSize:12,color:r.activa?'var(--t2)':'var(--t3)',marginBottom:2 }}>→ {a}</p>
                ))}
                {!r.activa && <p style={{ fontSize:11,color:'var(--t3)',marginTop:6,fontStyle:'italic' }}>Regla desactivada</p>}
              </div>
            </div>
          ))}
        </div>

        <div className="card" style={{ marginTop:20,padding:'1rem' }}>
          <p style={{ fontSize:12,fontWeight:700,color:'var(--t1)',marginBottom:12 }}>Métricas de referencia para Paraguay COD</p>
          {[
            ['ROAS break-even','≥ 2.2x (tasa entrega 75%)'],
            ['ROAS para escalar','≥ 2.8x por 3+ días'],
            ['ROAS para pausar','< 1.8x por 2+ días'],
            ['CTR bueno','> 1.5% (excelente > 2.5%)'],
            ['Frecuencia límite','> 2.5 → nuevo creativo'],
            ['Tasa entrega mínima','≥ 70% (PY promedio 75%)'],
          ].map(([k,v])=>(
            <div key={k} style={{ display:'flex',justifyContent:'space-between',padding:'7px 0',borderBottom:'1px solid var(--brd)' }}>
              <span style={{ fontSize:12,color:'var(--t2)' }}>{k}</span>
              <span style={{ fontSize:12,color:'var(--t1)',fontWeight:600,fontFamily:'monospace' }}>{v}</span>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}
