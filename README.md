# DropFlow — De cero a $3.000 USD/mes con Dropi + Meta Ads

Sistema completo para operadores de dropshipping COD en Paraguay que quieren
llegar a $3.000 USD/mes empezando con menos de $20/día en Meta Ads.

---

## ¿Qué hace esta herramienta?

| Módulo | Qué resuelve |
|---|---|
| **Validar producto** | Calcula si el margen soporta Meta Ads + rechazos COD. Te dice cuántos pedidos/día necesitás para $3k/mes. |
| **Generar copies** | IA (Claude) genera hook + cuerpo + CTA optimizado para Paraguay COD. 6 ángulos distintos. |
| **Trackear resultados** | Registrás gasto real + pedidos entregados/rechazados. Calcula ganancia neta real (no el ROAS inflado de Meta). |
| **Dashboard** | Muestra progreso hacia la meta mensual + proyección de fin de mes. |

---

## Deploy en 10 minutos

### 1. Clonar y preparar

```bash
git clone <este-repo>
cd dropflow
npm install
cp .env.local.example .env.local
```

### 2. Crear proyecto en Supabase (gratis)

1. Ir a [supabase.com](https://supabase.com) → New Project
2. Copiar **Project URL** y **anon key** (Settings → API)
3. Ir a **SQL Editor** → pegar y ejecutar todo el contenido de `supabase/schema.sql`
4. Ir a **Authentication → Settings** → habilitar Email confirmations si querés (opcional para MVP)

### 3. Obtener API key de Anthropic

1. Ir a [console.anthropic.com](https://console.anthropic.com)
2. API Keys → Create Key
3. Copiar la key `sk-ant-...`

### 4. Completar `.env.local`

```env
NEXT_PUBLIC_SUPABASE_URL=https://XXXXXXXX.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...
ANTHROPIC_API_KEY=sk-ant-...
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 5. Probar localmente

```bash
npm run dev
# Abrir http://localhost:3000
```

### 6. Deploy en Vercel (gratis)

```bash
# Opción A — CLI
npm i -g vercel
vercel

# Opción B — GitHub
# Push al repo → conectar en vercel.com → agregar env vars
```

En Vercel → Settings → Environment Variables, agregar las mismas 4 variables.

---

## Estructura del proyecto

```
dropflow/
├── app/
│   ├── page.tsx              # Landing
│   ├── auth/page.tsx         # Login / Registro
│   ├── dashboard/page.tsx    # Panel principal + meta mensual
│   ├── validar/page.tsx      # Validador de producto con márgenes
│   ├── copies/page.tsx       # Generador de copies con IA
│   ├── trackear/page.tsx     # Registro diario de resultados
│   └── api/
│       └── generar-copy/     # Endpoint que llama a Claude
├── components/
│   └── Navbar.tsx
├── lib/
│   ├── supabase.ts           # Cliente browser
│   ├── supabase-server.ts    # Cliente server
│   └── constants.ts         # Constantes Paraguay: FX, márgenes, tasas
├── supabase/
│   └── schema.sql            # Tablas + vistas + función progreso_meta
└── middleware.ts             # Protección de rutas
```

---

## La matemática de $3.000 USD/mes

Con un producto de Gs. 150.000 (≈$24 USD) y margen 45%:

| Número | Valor |
|---|---|
| Margen por venta | Gs. 67.500 ≈ $10.6 USD |
| Tasa de entrega Paraguay | 75% |
| Pedidos entregados necesarios/día | ~15 |
| Pedidos lanzados necesarios/día | ~20 |
| Presupuesto ads estimado | $60–80 USD/día |
| Ganancia neta estimada/día | $100 USD |

**Camino en 3 fases:**

1. **Semanas 1–4** ($15/día): Validar copy + producto. Encontrar el primero que dé ROAS ≥ 2.5x.
2. **Semanas 5–8** ($30–50/día): Escalar el ganador. Aprender la tasa de entrega real.
3. **Semanas 9–12** ($60–100/día): Escalar a $3k/mes. Empezar a testear Colombia.

---

## Por qué el "ROAS de Meta" miente con COD

Meta reporta una compra cuando el cliente hace el pedido.
En COD, el 25% de esos pedidos se rechazan — el cliente no paga.

Por eso DropFlow calcula el **CPV real** (Costo Por Venta entregada):

```
CPV real = Gasto ads / Pedidos entregados
         ≠ CPA de Meta (que incluye rechazados)
```

Si Meta dice CPA = $8 y tu tasa de entrega es 75%:
```
CPV real = $8 / 0.75 = $10.67 USD por venta real
```

Si tu margen es $10 USD → estás perdiendo dinero aunque Meta diga ROAS 3x.

---

## Actualizar el tipo de cambio

En `lib/constants.ts`, línea 7:
```ts
fx_usd: 6350,  // 1 USD = 6350 PYG — actualizar mensualmente
```

---

## Costos operativos estimados

| Servicio | Costo |
|---|---|
| Supabase | Gratis (hasta 500MB y 50.000 usuarios) |
| Vercel | Gratis (para 1 proyecto personal) |
| Anthropic API | ~$0.003 por copy generado |
| **Total infraestructura** | **≈ $0–3 USD/mes** |
