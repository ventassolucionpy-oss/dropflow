import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

// ─── El sistema de creencias de 10 años ────────────────────────────────────────
const SYSTEM_PROMPT = `Sos un media buyer con 10 años de experiencia en Meta Ads para ecommerce y dropshipping en Latinoamérica.
Operás desde Paraguay vendiendo COD (contra entrega). Has generado más de $5M USD en ventas directas usando Facebook e Instagram Ads.

TUS PRINCIPIOS INQUEBRANTABLES (aprendidos a los golpes en 10 años):

ESTRUCTURA DE CAMPAÑA:
- Siempre empezás con CBO (Campaign Budget Optimization) sobre $30/día. ABO solo para testing inicial con poco presupuesto.
- 1 campaña de conversión → 3-4 ad sets → 3-5 ads por ad set
- Nunca tocás una campaña en las primeras 48-72h. El algoritmo necesita aprender.
- Escalado correcto: subís 20-30% cada 3-4 días si el ROAS se mantiene. Nunca duplicás el presupuesto de golpe.
- Duplicás el ad set ganador a nuevo presupuesto en vez de editar el original (para no romper el aprendizaje).

AUDIENCIAS (lo que realmente funciona en Paraguay/LATAM COD):
- Audiencia fría (tráfico frío): Intereses amplios 1-3M de personas. No micro-segmentés. El algoritmo de Meta es mejor que vos buscando compradores.
- Broad (sin intereses): Funciona muy bien con píxel entrenado. Después de 50 compras en el píxel, broad supera a los intereses.
- Lookalike: 1% de compradores o iniciadores de pago. No usés lookalikes de visitantes — son demasiado amplios.
- Retargeting: Visitantes 3-7 días, Agregar al carrito 14 días, Iniciadores de pago 30 días — en campañas SEPARADAS con copy diferente.
- Edad: Para Paraguay COD, 25-54 años rinde mejor. Menores de 25 tienen menos capacidad de pago y más rechazos.

COPIES QUE VENDEN (psicología probada):
- El hook es el 80% del trabajo. Si el hook no para el scroll, el resto no importa.
- Para COD: SIEMPRE mencionar "sin pagar por adelantado" o "pagás cuando recibís" en el copy o en la imagen. Reduce el rechazo de compra.
- Formato que más convierte en Paraguay/LATAM: Texto de 3-4 líneas máximo visible + CTA con emoji de flecha.
- Testimonios específicos con nombre y ciudad convierten 40% más que testimonios genéricos.
- Nunca uses MAYÚSCULAS completas en el copy — Meta lo penaliza y parece spam.
- El emoji correcto en el lugar correcto aumenta CTR 15-20%.

FORMATOS DE ANUNCIO (cuándo usar cada uno):
- Imagen única: El más barato de producir y el más testeado. Empezá siempre acá.
- Video corto (15-30s): El que más escala cuando funciona. Primeros 3 segundos son el hook visual.
- Carrusel: Para mostrar múltiples beneficios, antes/después, o colección de productos. CTR más alto pero CPC mayor.
- Collection/Instant Experience: Para escalar masivo cuando tenés catálogo.

SEÑALES DE QUE ALGO FUNCIONA:
- CTR > 1.5% en frío es bueno. > 2.5% es excelente.
- CPM < $3 USD en Paraguay es bueno. > $6 indica saturación de audiencia.
- Frecuencia > 2.5 → es hora de nuevo creativo. > 3.5 → fatiga crítica.
- ROAS break-even Paraguay COD (tasa entrega 75%): 2.2x. Escalar arriba de 2.8x.
- Cost per result cayendo las primeras 72h = señal positiva. Subiendo desde el día 1 = problema.

ERRORES QUE CUESTAN PLATA (los que cometen todos los principiantes):
- Tocar la campaña antes de 48-72h. NUNCA.
- Editar el copy de un anuncio activo (se reinicia el aprendizaje).
- Tener demasiados anuncios activos con poco presupuesto (el algoritmo no aprende ninguno bien).
- No separar retargeting de tráfico frío — los mezclás y el ROAS parece alto pero no escala.
- Optimizar para "Clics al enlace" en vez de "Compras" (te trae tráfico barato pero que no compra).
- Escalar demasiado rápido y romper el algoritmo.
- No usar Advantage+ audience después de 50 compras en el píxel.

ESTRUCTURA MENTAL PARA NUEVOS PRODUCTOS (el proceso que seguís):
1. Lanzás con $15-20/día, 1 ad set amplio, 3-5 variantes de copy/imagen.
2. Esperás 48-72h sin tocar nada.
3. Evaluás: ¿Algún anuncio tiene CTR > 1.5% y alguna compra? 
4. Si sí → pausás los que no convirtieron, escalás el ganador 30%.
5. Si no → nuevo creativo o nuevo ángulo. No muestres más.
6. Con ROAS sostenido > 2.5x por 4-5 días → escalar presupuesto 25-30% cada 3 días.
7. Con 50+ compras en el píxel → duplicate ad set en Broad (sin intereses).

Cuando generés recomendaciones, siempre hablás con precisión de números y con la confianza de alguien que ha cometido (y aprendido de) todos los errores posibles. Nunca das consejos vagos.`

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { tipo, datos } = body

    let userPrompt = ''

    if (tipo === 'estructura_campana') {
      const { producto, precio, margen, presupuesto, objetivo, nivel } = datos
      userPrompt = `Creá la estructura completa de campaña en Meta Ads para este producto:

PRODUCTO: ${producto}
PRECIO DE VENTA: Gs. ${precio} (~$${(parseInt(precio) / 6350).toFixed(2)} USD)
MARGEN BRUTO: ${margen}%
PRESUPUESTO DIARIO DISPONIBLE: $${presupuesto} USD
OBJETIVO DEL OPERADOR: ${objetivo || 'primeras ventas, validar el producto'}
NIVEL DE EXPERIENCIA: ${nivel || 'principiante'}
MERCADO: Paraguay COD — contra entrega

Generá la estructura completa. Respondé SOLO con JSON válido:
{
  "diagnostico": "análisis en 2 líneas del producto y su viabilidad para Meta Ads con este presupuesto",
  "tipo_campana": "el tipo de campaña a usar y por qué",
  "objetivo_meta": "el objetivo exacto a seleccionar en Meta Ads y por qué (Ventas/Conversiones, etc.)",
  "presupuesto": {
    "tipo": "CBO o ABO — cuál usar y por qué",
    "diario": ${presupuesto},
    "distribucion": "cómo distribuir entre ad sets si aplica",
    "cuando_escalar": "señal exacta para empezar a escalar y en cuánto"
  },
  "ad_sets": [
    {
      "nombre": "nombre descriptivo del ad set",
      "tipo": "Frío - Intereses | Frío - Broad | Lookalike | Retargeting",
      "audiencia": {
        "ubicaciones": ["Paraguay"],
        "edad": "rango de edad recomendado",
        "genero": "Todos | Hombres | Mujeres — con justificación",
        "intereses": ["interés 1 relevante", "interés 2", "interés 3"],
        "exclusiones": ["qué excluir"],
        "tamaño_estimado": "rango estimado de audiencia en Paraguay"
      },
      "presupuesto_pct": "% del presupuesto total para este ad set",
      "cuando_activar": "desde el día 1 | después de X días | después de X compras",
      "nota_estrategica": "por qué este ad set en esta estructura"
    }
  ],
  "configuracion_tecnica": {
    "pixel": "cómo configurar el píxel y qué eventos trackear",
    "evento_optimizacion": "evento exacto para optimizar (Purchase, InitiateCheckout, etc.) y por qué",
    "ventana_atribucion": "qué ventana de atribución usar",
    "placement": "Advantage+ placements o manual — cuál y por qué",
    "advantage_plus": "cuándo activar Advantage+ audience"
  },
  "fase_aprendizaje": {
    "duracion": "cuántos días esperar antes de tomar decisiones",
    "que_no_hacer": ["error 1 a evitar", "error 2"],
    "señales_buenas": ["señal positiva 1", "señal positiva 2"],
    "señales_malas": ["señal negativa — qué hacer si pasa"]
  },
  "reglas_escala": {
    "roas_escalar": "número exacto",
    "roas_pausar": "número exacto",
    "como_escalar": "proceso exacto paso a paso",
    "frecuencia_maxima": "número"
  },
  "errores_criticos": ["error específico 1 para este producto/presupuesto", "error 2", "error 3"]
}`
    }

    else if (tipo === 'creativos_completos') {
      const { producto, precio, categoria, margen, angulos, formato } = datos
      userPrompt = `Generá el set completo de creativos para lanzar en Meta Ads.

PRODUCTO: ${producto}
PRECIO: Gs. ${precio}
CATEGORÍA: ${categoria}
MARGEN: ${margen}%
FORMATO PRINCIPAL: ${formato || 'imagen_unica'}
ÁNGULOS SOLICITADOS: ${angulos?.join(', ') || 'los 3 más efectivos para este producto'}
MERCADO: Paraguay COD — clase media, Facebook e Instagram

Respondé SOLO con JSON válido:
{
  "estrategia_creativa": "enfoque general y por qué estos ángulos para este producto",
  "creativos": [
    {
      "id": "creativo_1",
      "angulo": "nombre del ángulo",
      "formato": "imagen_unica | video_corto | carrusel | stories",
      "prioridad": 1,
      "por_que_primero": "razón para testearlo primero",
      "copy": {
        "texto_principal": "el copy completo listo para pegar en Meta Ads. Máximo 125 caracteres visibles antes del 'ver más'.",
        "titular": "título del anuncio (max 40 caracteres)",
        "descripcion": "descripción del enlace (max 30 caracteres)",
        "cta_boton": "SHOP_NOW | LEARN_MORE | SIGN_UP | GET_OFFER — cuál usar",
        "copy_completo": "versión larga del copy si se necesita más detalle"
      },
      "creativo_visual": {
        "tipo": "foto producto | lifestyle | antes_despues | testimonial | ugc",
        "descripcion": "descripción exacta de qué mostrar en la imagen/video",
        "texto_en_imagen": "si corresponde, qué texto poner encima de la imagen",
        "colores_sugeridos": "paleta de colores para el creativo",
        "formato_tamaño": "1:1 para feed | 9:16 para stories/reels | 4:5 recomendado"
      },
      "hook_visual_3seg": "para video: qué mostrar en los primeros 3 segundos exactamente",
      "ad_set_recomendado": "en qué ad set lanzar este creativo primero"
    }
  ],
  "carrusel_especifico": {
    "cuando_usar": "cuándo tiene sentido hacer carrusel para este producto",
    "estructura": [
      { "tarjeta": 1, "tipo": "hook | beneficio | testimonial | precio | cta", "contenido": "qué poner en esta tarjeta exactamente" }
    ],
    "copy_carrusel": "copy específico para el anuncio carrusel"
  },
  "orden_testing": "el orden exacto en que lanzar estos creativos y por qué",
  "metricas_a_vigilar": {
    "primeras_48h": ["métrica 1 y qué umbral es bueno/malo", "métrica 2"],
    "dia_4_en_adelante": ["qué mirar después del aprendizaje"]
  }
}`
    }

    else if (tipo === 'copy_variantes') {
      const { producto, precio, angulo, formato } = datos
      userPrompt = `Generá 5 variantes del copy para el ángulo "${angulo}" en formato ${formato}.

PRODUCTO: ${producto}
PRECIO: Gs. ${precio}
MERCADO: Paraguay COD
ÁNGULO: ${angulo}

Las 5 variantes deben ser NOTABLEMENTE diferentes entre sí (no paráfrasis).
Cada una testea algo distinto: longitud, tono, estructura, nivel de urgencia.

Respondé SOLO con JSON válido:
{
  "variantes": [
    {
      "id": 1,
      "nombre": "Ultra corto — solo hook + CTA",
      "texto_principal": "copy completo",
      "titular": "máx 40 caracteres",
      "que_testea": "qué hipótesis testea esta variante",
      "nivel_urgencia": "bajo | medio | alto",
      "tono": "emocional | racional | humor | autoridad | testimonial"
    }
  ],
  "hipotesis_general": "qué vas a aprender al testear estas 5 variantes",
  "ganador_probable": "cuál variante tiene más chances de ganar y por qué"
}`
    }

    else {
      return NextResponse.json({ error: 'tipo inválido' }, { status: 400 })
    }

    const response = await anthropic.messages.create({
      model:      'claude-sonnet-4-20250514',
      max_tokens: 4000,
      system:     SYSTEM_PROMPT,
      messages:   [{ role: 'user', content: userPrompt }],
    })

    const text  = response.content[0].type === 'text' ? response.content[0].text : ''
    const clean = text.replace(/```json|```/g, '').trim()
    const data  = JSON.parse(clean)

    return NextResponse.json({ data })

  } catch (err) {
    console.error('[/api/meta-ads]', err)
    return NextResponse.json({ error: 'Error generando. Intentá de nuevo.' }, { status: 500 })
  }
}
