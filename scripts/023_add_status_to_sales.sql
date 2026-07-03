-- Add status column to sales table
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_name = 'sales' AND column_name = 'status') THEN
    ALTER TABLE public.sales ADD COLUMN status TEXT DEFAULT 'completado';
  END IF;
END $$;

-- Update existing sales to have 'completado' status
UPDATE public.sales SET status = 'completado' WHERE status IS NULL;

-- Add check constraint for valid status values
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'sales_status_check') THEN
    ALTER TABLE public.sales 
    ADD CONSTRAINT sales_status_check 
    CHECK (status IN ('completado', 'devuelto', 'cancelado', 'pendiente'));
  END IF;
END $$;
