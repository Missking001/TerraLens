-- ============================================================================
-- Migration: 002_seed_categories.sql
-- Description: Seed initial category tags as defined in PRD.
-- Date: April 2026
-- ============================================================================

INSERT INTO categories (label, value, description) VALUES
  ('Crop Health', 'crop_health', 'Vegetation condition, drought, pests, disease'),
  ('Boundary Marker', 'boundary_marker', 'Fencing, posts, hedgerows, land edges'),
  ('Erosion', 'erosion', 'Soil degradation, runoff, gullying'),
  ('Infrastructure Damage', 'infrastructure_damage', 'Roads, irrigation, buildings, drainage')
ON CONFLICT (value) DO NOTHING;

-- ============================================================================
-- ROLLBACK:
-- DELETE FROM categories WHERE value IN ('crop_health', 'boundary_marker', 'erosion', 'infrastructure_damage');
-- ============================================================================
