-- Script de diagnóstico para verificar el estado de las sucursales

-- 1. Verificar si existen sucursales
DO $$
DECLARE
  branch_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO branch_count FROM public.branches;
  RAISE NOTICE '📊 Total de sucursales en la base de datos: %', branch_count;
  
  IF branch_count = 0 THEN
    RAISE NOTICE '⚠️  No hay sucursales en la base de datos';
  END IF;
END $$;

-- 2. Mostrar todas las sucursales existentes
DO $$
DECLARE
  branch_record RECORD;
BEGIN
  RAISE NOTICE '📋 Lista de sucursales:';
  FOR branch_record IN 
    SELECT id, code, name, is_headquarters, subdomain 
    FROM public.branches 
    ORDER BY is_headquarters DESC, name
  LOOP
    RAISE NOTICE '  - [%] % (Casa Matriz: %, Subdominio: %)', 
      branch_record.code, 
      branch_record.name, 
      branch_record.is_headquarters,
      COALESCE(branch_record.subdomain, 'N/A');
  END LOOP;
END $$;

-- 3. Verificar políticas RLS en la tabla branches
DO $$
DECLARE
  policy_record RECORD;
  policy_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO policy_count 
  FROM pg_policies 
  WHERE tablename = 'branches' AND schemaname = 'public';
  
  RAISE NOTICE '🔒 Total de políticas RLS en branches: %', policy_count;
  
  FOR policy_record IN 
    SELECT policyname, cmd, qual::text, with_check::text
    FROM pg_policies 
    WHERE tablename = 'branches' AND schemaname = 'public'
  LOOP
    RAISE NOTICE '  - Política: % (Comando: %)', policy_record.policyname, policy_record.cmd;
  END LOOP;
END $$;

-- 4. Verificar si RLS está habilitado
DO $$
DECLARE
  rls_enabled BOOLEAN;
BEGIN
  SELECT relrowsecurity INTO rls_enabled
  FROM pg_class
  WHERE relname = 'branches' AND relnamespace = 'public'::regnamespace;
  
  RAISE NOTICE '🔐 RLS habilitado en branches: %', rls_enabled;
END $$;

-- 5. Probar acceso público a branches
DO $$
DECLARE
  can_select BOOLEAN := false;
BEGIN
  -- Intentar hacer SELECT sin autenticación
  BEGIN
    PERFORM * FROM public.branches LIMIT 1;
    can_select := true;
  EXCEPTION WHEN OTHERS THEN
    can_select := false;
  END;
  
  IF can_select THEN
    RAISE NOTICE '✅ Acceso público a branches: PERMITIDO';
  ELSE
    RAISE NOTICE '❌ Acceso público a branches: DENEGADO';
  END IF;
END $$;

-- Added SELECT query to show branches in output
SELECT 
  code,
  name,
  is_headquarters,
  subdomain,
  address,
  phone
FROM public.branches
ORDER BY is_headquarters DESC, name;

RAISE NOTICE '✅ Diagnóstico completado';
