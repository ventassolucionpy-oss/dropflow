'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState } from 'react'
import { createClient } from '@/lib/supabase'

const NAV = [
  { href: '/dashboard', label: 'Inicio' },
  { href: '/productos',  label: 'Productos' },
  { href: '/meta-ads',   label: 'Meta Ads' },
  { href: '/trackear',   label: 'Tracking' },
]

const TOOLS = [
  {
    g: '1 · Producto',
    items: [
      { href: '/productos',           label: 'Mis Productos',           desc: 'Registrar costos Dropi y precio ideal' },
      { href: '/validador-producto',  label: 'Validador',               desc: '14 preguntas antes de gastar' },
      { href: '/validar',             label: 'Calculadora de margen',   desc: 'Margen, CPV real, pedidos/día' },
      { href: '/precios-psicologicos',label: 'Precios psicológicos',    desc: 'Cuál precio maximiza ganancia' },
      { href: '/rentabilidad',        label: 'Rentabilidad',            desc: 'Proyección completa antes de lanzar' },
      { href: '/oferta',              label: 'Constructor de oferta',   desc: 'Framework Hormozi — oferta irresistible' },
      { href: '/checkout-dropi',      label: 'Checkout Dropi',          desc: 'Optimizar descripción y copy en Dropi' },
      { href: '/upsell',              label: 'Upsell & Bundles',        desc: 'Aumentar ticket promedio COD' },
      { href: '/sourcing',            label: 'Evaluador Dropi',         desc: 'Analizar productos antes de activar' },
    ]
  },
  {
    g: '2 · Copies y Creativos',
    items: [
      { href: '/copies',              label: 'Generar Copies',          desc: 'Hook + cuerpo + CTA para Paraguay COD' },
      { href: '/buyer-persona',       label: 'Buyer Persona',           desc: 'Perfil psicológico del comprador' },
      { href: '/comparador-copies',   label: 'Comparar Copies',         desc: 'IA puntúa y ordena tus copies' },
      { href: '/hooks-biblioteca',    label: 'Biblioteca de Hooks',     desc: 'Hooks ganadores guardados y filtrados' },
      { href: '/testimonios',         label: 'Testimonios',             desc: 'Generar testimonios creíbles PY' },
      { href: '/spy',                 label: 'Spy de Competencia',      desc: 'Analizar y mejorar ads rivales' },
    ]
  },
  {
    g: '3 · Campañas Meta Ads',
    items: [
      { href: '/meta-ads',            label: 'Meta Ads Pro',            desc: 'ABO/CBO estructura + creativos completos' },
      { href: '/war-room',            label: 'War Room',                desc: 'Decisiones de campaña en tiempo real' },
      { href: '/meta-tracker',        label: 'Meta Tracker CSV',        desc: 'Analizar CSV de Meta con IA' },
      { href: '/ab-tracker',          label: 'A/B Tracker',             desc: 'Trackear variantes y encontrar ganadora' },
      { href: '/presupuesto-escalado',label: 'Plan de Presupuesto',     desc: 'Cómo distribuir para llegar a $3k' },
      { href: '/autopilot',           label: 'Autopilot de Reglas',     desc: 'Alertas y reglas automáticas' },
    ]
  },
  {
    g: '4 · Ventas y Conversión',
    items: [
      { href: '/whatsapp-biz',        label: 'WhatsApp Business',       desc: 'Flujos de venta y respuestas rápidas' },
      { href: '/email-flows',         label: 'Email Flows',             desc: 'Secuencias de seguimiento' },
      { href: '/cro',                 label: 'CRO Landing Page',        desc: 'Optimizar página de destino' },
    ]
  },
  {
    g: '5 · Análisis e Inteligencia',
    items: [
      { href: '/copy-intelligence',   label: 'Copy Intelligence',       desc: 'Patrones ganadores de tus datos' },
      { href: '/postmortem',          label: 'Post-mortem Campaña',     desc: 'Aprender de campañas que terminaron' },
      { href: '/trackear',            label: 'Resultados Diarios',      desc: 'Registrar gasto y entregas' },
      { href: '/kpis',                label: 'KPIs & Métricas',         desc: 'Panel de indicadores clave' },
      { href: '/dashboard',           label: 'Dashboard P&L',           desc: 'Progreso hacia $3.000/mes' },
    ]
  },
]

