-- ══════════════════════════════════════════════════════════════
-- DROPFLOW — Schema completo
-- Ejecutar en: Supabase → SQL Editor → Run
-- ══════════════════════════════════════════════════════════════

-- ── 1. Extensiones ──────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ── 2. Perfil de usuario ────────────────────────────────────
CREATE TABLE IF NOT EXISTS perfil (
  id              UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  nombre          TEXT DEFAULT '',
  meta_diaria_usd INTEGER DEFAULT 100,    -- cuánto quiere ganar por día ($3k/mes ≈ $100/día)
  presupuesto_ads INTEGER DEFAULT 15,     -- USD/día disponibles para Meta Ads
  pais_principal  TEXT DEFAULT 'PY' CHECK (pais_principal IN ('PY','CO','MX')),
  onboarding_ok   BOOLEAN DEFAULT FALSE,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE perfil ENABLE ROW LEVEL SECURITY;
CREATE POLICY "perfil_own" ON perfil FOR ALL USING (auth.uid() = id);

-- Crear perfil automáticamente al registrarse
CREATE OR REPLACE FUNCTION crear_perfil()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO perfil (id) VALUES (NEW.id) ON CONFLICT DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_signup
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE crear_perfil();


-- ── 3. Productos testeados ───────────────────────────────────
-- Cada producto que evaluás antes de anunciar
CREATE TABLE IF NOT EXISTS productos (
  id              UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id         UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  nombre          TEXT NOT NULL,
  descripcion     TEXT DEFAULT '',
  precio_venta    INTEGER NOT NULL,       -- en Guaraníes (PYG)
  costo_dropi     INTEGER NOT NULL,       -- lo que pagás a Dropi
  flete           INTEGER DEFAULT 0,      -- costo de envío
  pais            TEXT DEFAULT 'PY',
  url_dropi       TEXT DEFAULT '',
  categoria       TEXT DEFAULT '',        -- salud, hogar, belleza, etc.
  estado          TEXT DEFAULT 'evaluando'
                    CHECK (estado IN ('evaluando','activo','pausado','descartado')),
  -- Métricas reales (se actualizan manualmente o via imports)
  pedidos_total   INTEGER DEFAULT 0,
  pedidos_entregados INTEGER DEFAULT 0,
  gasto_ads_usd   INTEGER DEFAULT 0,
  -- Calculados (triggers o vistas)
  margen_bruto    INTEGER GENERATED ALWAYS AS (precio_venta - costo_dropi - flete) STORED,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE productos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "productos_own" ON productos FOR ALL USING (auth.uid() = user_id);


-- ── 4. Copies generados ─────────────────────────────────────
CREATE TABLE IF NOT EXISTS copies (
  id              UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id         UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  producto_id     UUID REFERENCES productos(id) ON DELETE CASCADE,
  angulo          TEXT NOT NULL,          -- Dolor, Precio, Curiosidad, etc.
  hook            TEXT NOT NULL,
  cuerpo          TEXT NOT NULL,
  cta             TEXT NOT NULL,
  emoji_set       TEXT DEFAULT '',
  -- Performance (si el usuario lo registra)
  estado          TEXT DEFAULT 'nuevo'
                    CHECK (estado IN ('nuevo','testeando','ganador','perdedor')),
  roas            DECIMAL(6,2),
  ctr             DECIMAL(6,3),
  gasto_usd       DECIMAL(8,2) DEFAULT 0,
  notas           TEXT DEFAULT '',
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE copies ENABLE ROW LEVEL SECURITY;
CREATE POLICY "copies_own" ON copies FOR ALL USING (auth.uid() = user_id);


-- ── 5. Registro diario de resultados ─────────────────────────
-- La "libreta" del negocio — llenar cada día
CREATE TABLE IF NOT EXISTS registros (
  id              UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id         UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  producto_id     UUID REFERENCES productos(id) ON DELETE SET NULL,
  fecha           DATE NOT NULL DEFAULT CURRENT_DATE,
  pais            TEXT DEFAULT 'PY',

  -- Lo que pusiste
  gasto_ads_usd   DECIMAL(8,2) NOT NULL DEFAULT 0,

  -- Lo que pasó
  pedidos_nuevos      INTEGER DEFAULT 0,
  pedidos_entregados  INTEGER DEFAULT 0,
  pedidos_rechazados  INTEGER DEFAULT 0,

  -- Precio promedio de venta (en PYG)
  precio_promedio     INTEGER DEFAULT 0,

  -- Meta Ads reportó
  roas_meta       DECIMAL(6,2) DEFAULT 0,
  ctr             DECIMAL(6,3) DEFAULT 0,
  frecuencia      DECIMAL(5,2) DEFAULT 0,

  notas           TEXT DEFAULT '',
  created_at      TIMESTAMPTZ DEFAULT NOW(),

  UNIQUE (user_id, fecha, producto_id)
);

ALTER TABLE registros ENABLE ROW LEVEL SECURITY;
CREATE POLICY "registros_own" ON registros FOR ALL USING (auth.uid() = user_id);


-- ── 6. Vista: resumen financiero real ────────────────────────
-- Lo que importa: ¿cuánto gané hoy de verdad?
CREATE OR REPLACE VIEW resumen_financiero AS
SELECT
  r.user_id,
  r.fecha,
  r.pais,
  r.gasto_ads_usd,
  r.pedidos_nuevos,
  r.pedidos_entregados,
  r.pedidos_rechazados,
  r.precio_promedio,
  r.roas_meta,

  -- Tasa de entrega real
  CASE
    WHEN (r.pedidos_entregados + r.pedidos_rechazados) > 0
    THEN ROUND(r.pedidos_entregados::DECIMAL /
         (r.pedidos_entregados + r.pedidos_rechazados) * 100, 1)
    ELSE NULL
  END AS tasa_entrega_pct,

  -- Revenue solo de entregados (en PYG)
  r.pedidos_entregados * r.precio_promedio AS revenue_pyg,

  -- Costo por venta real (no el CPA de Meta)
  CASE WHEN r.pedidos_entregados > 0
    THEN ROUND((r.gasto_ads_usd / r.pedidos_entregados)::DECIMAL, 2)
    ELSE NULL
  END AS cpv_usd,

  -- Ganancia bruta (PYG) = entregados × (precio - costo - flete)
  r.pedidos_entregados * p.margen_bruto AS ganancia_bruta_pyg,

  -- Ganancia neta en USD = ganancia_bruta_pyg/6350 - gasto_ads
  ROUND(
    (r.pedidos_entregados * p.margen_bruto / 6350.0) - r.gasto_ads_usd,
  2) AS ganancia_neta_usd,

  p.nombre AS producto_nombre,
  p.margen_bruto

FROM registros r
LEFT JOIN productos p ON p.id = r.producto_id;


-- ── 7. Meta: cuánto falta para $3k/mes ──────────────────────
-- Esta función responde: "¿estoy en camino?"
CREATE OR REPLACE FUNCTION progreso_meta(p_user_id UUID)
RETURNS TABLE (
  mes             TEXT,
  ganancia_mes    DECIMAL,
  meta_usd        INTEGER,
  pct_logrado     DECIMAL,
  dias_en_mes     INTEGER,
  dias_con_datos  INTEGER,
  proyeccion_fin  DECIMAL
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    TO_CHAR(DATE_TRUNC('month', CURRENT_DATE), 'YYYY-MM') AS mes,
    COALESCE(SUM(rf.ganancia_neta_usd), 0)                AS ganancia_mes,
    pf.meta_diaria_usd * 30                               AS meta_usd,
    ROUND(COALESCE(SUM(rf.ganancia_neta_usd), 0) /
          NULLIF(pf.meta_diaria_usd * 30, 0) * 100, 1)   AS pct_logrado,
    EXTRACT(DAY FROM DATE_TRUNC('month', CURRENT_DATE) +
            INTERVAL '1 month' - INTERVAL '1 day')::INTEGER AS dias_en_mes,
    COUNT(DISTINCT rf.fecha)::INTEGER                     AS dias_con_datos,
    ROUND(
      CASE WHEN COUNT(DISTINCT rf.fecha) > 0
        THEN (COALESCE(SUM(rf.ganancia_neta_usd), 0) / COUNT(DISTINCT rf.fecha)) *
             EXTRACT(DAY FROM DATE_TRUNC('month', CURRENT_DATE) +
                     INTERVAL '1 month' - INTERVAL '1 day')
        ELSE 0
      END, 2
    ) AS proyeccion_fin
  FROM perfil pf
  LEFT JOIN resumen_financiero rf
    ON rf.user_id = pf.id
    AND DATE_TRUNC('month', rf.fecha) = DATE_TRUNC('month', CURRENT_DATE)
  WHERE pf.id = p_user_id
  GROUP BY pf.meta_diaria_usd;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ── PRODUCTS TABLE EXTENSION ──────────────────────────────────────────────────
-- Columns that already exist in the simple 'productos' table above get enhanced.
-- If starting fresh, these are already included in the CREATE TABLE above.
-- Run only if upgrading an existing deployment:

ALTER TABLE productos
  ADD COLUMN IF NOT EXISTS descripcion         TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS url_dropi           TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS url_imagen          TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS precio_venta_ideal  INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS precio_tachado      INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS margen_pct          DECIMAL(5,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS margen_usd          DECIMAL(8,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS cpv_real_usd        DECIMAL(8,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS pedidos_dia_meta    INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS notas               TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS tags                TEXT[] DEFAULT '{}';

-- Vista enriquecida de productos con todos los cálculos listos
CREATE OR REPLACE VIEW productos_enriquecidos AS
SELECT
  p.*,
  -- Precio ideal (si no fue seteado manualmente, calcularlo)
  CASE WHEN p.precio_venta_ideal > 0 THEN p.precio_venta_ideal
       ELSE ROUND(p.costo_dropi * 2.2 / 10000.0) * 10000
  END AS precio_display,
  -- Margen % sobre precio de venta
  CASE WHEN COALESCE(p.precio_venta_ideal, p.precio_venta, 0) > 0
    THEN ROUND((p.margen_bruto::DECIMAL / COALESCE(p.precio_venta_ideal, p.precio_venta, 1)) * 100, 1)
    ELSE 0
  END AS margen_display_pct,
  -- Margen en USD
  ROUND(p.margen_bruto / 6350.0, 2) AS margen_display_usd,
  -- Es viable para anunciar
  (p.margen_bruto::DECIMAL / NULLIF(COALESCE(p.precio_venta_ideal, p.precio_venta, 1), 0)) >= 0.35 AS es_viable
FROM productos p;


-- ─── Extensiones para módulos adicionales ──────────────────────────────────────

-- A/B Tracker
CREATE TABLE IF NOT EXISTS ab_tests (
  id          UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id     UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  producto_id UUID REFERENCES productos(id) ON DELETE SET NULL,
  nombre      TEXT NOT NULL,
  estado      TEXT DEFAULT 'activo' CHECK (estado IN ('activo','finalizado','pausado')),
  variante_a  JSONB DEFAULT '{}',
  variante_b  JSONB DEFAULT '{}',
  metrica     TEXT DEFAULT 'roas',
  ganadora    TEXT,
  notas       TEXT DEFAULT '',
  created_at  TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE ab_tests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "ab_own" ON ab_tests FOR ALL USING (auth.uid() = user_id);

-- Hooks biblioteca
CREATE TABLE IF NOT EXISTS hooks (
  id          UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id     UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  texto       TEXT NOT NULL,
  categoria   TEXT DEFAULT 'dolor',
  producto    TEXT DEFAULT '',
  plataforma  TEXT DEFAULT 'meta',
  roas        DECIMAL(6,2),
  tags        TEXT[] DEFAULT '{}',
  favorito    BOOLEAN DEFAULT FALSE,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE hooks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "hooks_own" ON hooks FOR ALL USING (auth.uid() = user_id);

-- Actualizar tabla productos para columnas extra
ALTER TABLE productos
  ADD COLUMN IF NOT EXISTS precio_tachado INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS costo_envio    INTEGER DEFAULT 38000,
  ADD COLUMN IF NOT EXISTS descripcion    TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS notas         TEXT DEFAULT '';

-- ── A/B Tests ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS ab_tests (
  id            UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id       UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  nombre        TEXT NOT NULL,
  producto_nombre TEXT DEFAULT '',
  estado        TEXT DEFAULT 'activo' CHECK (estado IN ('activo','pausado','finalizado')),
  fecha_inicio  DATE DEFAULT CURRENT_DATE,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE ab_tests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "ab_tests_own" ON ab_tests FOR ALL USING (auth.uid() = user_id);

CREATE TABLE IF NOT EXISTS ab_variants (
  id              UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  test_id         UUID REFERENCES ab_tests(id) ON DELETE CASCADE NOT NULL,
  nombre          TEXT NOT NULL,
  descripcion     TEXT DEFAULT '',
  impresiones     INTEGER DEFAULT 0,
  clicks          INTEGER DEFAULT 0,
  conversiones    INTEGER DEFAULT 0,
  gasto           DECIMAL(10,2) DEFAULT 0,
  ingresos        DECIMAL(10,2) DEFAULT 0,
  estado          TEXT DEFAULT 'en_prueba' CHECK (estado IN ('en_prueba','ganadora','perdedora','pausada')),
  created_at      TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE ab_variants ENABLE ROW LEVEL SECURITY;
CREATE POLICY "ab_variants_own" ON ab_variants FOR ALL
  USING (test_id IN (SELECT id FROM ab_tests WHERE user_id = auth.uid()));

-- Add precio_promedio to registros if not exists
ALTER TABLE registros ADD COLUMN IF NOT EXISTS precio_promedio INTEGER DEFAULT 0;
