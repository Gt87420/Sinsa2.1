-- Fix required columns/tables for the current sales module.
-- Run this in Supabase SQL Editor if sales listing or sale creation fails
-- with payment_status, paid_amount, pending_amount, or sale_payments errors.

ALTER TABLE public.sales
ADD COLUMN IF NOT EXISTS payment_status TEXT DEFAULT 'paid';

ALTER TABLE public.sales
ADD COLUMN IF NOT EXISTS paid_amount DECIMAL(10, 2) DEFAULT 0;

ALTER TABLE public.sales
ADD COLUMN IF NOT EXISTS pending_amount DECIMAL(10, 2) DEFAULT 0;

ALTER TABLE public.sales
ADD COLUMN IF NOT EXISTS payment_due_date DATE;

UPDATE public.sales
SET
  payment_status = COALESCE(payment_status, 'paid'),
  paid_amount = COALESCE(paid_amount, total, 0),
  pending_amount = COALESCE(pending_amount, 0)
WHERE payment_status IS NULL
   OR paid_amount IS NULL
   OR pending_amount IS NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'sales_payment_status_check'
  ) THEN
    ALTER TABLE public.sales
    ADD CONSTRAINT sales_payment_status_check
    CHECK (payment_status IN ('paid', 'partial', 'pending'));
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS public.sale_payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sale_id UUID NOT NULL REFERENCES public.sales(id) ON DELETE CASCADE,
  amount_paid DECIMAL(10, 2) NOT NULL,
  payment_date TIMESTAMPTZ DEFAULT NOW(),
  payment_method TEXT NOT NULL,
  received_by UUID NOT NULL REFERENCES public.profiles(id),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.sale_payments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "sale_payments_select_authenticated" ON public.sale_payments;
DROP POLICY IF EXISTS "sale_payments_insert_authenticated" ON public.sale_payments;

CREATE POLICY "sale_payments_select_authenticated"
  ON public.sale_payments
  FOR SELECT
  TO authenticated
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "sale_payments_insert_authenticated"
  ON public.sale_payments
  FOR INSERT
  TO authenticated
  WITH CHECK (
    received_by = auth.uid()
    OR EXISTS (
      SELECT 1
      FROM public.profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('Administrador', 'Supervisor')
    )
  );

CREATE INDEX IF NOT EXISTS idx_sale_payments_sale_id ON public.sale_payments(sale_id);
CREATE INDEX IF NOT EXISTS idx_sales_payment_status ON public.sales(payment_status);