export default function Navbar() {
  const path = usePathname()
  const router = useRouter()
  const supabase = createClient()
  const [open, setOpen] = useState(false)

  const logout = async () => { await supabase.auth.signOut(); router.push('/') }

  return (
    <>
      <nav style={{
        background: 'rgba(7,8,15,.92)', borderBottom: '1px solid #1E2130',
        backdropFilter: 'blur(16px)', position: 'sticky', top: 0, zIndex: 50,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 1rem', height: '52px',
      }}>
        <Link href="/dashboard" style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}>
          <span style={{ width: 7, height: 7, borderRadius: 2, background: '#7C5CFC', display: 'inline-block' }} />
          <span style={{ fontWeight: 700, fontSize: 13, letterSpacing: '.06em', color: '#C4B0FF' }}>DROPFLOW</span>
        </Link>

        {/* Desktop nav */}
        <div style={{ display: 'flex', gap: 2 }} className="hidden sm:flex">
          {NAV.map(n => (
            <Link key={n.href} href={n.href} style={{
              padding: '6px 14px', borderRadius: 8, fontSize: 13, fontWeight: 500,
              color: path === n.href ? '#C4B0FF' : '#9892B8',
              background: path === n.href ? 'rgba(124,92,252,.15)' : 'transparent',
              textDecoration: 'none', transition: 'all .15s',
            }}>{n.label}</Link>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button onClick={() => setOpen(!open)} style={{
            display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px',
            border: '1px solid #252838', borderRadius: 8, background: open ? 'rgba(124,92,252,.12)' : 'transparent',
            color: open ? '#C4B0FF' : '#9892B8', fontSize: 12, fontWeight: 600, cursor: 'pointer',
            fontFamily: 'inherit',
          }}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <rect x="0" y="0" width="6" height="6" rx="1.5" fill="currentColor" opacity=".7"/>
              <rect x="8" y="0" width="6" height="6" rx="1.5" fill="currentColor" opacity=".7"/>
              <rect x="0" y="8" width="6" height="6" rx="1.5" fill="currentColor" opacity=".7"/>
              <rect x="8" y="8" width="6" height="6" rx="1.5" fill="currentColor" opacity=".7"/>
            </svg>
            <span className="hidden sm:inline">Herramientas</span>
          </button>
          <button onClick={logout} className="hidden sm:block" style={{
            fontSize: 12, color: '#5C5880', cursor: 'pointer', background: 'none', border: 'none',
            fontFamily: 'inherit',
          }}>salir</button>
        </div>
      </nav>

      {/* Tools panel */}
      {open && <>
        <div onClick={() => setOpen(false)} style={{
          position: 'fixed', inset: 0, zIndex: 48, background: 'rgba(0,0,0,.5)',
        }} />
        <div style={{
          position: 'fixed', top: 52, right: 0, left: 0, zIndex: 49,
          background: '#0E1018', borderBottom: '1px solid #1E2130',
          maxHeight: 'calc(100vh - 52px)', overflowY: 'auto',
        }} className="sm:left-auto sm:right-4 sm:w-[520px] sm:rounded-b-2xl">
          <div style={{ padding: '1rem' }}>
            <p style={{ fontSize: 11, fontWeight: 600, letterSpacing: '.07em', textTransform: 'uppercase', color: '#5C5880', marginBottom: '1rem' }}>
              Todas las herramientas — flujo completo
            </p>
            <div style={{ display: 'grid', gap: '1rem' }}>
              {TOOLS.map(grupo => (
                <div key={grupo.g}>
                  <p style={{ fontSize: 11, fontWeight: 700, color: '#7C5CFC', marginBottom: '.5rem', letterSpacing: '.03em' }}>{grupo.g}</p>
                  <div style={{ display: 'grid', gap: 2 }}>
                    {grupo.items.map(item => (
                      <Link key={item.href} href={item.href} onClick={() => setOpen(false)} style={{
                        display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px',
                        borderRadius: 9, textDecoration: 'none', transition: 'background .12s',
                        background: path === item.href ? 'rgba(124,92,252,.12)' : 'transparent',
                      }}
                        onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,.04)')}
                        onMouseLeave={e => (e.currentTarget.style.background = path === item.href ? 'rgba(124,92,252,.12)' : 'transparent')}
                      >
                        <div style={{ flex: 1 }}>
                          <p style={{ fontSize: 12, fontWeight: 600, color: path === item.href ? '#C4B0FF' : '#F0EFFF' }}>{item.label}</p>
                          <p style={{ fontSize: 11, color: '#5C5880' }}>{item.desc}</p>
                        </div>
                        {path === item.href && <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#7C5CFC', flexShrink: 0 }} />}
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <button onClick={logout} style={{
              width: '100%', marginTop: '1rem', paddingTop: '.75rem',
              borderTop: '1px solid #1E2130', fontSize: 12, color: '#5C5880',
              cursor: 'pointer', background: 'none', border: 'none', borderTopWidth: 1,
              borderTopStyle: 'solid', borderTopColor: '#1E2130', fontFamily: 'inherit',
            }}>Cerrar sesión</button>
          </div>
        </div>
      </>}

      {/* Mobile bottom nav */}
      <nav className="sm:hidden" style={{
        position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 50,
        background: 'rgba(7,8,15,.96)', borderTop: '1px solid #1E2130',
        display: 'flex', justifyContent: 'space-around', padding: '8px 0 12px',
        backdropFilter: 'blur(16px)',
      }}>
        {[...NAV, { href: '#tools', label: 'Más' }].map(n => {
          const isTools = n.href === '#tools'
          const active = isTools ? open : path === n.href
          return (
            <button key={n.href} onClick={() => { if (isTools) setOpen(!open); else { router.push(n.href); setOpen(false) } }}
              style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
                padding: '4px 12px', borderRadius: 8, background: active ? 'rgba(124,92,252,.15)' : 'transparent',
                border: 'none', cursor: 'pointer', fontFamily: 'inherit',
              }}>
              <span style={{ fontSize: 9, fontWeight: 600, letterSpacing: '.04em', color: active ? '#C4B0FF' : '#5C5880' }}>
                {n.label.toUpperCase()}
              </span>
            </button>
          )
        })}
      </nav>
    </>
  )
}
