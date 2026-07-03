-- ============================================
-- DIAGNÓSTICO: POLÍTICAS RLS ACTUALES
-- ============================================
-- Este script muestra todas las políticas RLS actuales
-- para ayudar a diagnosticar problemas de permisos

-- Mostrar políticas de PRODUCTS
SELECT 
  'PRODUCTS' as tabla,
  policyname as politica,
  cmd as comando,
  qual as condicion_using,
  with_check as condicion_with_check
FROM pg_policies 
WHERE tablename = 'products'
ORDER BY policyname;

-- Mostrar políticas de INVENTORY
SELECT 
  'INVENTORY' as tabla,
  policyname as politica,
  cmd as comando,
  qual as condicion_using,
  with_check as condicion_with_check
FROM pg_policies 
WHERE tablename = 'inventory'
ORDER BY policyname;

-- Mostrar políticas de SALES
SELECT 
  'SALES' as tabla,
  policyname as politica,
  cmd as comando,
  qual as condicion_using,
  with_check as condicion_with_check
FROM pg_policies 
WHERE tablename = 'sales'
ORDER BY policyname;

-- Mostrar políticas de RETURNS
SELECT 
  'RETURNS' as tabla,
  policyname as politica,
  cmd as comando,
  qual as condicion_using,
  with_check as condicion_with_check
FROM pg_policies 
WHERE tablename = 'returns'
ORDER BY policyname;

-- Verificar funciones auxiliares
SELECT 
  'FUNCIONES AUXILIARES' as tipo,
  proname as nombre_funcion,
  pg_get_functiondef(oid) as definicion
FROM pg_proc
WHERE proname IN ('get_current_user_role', 'get_current_user_branch_id', 'is_user_at_headquarters')
ORDER BY proname;
