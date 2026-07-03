-- Create payment method enum
CREATE TYPE payment_method AS ENUM ('Efectivo', 'Tarjeta', 'Transferencia');

-- Create sales table
CREATE TABLE IF NOT EXISTS public.sales (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_number TEXT UNIQUE NOT NULL,
  branch_id UUID NOT NULL REFERENCES public.branches(id),
  cashier_id UUID NOT NULL REFERENCES public.profiles(id),
  customer_name TEXT,
  customer_id TEXT,
  subtotal DECIMAL(10, 2) NOT NULL,
  tax DECIMAL(10, 2) NOT NULL DEFAULT 0,
  discount DECIMAL(10, 2) NOT NULL DEFAULT 0,
  total DECIMAL(10, 2) NOT NULL,
  payment_method payment_method NOT NULL,
  sale_date TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create sale items table
CREATE TABLE IF NOT EXISTS public.sale_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sale_id UUID NOT NULL REFERENCES public.sales(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id),
  quantity INTEGER NOT NULL,
  unit_price DECIMAL(10, 2) NOT NULL,
  subtotal DECIMAL(10, 2) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create returns table
CREATE TABLE IF NOT EXISTS public.returns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  return_number TEXT UNIQUE NOT NULL,
  sale_id UUID REFERENCES public.sales(id),
  branch_id UUID NOT NULL REFERENCES public.branches(id),
  processed_by UUID NOT NULL REFERENCES public.profiles(id),
  customer_name TEXT,
  reason TEXT NOT NULL,
  refund_amount DECIMAL(10, 2) NOT NULL,
  refund_method payment_method NOT NULL,
  return_date TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create return items table
CREATE TABLE IF NOT EXISTS public.return_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  return_id UUID NOT NULL REFERENCES public.returns(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id),
  quantity INTEGER NOT NULL,
  unit_price DECIMAL(10, 2) NOT NULL,
  subtotal DECIMAL(10, 2) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sale_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.returns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.return_items ENABLE ROW LEVEL SECURITY;

-- RLS Policies for sales
CREATE POLICY "sales_select_authenticated"
  ON public.sales FOR SELECT
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "sales_insert_cashier"
  ON public.sales FOR INSERT
  WITH CHECK (
    cashier_id = auth.uid() OR
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('Administrador', 'Supervisor'))
  );

-- RLS Policies for sale_items
CREATE POLICY "sale_items_select_authenticated"
  ON public.sale_items FOR SELECT
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "sale_items_insert_authenticated"
  ON public.sale_items FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

-- RLS Policies for returns
CREATE POLICY "returns_select_authenticated"
  ON public.returns FOR SELECT
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "returns_insert_authenticated"
  ON public.returns FOR INSERT
  WITH CHECK (
    processed_by = auth.uid() OR
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('Administrador', 'Supervisor'))
  );

-- RLS Policies for return_items
CREATE POLICY "return_items_select_authenticated"
  ON public.return_items FOR SELECT
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "return_items_insert_authenticated"
  ON public.return_items FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);
