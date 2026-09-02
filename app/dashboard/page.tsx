'use client'
export const dynamic = 'force-dynamic'
import { useState, useEffect } from 'react'
import Navbar from '@/components/Navbar'
import Link from 'next/link'
import { createClient } from '@/lib/supabase'

const META_MES = 3000
const FX = 6350

type Resumen = { ganancia_neta_usd:number; gasto_ads_usd:number; pedidos_entregados:number; pedidos_rechazados:number; tasa_entrega_pct:number; roas_meta:number }

function StatCard({ label, value, sub, color='var(--t1)', href }:{ label:string; value:string; sub?:string; color?:string; href?:string }) {
  const inner = (
    <div className="card" style={{ padding:'14px', height:'100%' }}>
      <p style={{ fontSize:22, fontWeight:700, color, lineHeight:1, marginBottom:4 }}>{value}</p>
      <p style={{ fontSize:12, color:'var(--t1)', fontWeight:600 }}>{label}</p>
      {sub && <p style={{ fontSize:10, color:'var(--t3)', marginTop:2 }}>{sub}</p>}
    </div>
  )
  if (href) return <Link href={href} style={{ textDecoration:'none', display:'block' }}>{inner}</Link>
  return inner
}

const PASOS = [
  { n:'1', label:'Evaluar producto', desc:'Evaluador Dropi → 14 preguntas', href:'/sourcing', done:false },
  { n:'2', label:'Registrar en Mis Productos', desc:'Costo Dropi + precio ideal automático', href:'/productos', done:false },
  { n:'3', label:'Construir la oferta', desc:'Framework Hormozi + checkout Dropi', href:'/oferta', done:false },
  { n:'4', label:'Crear buyer persona', desc:'Perfil psicológico del comprador PY', href:'/buyer-persona', done:false },
  { n:'5', label:'Generar copies y hooks', desc:'Meta Ads Pro → estructura + creativos', href:'/meta-ads', done:false },
  { n:'6', label:'Lanzar campaña', desc:'ABO/CBO configurado por experto', href:'/meta-ads', done:false },
  { n:'7', label:'Registrar resultados', desc:'Tracking diario → KPIs reales', href:'/trackear', done:false },
  { n:'8', label:'Analizar en War Room', desc:'Escalar, mantener o matar', href:'/war-room', done:false },
]

