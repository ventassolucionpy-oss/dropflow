import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { createServerSupabase } from '@/lib/supabase-server'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export async function POST(req: NextRequest) {
  try {
    const supabase = await createServerSupabase()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

    const { producto, categoria, precioVenta, margenPct, angulo, productoId } = await req.json()

    if (!producto || !angulo) {
      return NextResponse.json({ error: 'producto y angulo son requeridos' }, { status: 400 })
    }

    const precioPYG = parseInt(precioVenta?.replace(/\D/g, '') || '0')
    const precioDisplay = precioPYG > 0 ? `Gs. ${precioPYG.toLocaleString('es-PY')}` : 'precio a confirmar'

    const prompt = `Sos un experto en Meta Ads para dropshipping COD en Paraguay. Creás copies que venden productos físicos a clase media paraguaya en Facebook e Instagram.

PRODUCTO: ${producto}
CATEGORÍA: ${categoria || 'General'}
PRECIO: ${precioDisplay}
MARGEN: ${margenPct || '~45'}%
ÁNGULO DE VENTA: ${angulo}
MÉTODO DE PAGO: Contra entrega (COD) — el cliente paga cuando recibe
MERCADO: Paraguay — consumidor que desconfía de pagar por adelantado, sensible al precio, responde a prueba social local

REGLAS del copy exitoso para Paraguay COD:
1. Hook: primera línea debe parar el scroll en 1.5 segundos. Directo al dolor/beneficio.
2. Cuerpo: máximo 3 puntos, sin tecnicismos, lenguaje natural paraguayo (no muy argento, no muy mexicano)
3. CTA: siempre aclarar "Pagás al recibir en tu casa" o "Sin pagar por adelantado" — reduce la fricción máxima
4. No usar palabras: "increíble", "revolucionario", "sorprendente", "fantástico"
5. Emojis: 3-5 máximo, estratégicos, no decorativos

Generá el copy con el ángulo "${angulo}". Respondé SOLO con JSON válido, sin markdown, sin texto extra:

{
  "hook": "primera línea — para el scroll",
  "cuerpo": "texto de 2-3 oraciones que desarrolla el ángulo",
  "cta": "llamada a la acción con la mención COD",
  "emoji_set": "3-5 emojis sugeridos para intercalar",
  "consejo_visual": "qué imagen o video usar con este copy"
}`

    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 600,
      messages: [{ role: 'user', content: prompt }],
    })

    const text = response.content[0].type === 'text' ? response.content[0].text : ''
    const clean = text.replace(/```json|```/g, '').trim()
    const copy = JSON.parse(clean)

    // Guardar en DB
    const { data: saved } = await supabase.from('copies').insert({
      user_id:     user.id,
      producto_id: productoId || null,
      angulo,
      hook:        copy.hook,
      cuerpo:      copy.cuerpo,
      cta:         copy.cta,
      emoji_set:   copy.emoji_set || '',
      estado:      'nuevo',
      notas:       copy.consejo_visual || '',
    }).select('id').single()

    return NextResponse.json({ copy, id: saved?.id })

  } catch (err) {
    console.error('[generar-copy]', err)
    return NextResponse.json({ error: 'Error generando copy' }, { status: 500 })
  }
}
