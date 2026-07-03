-- Complete setup for SINSA Nicaragua branches
-- This script will set up everything needed for branch selection

-- Step 1: Check current state
SELECT 'Current branches:' as step;
SELECT id, code, name, is_headquarters FROM branches ORDER BY is_headquarters DESC, name;

-- Step 2: Drop existing RLS policies on branches table
DROP POLICY IF EXISTS "Allow public read access to branches" ON branches;
DROP POLICY IF EXISTS "Public can view branches" ON branches;
DROP POLICY IF EXISTS "Anyone can view branches" ON branches;
DROP POLICY IF EXISTS "Enable read access for all users" ON branches;

-- Step 3: Enable RLS on branches table
ALTER TABLE branches ENABLE ROW LEVEL SECURITY;

-- Step 4: Create a simple public read policy
CREATE POLICY "public_branches_read"
ON branches
FOR SELECT
TO public
USING (true);

-- Removed comment about deleting old La Colonia branches
-- Step 5: Delete old branches if needed
DELETE FROM branches WHERE code IN ('MGA-CM', 'MGA-MC', 'LEON', 'GRANADA', 'MASAYA', 'CHINANDEGA');

-- Step 6: Insert SINSA Nicaragua branches (1 Casa Matriz + 4 Sucursales)
INSERT INTO branches (id, code, name, address, phone, is_headquarters, subdomain, created_at, updated_at)
VALUES
  -- Casa Matriz (Headquarters)
  (gen_random_uuid(), 'SINSA-CM', 'SINSA Casa Matriz', 'Km 4.5 Carretera Norte, Managua', '2255-5555', true, 'admin', NOW(), NOW()),
  
  -- Sucursales (Branches)
  (gen_random_uuid(), 'SINSA-MC', 'SINSA Metrocentro', 'Metrocentro, Managua', '2255-5556', false, 'metrocentro', NOW(), NOW()),
  (gen_random_uuid(), 'SINSA-LEON', 'SINSA León', 'Centro Comercial Las Américas, León', '2311-5555', false, 'leon', NOW(), NOW()),
  (gen_random_uuid(), 'SINSA-GR', 'SINSA Granada', 'Calle La Calzada, Granada', '2552-5555', false, 'granada', NOW(), NOW()),
  (gen_random_uuid(), 'SINSA-MS', 'SINSA Masaya', 'Parque Central, 2c al Norte, Masaya', '2522-5555', false, 'masaya', NOW(), NOW())
ON CONFLICT (code) DO UPDATE SET
  name = EXCLUDED.name,
  address = EXCLUDED.address,
  phone = EXCLUDED.phone,
  is_headquarters = EXCLUDED.is_headquarters,
  subdomain = EXCLUDED.subdomain,
  updated_at = NOW();

-- Step 7: Verify the setup
SELECT 'Final branches count:' as step;
SELECT COUNT(*) as total_branches FROM branches;

SELECT 'All SINSA branches:' as step;
SELECT 
  code,
  name,
  CASE WHEN is_headquarters THEN 'Casa Matriz' ELSE 'Sucursal' END as tipo,
  address,
  phone,
  subdomain
FROM branches 
ORDER BY is_headquarters DESC, name;

-- Step 8: Test public access
SELECT 'Testing public access (should return branches):' as step;
SET ROLE anon;
SELECT code, name FROM branches LIMIT 3;
RESET ROLE;
