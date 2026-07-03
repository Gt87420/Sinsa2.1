-- Seed branch requests data for SINSA Nicaragua
-- Creating sample inter-branch transfer requests

DO $$
DECLARE
  request_counter INT := 1;
  from_branch UUID;
  to_branch UUID;
  request_id UUID;
  product_record RECORD;
  item_count INT;
BEGIN
  -- Create 15 branch requests
  FOR i IN 1..15 LOOP
    -- Select two different random branches
    SELECT b1.id, b2.id INTO from_branch, to_branch
    FROM branches b1
    CROSS JOIN branches b2
    WHERE b1.id != b2.id
    ORDER BY random()
    LIMIT 1;
    
    request_id := uuid_generate_v4();
    
    -- Create request
    INSERT INTO branch_requests (
      id,
      request_number,
      from_branch_id,
      to_branch_id,
      status,
      priority,
      notes,
      created_at
    ) VALUES (
      request_id,
      'REQ-' || LPAD(request_counter::TEXT, 6, '0'),
      from_branch,
      to_branch,
      CASE floor(random() * 4)::int
        WHEN 0 THEN 'pending'
        WHEN 1 THEN 'approved'
        WHEN 2 THEN 'completed'
        ELSE 'approved'
      END,
      CASE floor(random() * 4)::int
        WHEN 0 THEN 'low'
        WHEN 1 THEN 'normal'
        WHEN 2 THEN 'high'
        ELSE 'normal'
      END,
      CASE floor(random() * 3)::int
        WHEN 0 THEN 'Solicitud urgente para proyecto'
        WHEN 1 THEN 'Reabastecimiento regular'
        ELSE 'Stock bajo en sucursal'
      END,
      NOW() - (floor(random() * 20)::int || ' days')::interval
    );
    
    -- Add 2-6 items to the request
    item_count := 2 + floor(random() * 5)::int;
    
    FOR j IN 1..item_count LOOP
      SELECT id INTO product_record
      FROM products
      ORDER BY random()
      LIMIT 1;
      
      DECLARE
        qty_requested INT := 5 + floor(random() * 50)::int;
        qty_approved INT;
      BEGIN
        -- If approved or completed, set approved quantity
        qty_approved := CASE 
          WHEN (SELECT status FROM branch_requests WHERE id = request_id) IN ('approved', 'completed')
          THEN qty_requested - floor(random() * 5)::int
          ELSE NULL
        END;
        
        INSERT INTO branch_request_items (
          request_id,
          product_id,
          quantity_requested,
          quantity_approved,
          notes
        ) VALUES (
          request_id,
          product_record.id,
          qty_requested,
          qty_approved,
          CASE WHEN random() < 0.3 THEN 'Urgente para obra' ELSE NULL END
        );
      END;
    END LOOP;
    
    request_counter := request_counter + 1;
  END LOOP;
  
END $$;
