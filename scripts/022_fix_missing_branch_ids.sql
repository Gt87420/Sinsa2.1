-- Script to identify and help fix users without branch_id assigned
-- This is critical for cashiers who need a branch_id to create inventory

-- First, let's see which users are missing branch_id
SELECT 
  p.id,
  p.email,
  p.full_name,
  p.role,
  p.branch_id,
  p.is_active
FROM profiles p
WHERE p.branch_id IS NULL
ORDER BY p.role, p.email;

-- Removed is_active column that doesn't exist in branches table
-- Show available branches to assign
SELECT 
  id,
  name,
  subdomain,
  is_headquarters
FROM branches
ORDER BY name;

-- Example: Update a specific user's branch_id
-- Replace 'user-email@example.com' with the actual email
-- Replace 'branch-uuid' with the actual branch ID from the list above
-- 
-- UPDATE profiles 
-- SET branch_id = 'branch-uuid'
-- WHERE email = 'user-email@example.com';

-- For testing: If you want to assign all cashiers without branch_id to a default branch
-- Uncomment and modify the following:
-- 
-- UPDATE profiles 
-- SET branch_id = (SELECT id FROM branches WHERE name = 'Casa Matriz' LIMIT 1)
-- WHERE role = 'Cajero' AND branch_id IS NULL;
