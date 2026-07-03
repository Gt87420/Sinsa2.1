-- Updated comment from lacoloniasystem to sinsasystem
-- Update branch subdomain identifiers to match Vercel deployment URLs
-- Pattern: v0-sinsasystem{identifier}-liart.vercel.app

UPDATE branches
SET subdomain = 'managua'
WHERE code = 'MGA' OR name ILIKE '%managua%';

UPDATE branches
SET subdomain = 'metrocentro'
WHERE code = 'MTC' OR name ILIKE '%metrocentro%';

UPDATE branches
SET subdomain = 'leon'
WHERE code = 'LEO' OR name ILIKE '%león%' OR name ILIKE '%leon%';

UPDATE branches
SET subdomain = 'matagalpa'
WHERE code = 'MTG' OR name ILIKE '%matagalpa%';

-- Casa Matriz should have NULL subdomain (accessed via main URL)
UPDATE branches
SET subdomain = NULL
WHERE is_headquarters = true;

-- Verify the updates
SELECT id, code, name, subdomain, is_headquarters
FROM branches
ORDER BY is_headquarters DESC, name;
