import Link from 'next/link'

export default function LandingPage() {
  return (
    <main style={{ minHeight:'100vh', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:'4rem 1.5rem', background:'#07080F', position:'relative', overflow:'hidden' }}>

      {/* Background glow */}
      <div style={{ position:'absolute', top:'30%', left:'50%', transform:'translate(-50%,-50%)', width:500, height:400, borderRadius:'50%', background:'radial-gradient(ellipse, rgba(124,92,252,.12) 0%, transparent 70%)', pointerEvents:'none' }}/>

      {/* Grid */}
      <div style={{ position:'absolute', inset:0, backgroundImage:'linear-gradient(rgba(124,92,252,.04) 1px, transparent 1px), linear-gradient(90deg, rgba(124,92,252,.04) 1px, transparent 1px)', backgroundSize:'44px 44px', pointerEvents:'none' }}/>

      <div style={{ position:'relative', textAlign:'center', maxWidth:480 }}>

        {/* Badge */}
        <div style={{ display:'inline-flex', alignItems:'center', gap:8, padding:'6px 14px', border:'1px solid rgba(124,92,252,.3)', borderRadius:100, marginBottom:'2rem', background:'rgba(124,92,252,.08)' }}>
          <span style={{ width:6, height:6, borderRadius:'50%', background:'#34D399', animation:'pulse 2s ease infinite' }}/>
          <span style={{ fontSize:12, color:'#C4B0FF', fontWeight:500 }}>Paraguay · Dropi + Meta Ads</span>
        </div>

        <h1 style={{ fontSize:40, fontWeight:800, color:'#F0EFFF', lineHeight:1.1, letterSpacing:'-.025em', marginBottom:'1rem' }}>
          De cero a{' '}
          <span style={{ background:'linear-gradient(135deg, #9B7EFF, #C4B0FF)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>
            $3.000 USD
          </span>
          <br/>por mes
        </h1>

        <p style={{ fontSize:16, color:'#9892B8', marginBottom:'2.5rem', lineHeight:1.6 }}>
          Sistema completo de dropshipping COD para Paraguay.<br/>
          Menos de $20/día de inversión inicial en Meta Ads.
        </p>

        {/* Features */}
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginBottom:'2.5rem', textAlign:'left' }}>
          {[
            ['📦', 'Productos', 'Costo Dropi → precio ideal automático'],
            ['🎯', 'Meta Ads Pro', 'ABO/CBO con 10 años de expertise'],
            ['✍️', 'Copies con IA', 'Hook + cuerpo + CTA para PY COD'],
            ['📊', 'KPIs reales', 'ROAS real, no el inflado de Meta'],
            ['🔬', 'A/B Testing', 'Encontrá el anuncio ganador'],
            ['⚡', 'War Room', 'Decisiones de campaña en tiempo real'],
          ].map(([icon, title, desc]) => (
            <div key={title as string} style={{ background:'rgba(124,92,252,.06)', border:'1px solid rgba(124,92,252,.15)', borderRadius:12, padding:'12px 14px' }}>
              <p style={{ fontSize:18, marginBottom:4 }}>{icon}</p>
              <p style={{ fontSize:13, fontWeight:600, color:'#F0EFFF', marginBottom:2 }}>{title}</p>
              <p style={{ fontSize:11, color:'#5C5880' }}>{desc}</p>
            </div>
          ))}
        </div>

        <div style={{ display:'flex', gap:10, justifyContent:'center', flexWrap:'wrap' }}>
          <Link href="/auth" style={{ display:'inline-flex', alignItems:'center', gap:8, padding:'13px 28px', background:'#7C5CFC', color:'white', borderRadius:12, fontWeight:700, fontSize:15, textDecoration:'none', transition:'all .15s' }}>
            Empezar gratis →
          </Link>
          <Link href="/auth" style={{ display:'inline-flex', alignItems:'center', padding:'13px 20px', border:'1px solid rgba(124,92,252,.3)', color:'#C4B0FF', borderRadius:12, fontWeight:600, fontSize:14, textDecoration:'none' }}>
            Ya tengo cuenta
          </Link>
        </div>

        <p style={{ fontSize:12, color:'#5C5880', marginTop:16 }}>
          Sin tarjeta de crédito · Listo en 2 minutos · Infraestructura ~$0/mes
        </p>
      </div>
    </main>
  )
}
