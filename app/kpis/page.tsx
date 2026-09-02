'use client'
export const dynamic = 'force-dynamic'
import { useState, useEffect, useMemo } from 'react'
import Navbar from '@/components/Navbar'
import Link from 'next/link'
import { createClient } from '@/lib/supabase'

const FX=6350; const META_MES=3000; const TASA=0.75

export default function KpisPage(){
  const supabase=createClient()
  const [registros,setRegistros]=useState<any[]>([])
  const [loading,setLoading]=useState(true)
  const [periodo,setPeriodo]=useState<'7d'|'30d'>('30d')

  useEffect(()=>{
    const cargar=async()=>{
      setLoading(true)
      const {data:{user}}=await supabase.auth.getUser()
      if(!user)return
      const desde=new Date(Date.now()-(periodo==='7d'?7:30)*86400000).toISOString().split('T')[0]
      const {data}=await supabase.from('registros').select('*,productos(nombre,precio_venta,costo_dropi,costo_envio)').eq('user_id',user.id).gte('fecha',desde).order('fecha',{ascending:false})
      setRegistros(data||[])
      setLoading(false)
    }
    cargar()
  },[supabase,periodo])

  const kpis=useMemo(()=>{
    if(!registros.length) return null
    const gastoTotal=registros.reduce((s,r)=>s+(r.gasto_ads_usd||0),0)
    const entregadosTotal=registros.reduce((s,r)=>s+(r.pedidos_entregados||0),0)
    const rechazadosTotal=registros.reduce((s,r)=>s+(r.pedidos_rechazados||0),0)
    const totalFinal=entregadosTotal+rechazadosTotal
    const tasaReal=totalFinal>0?(entregadosTotal/totalFinal*100):0
    const revenuePYG=registros.reduce((s,r)=>s+(r.pedidos_entregados||0)*(r.precio_promedio||0),0)
    const revenueUSD=revenuePYG/FX
    const roasReal=gastoTotal>0?revenueUSD/gastoTotal:0
    const costoMerc=registros.reduce((s,r)=>{
      const p=r.productos
      if(!p)return s
      const margen=(p.precio_venta-(p.costo_dropi||0)-(p.costo_envio||0))/FX
      return s+(r.pedidos_entregados||0)*(p.costo_dropi||0)/FX
    },0)
    const gananciaNeta=revenueUSD-gastoTotal-costoMerc
    const dias=periodo==='7d'?7:30
    const gananciaDia=gananciaNeta/dias
    const proyMes=gananciaDia*30
    const cpaReal=entregadosTotal>0?gastoTotal/entregadosTotal:0
    const cpvReal=tasaReal>0?cpaReal/(tasaReal/100):0
    const roasMetaAvg=registros.filter(r=>r.roas_meta>0).reduce((s,r)=>s+r.roas_meta,0)/Math.max(registros.filter(r=>r.roas_meta>0).length,1)
    return{gastoTotal,entregadosTotal,rechazadosTotal,tasaReal,revenueUSD,roasReal,gananciaNeta,gananciaDia,proyMes,cpaReal,cpvReal,roasMetaAvg,diasConDatos:registros.length}
  },[registros])

  const pct=kpis?Math.min(kpis.proyMes/META_MES*100,100):0

  return(
    <div className="pb-nav"><Navbar/>
    <main style={{maxWidth:520,margin:'0 auto',padding:'1.5rem 1rem'}}>
      <div className="ani-f" style={{marginBottom:'1.25rem'}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start'}}>
          <div>
            <p className="lbl" style={{marginBottom:4}}>Análisis e Inteligencia</p>
            <h1 style={{fontSize:22,fontWeight:700,color:'var(--t1)'}}>KPIs y Métricas</h1>
          </div>
          <div style={{display:'flex',gap:4}}>
            {(['7d','30d']as const).map(p=>(
              <button key={p} onClick={()=>setPeriodo(p)} className="btn btn-ghost" style={{padding:'5px 12px',fontSize:12,background:periodo===p?'rgba(124,92,252,.15)':'transparent',color:periodo===p?'var(--vio3)':'var(--t3)',borderColor:periodo===p?'rgba(124,92,252,.35)':'var(--brd2)'}}>
                {p==='7d'?'7 días':'30 días'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading?<div className="card" style={{height:120,opacity:.3}}/>:!kpis?(
        <div className="card-vio" style={{padding:'2rem',textAlign:'center'}}>
          <p style={{fontWeight:700,marginBottom:8}}>Sin datos todavía</p>
          <p style={{fontSize:13,color:'var(--t2)',marginBottom:16}}>Registrá tus resultados diarios para ver los KPIs reales de tu negocio.</p>
          <Link href="/trackear" className="btn btn-primary" style={{padding:'9px 20px',fontSize:13,display:'inline-flex'}}>Ir a Tracking →</Link>
        </div>
      ):(
        <>
          {/* Meta del mes */}
          <div className="card-vio" style={{padding:'1rem',marginBottom:14}}>
            <div style={{display:'flex',justifyContent:'space-between',marginBottom:8}}>
              <div>
                <p className="lbl" style={{marginBottom:4}}>Proyección mensual</p>
                <p style={{fontSize:28,fontWeight:700,color:kpis.proyMes>=3000?'var(--good)':kpis.proyMes>=1500?'var(--warn)':'var(--bad)',lineHeight:1}}>
                  ${Math.round(kpis.proyMes).toLocaleString()}
                </p>
              </div>
              <div style={{textAlign:'right'}}>
                <p className="lbl" style={{marginBottom:4}}>Meta</p>
                <p style={{fontSize:16,fontWeight:600,color:'var(--t2)'}}>$3.000</p>
              </div>
            </div>
            <div className="pbar"><div className="pfill" style={{width:`${pct}%`}}/></div>
            <p style={{fontSize:11,color:'var(--t3)',marginTop:5}}>{pct.toFixed(1)}% de la meta · {kpis.diasConDatos} días con datos</p>
          </div>

          {/* KPIs grid */}
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,marginBottom:14}}>
            {[
              {l:'Ganancia neta',v:`$${kpis.gananciaNeta.toFixed(0)}`,sub:'período',c:kpis.gananciaNeta>0?'var(--good)':'var(--bad)'},
              {l:'Ganancia/día',v:`$${kpis.gananciaDia.toFixed(1)}`,sub:'promedio',c:kpis.gananciaDia>=100?'var(--good)':kpis.gananciaDia>0?'var(--warn)':'var(--bad)'},
              {l:'ROAS real',v:`${kpis.roasReal.toFixed(2)}x`,sub:'sobre entregados',c:kpis.roasReal>=2.8?'var(--good)':kpis.roasReal>=2.2?'var(--warn)':'var(--bad)'},
              {l:'ROAS Meta',v:`${kpis.roasMetaAvg.toFixed(2)}x`,sub:'reportado (inflado)',c:'var(--t2)'},
              {l:'Tasa entrega',v:`${kpis.tasaReal.toFixed(0)}%`,sub:`${kpis.entregadosTotal} / ${kpis.entregadosTotal+kpis.rechazadosTotal}`,c:kpis.tasaReal>=70?'var(--good)':kpis.tasaReal>=60?'var(--warn)':'var(--bad)'},
              {l:'CPV real',v:`$${kpis.cpvReal.toFixed(2)}`,sub:'costo por entregado',c:'var(--t2)'},
              {l:'Gasto ads',v:`$${kpis.gastoTotal.toFixed(0)}`,sub:'período',c:'var(--t2)'},
              {l:'Revenue USD',v:`$${kpis.revenueUSD.toFixed(0)}`,sub:'entregados',c:'var(--t2)'},
            ].map(k=>(
              <div key={k.l} className="card" style={{padding:'12px'}}>
                <p style={{fontSize:22,fontWeight:700,color:k.c,lineHeight:1,marginBottom:4}}>{k.v}</p>
                <p style={{fontSize:11,color:'var(--t1)',fontWeight:600}}>{k.l}</p>
                <p style={{fontSize:10,color:'var(--t3)'}}>{k.sub}</p>
              </div>
            ))}
          </div>

          {/* Alertas */}
          <div className="card" style={{padding:'1rem'}}>
            <p className="lbl" style={{marginBottom:10}}>Alertas del período</p>
            {kpis.tasaReal<65&&<p style={{fontSize:12,color:'var(--bad)',marginBottom:6}}>⚠ Tasa de entrega {kpis.tasaReal.toFixed(0)}% — muy baja. Revisá audiencias y descripción del producto.</p>}
            {kpis.roasReal<2.2&&kpis.gastoTotal>0&&<p style={{fontSize:12,color:'var(--bad)',marginBottom:6}}>⚠ ROAS {kpis.roasReal.toFixed(2)}x — por debajo del break-even (2.2x). Campaña no rentable.</p>}
            {kpis.roasMetaAvg>0&&kpis.roasReal>0&&(kpis.roasMetaAvg-kpis.roasReal)>0.8&&<p style={{fontSize:12,color:'var(--warn)',marginBottom:6}}>⚠ Meta dice ROAS {kpis.roasMetaAvg.toFixed(1)}x pero el real es {kpis.roasReal.toFixed(1)}x — los rechazos están inflando los números de Meta.</p>}
            {kpis.gananciaDia>=100&&<p style={{fontSize:12,color:'var(--good)',marginBottom:6}}>✓ Promedio ${ kpis.gananciaDia.toFixed(1)}/día — en camino a $3.000/mes.</p>}
            {kpis.roasReal>=2.8&&<p style={{fontSize:12,color:'var(--good)',marginBottom:6}}>✓ ROAS {kpis.roasReal.toFixed(2)}x sostenido — considerá escalar el presupuesto 25%.</p>}
            {kpis.tasaReal>=70&&kpis.roasReal>=2.2&&kpis.gananciaDia>=80&&<p style={{fontSize:12,color:'var(--good)'}}>✓ Todos los indicadores en zona verde. Mantené el ritmo.</p>}
          </div>
        </>
      )}
    </main></div>
  )
}
