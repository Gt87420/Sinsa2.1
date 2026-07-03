-- Seed returns data for SINSA Nicaragua
-- Creating sample product returns

DO $$
DECLARE
  return_counter INT := 1;
  sale_record RECORD;
  item_record RECORD;
BEGIN
  -- Create 10 returns from recent sales
  FOR sale_record IN 
    SELECT s.id, s.branch_id, s.sale_number
    FROM sales s
    ORDER BY random()
    LIMIT 10
  LOOP
    -- Get a random item from this sale
    SELECT si.product_id, si.quantity, si.unit_price
    INTO item_record
    FROM sale_items si
    WHERE si.sale_id = sale_record.id
    ORDER BY random()
    LIMIT 1;
    
    IF FOUND THEN
      INSERT INTO returns (
        return_number,
        sale_id,
        branch_id,
        product_id,
        quantity,
        reason,
        refund_amount,
        status,
        created_at
      ) VALUES (
        'DEV-' || LPAD(return_counter::TEXT, 6, '0'),
        sale_record.id,
        sale_record.branch_id,
        item_record.product_id,
        LEAST(item_record.quantity, 1 + floor(random() * 3)::int),
        CASE floor(random() * 5)::int
          WHEN 0 THEN 'Producto defectuoso'
          WHEN 1 THEN 'No cumple especificaciones'
          WHEN 2 THEN 'Cliente cambió de opinión'
          WHEN 3 THEN 'Producto equivocado'
          ELSE 'Daño en transporte'
        END,
        item_record.unit_price * LEAST(item_record.quantity, 1 + floor(random() * 3)::int),
        CASE floor(random() * 3)::int
          WHEN 0 THEN 'pending'
          WHEN 1 THEN 'approved'
          ELSE 'approved'
        END,
        NOW() - (floor(random() * 15)::int || ' days')::interval
      );
      
      return_counter := return_counter + 1;
    END IF;
  END LOOP;
  
END $$;
