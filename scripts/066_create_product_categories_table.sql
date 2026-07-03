-- ============================================
-- CREAR TABLA DE CATEGORÍAS DE PRODUCTOS
-- ============================================

BEGIN;

-- Crear tabla de categorías
CREATE TABLE IF NOT EXISTS public.product_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT UNIQUE NOT NULL,
  description TEXT,
  color TEXT DEFAULT '#3b82f6',
  icon TEXT DEFAULT 'Package',
  display_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Crear índices
CREATE INDEX IF NOT EXISTS idx_product_categories_name ON public.product_categories(name);
CREATE INDEX IF NOT EXISTS idx_product_categories_is_active ON public.product_categories(is_active);

-- Agregar columna category_id a products si no existe
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS category_id UUID REFERENCES public.product_categories(id);

-- Habilitar RLS en la tabla de categorías
ALTER TABLE public.product_categories ENABLE ROW LEVEL SECURITY;

-- Políticas RLS para categorías (solo lectura para todos los autenticados)
DROP POLICY IF EXISTS "categories_select_authenticated" ON public.product_categories;
CREATE POLICY "categories_select_authenticated"
  ON public.product_categories FOR SELECT
  USING (auth.uid() IS NOT NULL AND is_active = true);

DROP POLICY IF EXISTS "categories_insert_admin" ON public.product_categories;
CREATE POLICY "categories_insert_admin"
  ON public.product_categories FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role IN ('Administrador', 'Supervisor', 'Inventario')
  ));

DROP POLICY IF EXISTS "categories_update_admin" ON public.product_categories;
CREATE POLICY "categories_update_admin"
  ON public.product_categories FOR UPDATE
  USING (EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role IN ('Administrador', 'Supervisor', 'Inventario')
  ));

DROP POLICY IF EXISTS "categories_delete_admin" ON public.product_categories;
CREATE POLICY "categories_delete_admin"
  ON public.product_categories FOR DELETE
  USING (EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role IN ('Administrador', 'Supervisor', 'Inventario')
  ));

-- Crear trigger para actualizar updated_at
DROP TRIGGER IF EXISTS update_product_categories_updated_at ON public.product_categories;
CREATE TRIGGER update_product_categories_updated_at BEFORE UPDATE ON public.product_categories
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- INSERTAR 5 CATEGORÍAS PRINCIPALES
-- ============================================

INSERT INTO public.product_categories (name, description, color, icon, display_order, is_active) VALUES
('Herramientas', 'Herramientas manuales y eléctricas para construcción', '#ef4444', 'Hammer', 1, true),
('Materiales de Construcción', 'Cemento, arena, concreto y derivados', '#f97316', 'Brick', 2, true),
('Plomería e Instalaciones', 'Tuberías, acoples, llaves y accesorios de plomería', '#06b6d4', 'Pipe', 3, true),
('Electricidad', 'Cables, conductores, interruptores y componentes eléctricos', '#eab308', 'Zap', 4, true),
('Acabados y Decoración', 'Pintura, cerámica, revestimientos y acabados', '#a855f7', 'Palette', 5, true)
ON CONFLICT (name) DO NOTHING;

-- ============================================
-- ACTUALIZAR PRODUCTOS EXISTENTES CON CATEGORÍAS
-- ============================================

-- Asignar categorías a productos existentes basado en su categoría actual
UPDATE public.products p
SET category_id = (
  SELECT id FROM public.product_categories pc
  WHERE pc.name = 'Herramientas'
  LIMIT 1
)
WHERE p.category::text IN ('Herramientas Manuales', 'Herramientas Eléctricas');

UPDATE public.products p
SET category_id = (
  SELECT id FROM public.product_categories pc
  WHERE pc.name = 'Materiales de Construcción'
  LIMIT 1
)
WHERE p.category::text IN ('Cemento y Concreto', 'Hierro y Acero', 'Madera');

UPDATE public.products p
SET category_id = (
  SELECT id FROM public.product_categories pc
  WHERE pc.name = 'Plomería e Instalaciones'
  LIMIT 1
)
WHERE p.category::text = 'Plomería';

UPDATE public.products p
SET category_id = (
  SELECT id FROM public.product_categories pc
  WHERE pc.name = 'Electricidad'
  LIMIT 1
)
WHERE p.category::text = 'Electricidad';

UPDATE public.products p
SET category_id = (
  SELECT id FROM public.product_categories pc
  WHERE pc.name = 'Acabados y Decoración'
  LIMIT 1
)
WHERE p.category::text IN ('Pintura', 'Acabados');

-- Asignar 'Otros' para cualquier categoría no asignada
UPDATE public.products p
SET category_id = (
  SELECT id FROM public.product_categories pc
  WHERE pc.name = 'Herramientas'
  LIMIT 1
)
WHERE category_id IS NULL;

-- ============================================
-- AGREGAR COLUMNA category_id A INVENTORY Y SALES
-- ============================================

-- Actualizar referencias en queries relacionadas

COMMIT;
