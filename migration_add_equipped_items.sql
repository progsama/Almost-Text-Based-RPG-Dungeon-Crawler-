-- Migration: Add equipped_weapon_id and equipped_armor_id to player_stats
-- Run this after updating the schema

-- Add columns for equipped items
ALTER TABLE player_stats 
ADD COLUMN IF NOT EXISTS equipped_weapon_id INTEGER REFERENCES gear(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS equipped_armor_id INTEGER REFERENCES gear(id) ON DELETE SET NULL;

-- Add comments for documentation
COMMENT ON COLUMN player_stats.equipped_weapon_id IS 'References the currently equipped weapon gear item';
COMMENT ON COLUMN player_stats.equipped_armor_id IS 'References the currently equipped armor gear item';


