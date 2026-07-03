-- Seed audit logs data for SINSA Nicaragua
-- Creating sample audit trail entries (without user references as requested)

INSERT INTO audit_logs (
  user_email,
  action,
  entity_type,
  entity_id,
  details,
  ip_address,
  created_at
)
SELECT
  CASE floor(random() * 5)::int
    WHEN 0 THEN 'admin@sinsa.com.ni'
    WHEN 1 THEN 'gerente@sinsa.com.ni'
    WHEN 2 THEN 'vendedor@sinsa.com.ni'
    WHEN 3 THEN 'bodeguero@sinsa.com.ni'
    ELSE 'supervisor@sinsa.com.ni'
  END,
  CASE floor(random() * 10)::int
    WHEN 0 THEN 'CREATE_SALE'
    WHEN 1 THEN 'UPDATE_INVENTORY'
    WHEN 2 THEN 'CREATE_PRODUCT'
    WHEN 3 THEN 'UPDATE_PRODUCT'
    WHEN 4 THEN 'CREATE_BRANCH_REQUEST'
    WHEN 5 THEN 'APPROVE_REQUEST'
    WHEN 6 THEN 'CREATE_RETURN'
    WHEN 7 THEN 'UPDATE_BRANCH'
    WHEN 8 THEN 'DELETE_SALE'
    ELSE 'TRANSFER_INVENTORY'
  END,
  CASE floor(random() * 5)::int
    WHEN 0 THEN 'sale'
    WHEN 1 THEN 'product'
    WHEN 2 THEN 'inventory'
    WHEN 3 THEN 'branch_request'
    ELSE 'return'
  END,
  uuid_generate_v4(),
  jsonb_build_object(
    'action_description', 'Operación del sistema',
    'timestamp', NOW() - (floor(random() * 60)::int || ' days')::interval
  ),
  '192.168.1.' || (1 + floor(random() * 254))::TEXT,
  NOW() - (floor(random() * 60)::int || ' days')::interval - (floor(random() * 24)::int || ' hours')::interval
FROM generate_series(1, 100);