export default function DashboardPage() {
  const supabase = createClient()
  const [nombre, setNombre] = useState('')
  const [hoy, setHoy] = useState<Resumen|null>(null)
  const [mes, setMes] = useState<{ ganancia:number; dias:number; proyeccion:number }|null>(null)
  const [nProductos, setNProductos] = useState(0)
  const [nCopies, setNCopies] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const cargar = async () => {
      const { data:{ user } } = await supabase.auth.getUser()
      if (!user) return

      const { data: perfil } = await supabase.from('perfil').select('nombre').eq('id', user.id).single()
      setNombre(perfil?.nombre || user.email?.split('@')[0] || 'operador')

      const hoyStr = new Date().toISOString().split('T')[0]
      const { data: hoyData } = await supabase.from('resumen_financiero').select('*').eq('user_id', user.id).eq('fecha', hoyStr)
      if (hoyData?.length) {
        const agg = hoyData.reduce((acc:Resumen, r:any) => ({
          ganancia_neta_usd: acc.ganancia_neta_usd + (r.ganancia_neta_usd||0),
          gasto_ads_usd: acc.gasto_ads_usd + (r.gasto_ads_usd||0),
          pedidos_entregados: acc.pedidos_entregados + (r.pedidos_entregados||0),
          pedidos_rechazados: acc.pedidos_rechazados + (r.pedidos_rechazados||0),
          tasa_entrega_pct: r.tasa_entrega_pct||75,
          roas_meta: r.roas_meta||0,
        }), { ganancia_neta_usd:0, gasto_ads_usd:0, pedidos_entregados:0, pedidos_rechazados:0, tasa_entrega_pct:75, roas_meta:0 })
        setHoy(agg)
      }

      const mesInicio = new Date(); mesInicio.setDate(1)
      const { data: mesData } = await supabase.from('resumen_financiero').select('ganancia_neta_usd,fecha').eq('user_id', user.id).gte('fecha', mesInicio.toISOString().split('T')[0])
      if (mesData?.length) {
        const total = mesData.reduce((s:number,r:any)=>s+(r.ganancia_neta_usd||0), 0)
        const dias = mesData.length
        const diasEnMes = new Date(new Date().getFullYear(), new Date().getMonth()+1, 0).getDate()
        setMes({ ganancia:total, dias, proyeccion: dias>0 ? (total/dias)*diasEnMes : 0 })
      }

      const [{ count:pc }, { count:cc }] = await Promise.all([
        supabase.from('productos').select('*',{count:'exact',head:true}).eq('user_id',user.id).eq('estado','activo'),
        supabase.from('copies').select('*',{count:'exact',head:true}).eq('user_id',user.id).eq('estado','ganador'),
      ])
      setNProductos(pc||0); setNCopies(cc||0)
      setLoading(false)
    }
    cargar()
  }, [supabase])

  const proyeccion = mes?.proyeccion || 0
  const pct = Math.min(proyeccion / META_MES * 100, 100)

  return (
    <div className="pb-nav">
      <Navbar/>
      <main style={{ maxWidth:520, margin:'0 auto', padding:'1.5rem 1rem' }}>

        {/* Header */}
        <div className="ani-f" style={{ marginBottom:'1.5rem' }}>
          <p style={{ fontSize:12, color:'var(--t3)', marginBottom:4 }}>
            {new Date().toLocaleDateString('es-PY', { weekday:'long', day:'numeric', month:'long' })}
          </p>
          <h1 style={{ fontSize:22, fontWeight:700, color:'var(--t1)' }}>
            Hola, <span style={{ color:'var(--vio2)' }}>{nombre}</span>
          </h1>
        </div>

        {/* Meta del mes */}
        <div className="card-vio ani-s" style={{ padding:'1.25rem', marginBottom:12 }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:12 }}>
            <div>
              <p className="lbl" style={{ marginBottom:6 }}>Meta del mes</p>
              <p style={{ fontSize:32, fontWeight:700, lineHeight:1,
                color: proyeccion>=3000 ? 'var(--good)' : proyeccion>=1500 ? 'var(--warn)' : 'var(--t1)' }}>
                ${Math.round(mes?.ganancia||0).toLocaleString()}
              </p>
              <p style={{ fontSize:12, color:'var(--t3)', marginTop:4 }}>de ${META_MES.toLocaleString()} USD</p>
            </div>
            <div style={{ textAlign:'right' }}>
              <p className="lbl" style={{ marginBottom:6 }}>Proyección</p>
              <p style={{ fontSize:20, fontWeight:700, color: proyeccion>=3000?'var(--good)':proyeccion>=1500?'var(--warn)':'var(--t3)' }}>
                ${Math.round(proyeccion).toLocaleString()}
              </p>
            </div>
          </div>
          <div className="pbar" style={{ marginBottom:8 }}><div className="pfill" style={{ width:`${pct}%` }}/></div>
          <div style={{ display:'flex', justifyContent:'space-between' }}>
            <p style={{ fontSize:11, color:'var(--t3)' }}>{pct.toFixed(1)}% completado</p>
            <p style={{ fontSize:11, color:'var(--t3)' }}>{mes?.dias||0} días con datos</p>
          </div>
          {mes && mes.dias>0 && (
            <div style={{ marginTop:10, padding:'8px 12px', borderRadius:8,
              background: proyeccion>=3000 ? 'rgba(52,211,153,.1)' : proyeccion>=1500 ? 'rgba(251,191,36,.08)' : 'rgba(248,113,113,.08)',
              border: `1px solid ${proyeccion>=3000?'rgba(52,211,153,.2)':proyeccion>=1500?'rgba(251,191,36,.2)':'rgba(248,113,113,.2)'}`,
            }}>
              <p style={{ fontSize:12, color: proyeccion>=3000?'var(--good)':proyeccion>=1500?'var(--warn)':'var(--bad)' }}>
                {proyeccion>=3000 ? `✓ En camino — promedio $${(mes.ganancia/mes.dias).toFixed(1)}/día` :
                 proyeccion>=1500 ? `⚡ Necesitás $${((3000-mes.ganancia)/Math.max(30-mes.dias,1)).toFixed(1)}/día más para llegar` :
                 `↑ Acelerá — promedio actual $${(mes.ganancia/mes.dias).toFixed(1)}/día`}
              </p>
            </div>
          )}
        </div>

        {/* Stats de hoy */}
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:8, marginBottom:12 }}>
          <StatCard label="Hoy" value={hoy ? `$${hoy.ganancia_neta_usd>=0?'+':''}${hoy.ganancia_neta_usd.toFixed(0)}` : '$—'}
            color={!hoy?'var(--t3)':hoy.ganancia_neta_usd>=0?'var(--good)':'var(--bad)'} sub="ganancia neta" href="/trackear"/>
          <StatCard label="Entregados" value={hoy?String(hoy.pedidos_entregados):'—'} sub={`${hoy?.tasa_entrega_pct?.toFixed(0)||75}% tasa`} href="/trackear"/>
          <StatCard label="Ads hoy" value={hoy?`$${hoy.gasto_ads_usd.toFixed(0)}`:'$—'} color="var(--t2)" sub="gastados" href="/trackear"/>
        </div>

        {/* Registrar hoy si no hay datos */}
        {!hoy && !loading && (
          <Link href="/trackear" style={{ textDecoration:'none', display:'block', marginBottom:12 }}>
            <div style={{ border:'1px dashed rgba(124,92,252,.4)', borderRadius:12, padding:'14px 16px', display:'flex', justifyContent:'space-between', alignItems:'center', background:'rgba(124,92,252,.05)' }}>
              <div>
                <p style={{ fontWeight:700, color:'var(--vio3)', fontSize:13 }}>+ Registrar resultados de hoy</p>
                <p style={{ fontSize:11, color:'var(--t3)', marginTop:2 }}>Gasto en ads + pedidos entregados y rechazados</p>
              </div>
              <span style={{ color:'var(--vio3)', fontSize:18 }}>→</span>
            </div>
          </Link>
        )}

        {/* Sistema */}
        <div className="card" style={{ padding:'1rem', marginBottom:12 }}>
          <p className="lbl" style={{ marginBottom:10 }}>Estado del sistema</p>
          <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
            {[
              { label:'Productos activos', value:nProductos, ok:nProductos>0, href:'/productos', accion:'Agregar →' },
              { label:'Copies ganadores', value:nCopies, ok:nCopies>0, href:'/copies', accion:'Generar →' },
              { label:'Meta mensual', value:`$${META_MES.toLocaleString()} USD`, ok:true },
            ].map((item,i) => (
              <div key={i} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'8px 0', borderBottom:i<2?'1px solid var(--brd)':'none' }}>
                <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                  <span style={{ width:6, height:6, borderRadius:'50%', background:item.ok?'var(--good)':'var(--warn)', flexShrink:0 }}/>
                  <span style={{ fontSize:12, color:'var(--t2)' }}>{item.label}</span>
                </div>
                <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                  <span style={{ fontSize:12, color:'var(--t1)', fontWeight:600 }}>{item.value}</span>
                  {!item.ok && item.href && (
                    <Link href={item.href} style={{ fontSize:11, color:'var(--vio3)', textDecoration:'none', fontWeight:600 }}>{item.accion}</Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Flujo completo — solo si es nuevo */}
        {!loading && nProductos===0 && (
          <div className="card-vio" style={{ padding:'1rem', marginBottom:12 }}>
            <p style={{ fontWeight:700, color:'var(--t1)', fontSize:14, marginBottom:12 }}>🗺️ Tu camino a $3.000/mes</p>
            {PASOS.map((p, i) => (
              <Link key={i} href={p.href} style={{ textDecoration:'none', display:'flex', gap:10, padding:'9px 0', borderBottom:i<PASOS.length-1?'1px solid rgba(255,255,255,.06)':'none', alignItems:'flex-start' }}>
                <span style={{ width:22, height:22, borderRadius:6, background:'rgba(124,92,252,.2)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:10, fontWeight:700, color:'var(--vio3)', flexShrink:0, marginTop:1 }}>{p.n}</span>
                <div style={{ flex:1 }}>
                  <p style={{ fontSize:13, fontWeight:600, color:'var(--t1)' }}>{p.label}</p>
                  <p style={{ fontSize:11, color:'var(--t3)' }}>{p.desc}</p>
                </div>
                <span style={{ color:'var(--t3)', fontSize:12 }}>→</span>
              </Link>
            ))}
          </div>
        )}

        {/* Quick links */}
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8 }}>
          {[
            { label:'War Room', desc:'Decisiones ahora', href:'/war-room', icon:'⚡' },
            { label:'Copies', desc:'Generar anuncio', href:'/copies', icon:'✍️' },
            { label:'KPIs', desc:'Ver métricas', href:'/kpis', icon:'📊' },
            { label:'A/B Tests', desc:'Comparar variantes', href:'/ab-tracker', icon:'🔬' },
          ].map(l => (
            <Link key={l.href} href={l.href} style={{ textDecoration:'none' }}>
              <div className="card" style={{ padding:'12px', display:'flex', gap:10, alignItems:'center' }}
                onMouseEnter={e=>(e.currentTarget.style.borderColor='rgba(124,92,252,.3)')}
                onMouseLeave={e=>(e.currentTarget.style.borderColor='var(--brd)')}>
                <span style={{ fontSize:20 }}>{l.icon}</span>
                <div>
                  <p style={{ fontSize:13, fontWeight:600, color:'var(--t1)' }}>{l.label}</p>
                  <p style={{ fontSize:10, color:'var(--t3)' }}>{l.desc}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>

      </main>
    </div>
  )
}
