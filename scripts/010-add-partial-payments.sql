-- Add support for partial payments in sales table
ALTER TABLE public.sales 
ADD COLUMN IF NOT EXISTS payment_status TEXT DEFAULT 'paid' CHECK (payment_status IN ('paid', 'partial', 'pending'));

ALTER TABLE public.sales 
ADD COLUMN IF NOT EXISTS paid_amount DECIMAL(10, 2) DEFAULT 0;

ALTER TABLE public.sales 
ADD COLUMN IF NOT EXISTS pending_amount DECIMAL(10, 2) DEFAULT 0;

ALTER TABLE public.sales 
ADD COLUMN IF NOT EXISTS payment_due_date DATE;

-- Create table to track partial payments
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

-- Enable RLS for sale_payments
ALTER TABLE public.sale_payments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "sale_payments_select_authenticated"
  ON public.sale_payments FOR SELECT
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "sale_payments_insert_authenticated"
  ON public.sale_payments FOR INSERT
  WITH CHECK (
    received_by = auth.uid() OR
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('Administrador', 'Supervisor'))
  );

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_sale_payments_sale_id ON public.sale_payments(sale_id);
CREATE INDEX IF NOT EXISTS idx_sales_payment_status ON public.sales(payment_status);
