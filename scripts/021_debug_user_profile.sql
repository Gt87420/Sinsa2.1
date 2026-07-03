-- ============================================
-- SCRIPT DE DIAGNÓSTICO DE PERFIL DE USUARIO
-- ============================================
-- Este script te ayudará a verificar si el usuario tiene
-- el perfil configurado correctamente

-- Ver el perfil del usuario actual
SELECT 
  'Perfil del usuario actual:' as info,
  p.id,
  p.full_name,
  p.role,
  p.branch_id,
  b.name as branch_name,
  b.is_headquarters
FROM public.profiles p
LEFT JOIN public.branches b ON p.branch_id = b.id
WHERE p.id = auth.uid();

-- Ver las funciones auxiliares
SELECT 
  'Rol del usuario:' as info,
  public.get_current_user_role() as current_role;

SELECT 
  'Branch ID del usuario:' as info,
  public.get_current_user_branch_id() as current_branch_id;

SELECT 
  '¿Es Casa Matriz?:' as info,
  public.is_user_at_headquarters() as is_headquarters;

-- Ver todas las políticas RLS en inventory
SELECT 
  'Políticas RLS en inventory:' as info,
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
FROM pg_policies
WHERE tablename = 'inventory'
ORDER BY policyname;

-- Ver todas las políticas RLS en products
SELECT 
  'Políticas RLS en products:' as info,
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
FROM pg_policies
WHERE tablename = 'products'
ORDER BY policyname;
