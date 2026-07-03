-- Disable RLS temporarily to test if data can be retrieved
ALTER TABLE payments DISABLE ROW LEVEL SECURITY;

-- Verify table exists and has data
SELECT * FROM payments LIMIT 10;

-- Re-enable RLS after verification
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

-- Update RLS policies to allow reads for supervisors and admins
DROP POLICY IF EXISTS "Supervisors can view their branch payments" ON payments;
DROP POLICY IF EXISTS "Admins can view all payments" ON payments;

CREATE POLICY "Supervisors can view their branch payments"
  ON payments
  FOR SELECT
  USING (
    auth.uid() IS NOT NULL AND
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND (
        profiles.role = 'Administrador' OR
        (profiles.role = 'Supervisor' AND profiles.branch_id = payments.branch_id)
      )
    )
  );

CREATE POLICY "Supervisors can insert payments"
  ON payments
  FOR INSERT
  WITH CHECK (
    auth.uid() IS NOT NULL AND
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND (
        profiles.role = 'Administrador' OR
        profiles.role = 'Supervisor'
      )
    )
  );
