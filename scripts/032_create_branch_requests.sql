-- Create status enum for branch requests
CREATE TYPE request_status AS ENUM ('Pendiente', 'Aprobada', 'En Tránsito', 'Completada', 'Rechazada', 'Cancelada');

-- Create branch requests table for inter-branch product transfers
CREATE TABLE IF NOT EXISTS public.branch_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_number TEXT UNIQUE NOT NULL,
  requesting_branch_id UUID NOT NULL REFERENCES public.branches(id),
  supplying_branch_id UUID NOT NULL REFERENCES public.branches(id),
  requested_by UUID NOT NULL REFERENCES public.profiles(id),
  approved_by UUID REFERENCES public.profiles(id),
  status request_status NOT NULL DEFAULT 'Pendiente',
  notes TEXT,
  requested_date TIMESTAMPTZ DEFAULT NOW(),
  approved_date TIMESTAMPTZ,
  completed_date TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT different_branches CHECK (requesting_branch_id != supplying_branch_id)
);

-- Create branch request items table
CREATE TABLE IF NOT EXISTS public.branch_request_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id UUID NOT NULL REFERENCES public.branch_requests(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id),
  quantity_requested INTEGER NOT NULL CHECK (quantity_requested > 0),
  quantity_approved INTEGER CHECK (quantity_approved >= 0),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.branch_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.branch_request_items ENABLE ROW LEVEL SECURITY;

-- RLS Policies for branch_requests
CREATE POLICY "branch_requests_select_authenticated"
  ON public.branch_requests FOR SELECT
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "branch_requests_insert_supervisor_admin"
  ON public.branch_requests FOR INSERT
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('Administrador', 'Supervisor'))
  );

CREATE POLICY "branch_requests_update_supervisor_admin"
  ON public.branch_requests FOR UPDATE
  USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('Administrador', 'Supervisor'))
  );

-- RLS Policies for branch_request_items
CREATE POLICY "branch_request_items_select_authenticated"
  ON public.branch_request_items FOR SELECT
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "branch_request_items_insert_supervisor_admin"
  ON public.branch_request_items FOR INSERT
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('Administrador', 'Supervisor'))
  );

-- Create function to update inventory when request is completed
CREATE OR REPLACE FUNCTION complete_branch_request()
RETURNS TRIGGER AS $$
BEGIN
  -- Only process when status changes to 'Completada'
  IF NEW.status = 'Completada' AND OLD.status != 'Completada' THEN
    -- Update inventory: deduct from supplying branch and add to requesting branch
    UPDATE inventory
    SET 
      quantity = quantity - bri.quantity_approved,
      updated_at = NOW()
    FROM branch_request_items bri
    WHERE inventory.product_id = bri.product_id
      AND inventory.branch_id = NEW.supplying_branch_id
      AND bri.request_id = NEW.id;
    
    -- Add to requesting branch (or create if doesn't exist)
    INSERT INTO inventory (product_id, branch_id, quantity, min_stock, max_stock, last_restock_date)
    SELECT 
      bri.product_id,
      NEW.requesting_branch_id,
      bri.quantity_approved,
      10,
      100,
      NOW()
    FROM branch_request_items bri
    WHERE bri.request_id = NEW.id
    ON CONFLICT (product_id, branch_id) 
    DO UPDATE SET 
      quantity = inventory.quantity + EXCLUDED.quantity,
      last_restock_date = NOW(),
      updated_at = NOW();
    
    NEW.completed_date = NOW();
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger
CREATE TRIGGER trigger_complete_branch_request
  BEFORE UPDATE ON branch_requests
  FOR EACH ROW
  EXECUTE FUNCTION complete_branch_request();
