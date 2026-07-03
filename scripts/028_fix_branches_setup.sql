-- Script para configurar correctamente las sucursales de SINSA Nicaragua

-- 1. Limpiar sucursales existentes (si las hay)
DELETE FROM public.branches;

-- 2. Insertar las 5 sucursales de SINSA (1 Casa Matriz + 4 Sucursales)
INSERT INTO public.branches (id, code, name, address, phone, is_headquarters, subdomain, created_at, updated_at)
VALUES
  -- Casa Matriz
  (
    gen_random_uuid(),
    'SINSA-MGA-CM',
    'Casa Matriz Managua',
    'Km 4.5 Carretera Norte, Managua',
    '+505 2255-5555',
    true,
    'sinsa.com.ni',
    NOW(),
    NOW()
  ),
  -- Sucursal Metrocentro
  (
    gen_random_uuid(),
    'SINSA-MGA-MC',
    'Sucursal Metrocentro',
    'Metrocentro Managua, Local 245',
    '+505 2255-5556',
    false,
    'metrocentro.sinsa.com.ni',
    NOW(),
    NOW()
  ),
  -- Sucursal León
  (
    gen_random_uuid(),
    'SINSA-LEON',
    'Sucursal León',
    'Frente al Parque Central, León',
    '+505 2311-2222',
    false,
    'leon.sinsa.com.ni',
    NOW(),
    NOW()
  ),
  -- Sucursal Granada
  (
    gen_random_uuid(),
    'SINSA-GRA',
    'Sucursal Granada',
    'Calle La Calzada, Granada',
    '+505 2552-3333',
    false,
    'granada.sinsa.com.ni',
    NOW(),
    NOW()
  ),
  -- Sucursal Masaya
  (
    gen_random_uuid(),
    'SINSA-MSY',
    'Sucursal Masaya',
    'Mercado Viejo 2c al Norte, Masaya',
    '+505 2522-4444',
    false,
    'masaya.sinsa.com.ni',
    NOW(),
    NOW()
  );

-- 3. Habilitar RLS en la tabla branches
ALTER TABLE public.branches ENABLE ROW LEVEL SECURITY;

-- 4. Eliminar políticas existentes
DROP POLICY IF EXISTS "branches_select_all" ON public.branches;
DROP POLICY IF EXISTS "branches_select_public" ON public.branches;
DROP POLICY IF EXISTS "branches_insert_admin" ON public.branches;
DROP POLICY IF EXISTS "branches_update_admin" ON public.branches;
DROP POLICY IF EXISTS "branches_delete_admin" ON public.branches;

-- 5. Crear política de acceso público para SELECT (sin autenticación)
CREATE POLICY "branches_select_public"
  ON public.branches
  FOR SELECT
  USING (true);

-- 6. Crear políticas para administradores (requieren autenticación)
CREATE POLICY "branches_insert_admin"
  ON public.branches
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'Administrador'
    )
  );

CREATE POLICY "branches_update_admin"
  ON public.branches
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'Administrador'
    )
  );

CREATE POLICY "branches_delete_admin"
  ON public.branches
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'Administrador'
    )
  );

-- Verificación final
DO $$
DECLARE
  branch_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO branch_count FROM public.branches;
  RAISE NOTICE '✅ Configuración de sucursales SINSA completada';
  RAISE NOTICE '📊 Total de sucursales creadas: %', branch_count;
  RAISE NOTICE '🏢 1 Casa Matriz + 4 Sucursales';
  RAISE NOTICE '🔓 Acceso público habilitado para visualización';
END $$;
