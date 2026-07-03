-- Create the payments table for tracking employee salaries, utilities, and insurance payments
CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_type VARCHAR(50) NOT NULL CHECK (payment_type IN ('employee', 'utility', 'insurance')),
  amount DECIMAL(10, 2) NOT NULL,
  recipient_name VARCHAR(255) NOT NULL,
  description TEXT,
  branch_id UUID NOT NULL REFERENCES public.branches(id) ON DELETE CASCADE,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  month VARCHAR(7), -- Format: YYYY-MM
  created_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_payments_branch_id ON public.payments(branch_id);
CREATE INDEX IF NOT EXISTS idx_payments_date ON public.payments(date);
CREATE INDEX IF NOT EXISTS idx_payments_month ON public.payments(month);
CREATE INDEX IF NOT EXISTS idx_payments_payment_type ON public.payments(payment_type);
CREATE INDEX IF NOT EXISTS idx_payments_created_by ON public.payments(created_by);

-- Enable RLS (Row Level Security)
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

-- RLS policies
-- Users can view payments from their branch or all if admin
CREATE POLICY "Users can view payments from their branch"
  ON public.payments FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND (profiles.role = 'Administrador' OR profiles.branch_id = payments.branch_id)
    )
  );

-- Users can create payments
CREATE POLICY "Users can create payments"
  ON public.payments FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('Administrador', 'Supervisor')
    )
  );

-- Admins and the creator can update payments
CREATE POLICY "Users can update their payments"
  ON public.payments FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND (profiles.role = 'Administrador' OR payments.created_by = auth.uid())
    )
  );

-- Admins can delete payments
CREATE POLICY "Admins can delete payments"
  ON public.payments FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'Administrador'
    )
  );
