-- Remove the automatic inventory update trigger
-- This makes the "mark as received" button purely aesthetic

-- Drop the trigger if it exists
DROP TRIGGER IF EXISTS update_inventory_on_request_completed ON branch_requests;

-- Drop the function if it exists
DROP FUNCTION IF EXISTS handle_request_completed();

-- Ensure the status update still works without inventory changes
-- The handleMarkCompleted function in the frontend will only update the status to "Completada"
