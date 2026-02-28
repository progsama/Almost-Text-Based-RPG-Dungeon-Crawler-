-- L01 RPG Database Schema
-- Run after creating the database: psql -d rpg_db -f database_schema.sql

-- Drop tables
DROP TABLE IF EXISTS player_gear CASCADE;
DROP TABLE IF EXISTS gear CASCADE;
DROP TABLE IF EXISTS leaderboard_entries CASCADE;
DROP TABLE IF EXISTS player_stats CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Users table (auth)
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    is_moderator BOOLEAN DEFAULT FALSE,
    is_banned BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Gear table (shop items) - Must be created before player_stats since player_stats references it
CREATE TABLE gear (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    type VARCHAR(50) NOT NULL CHECK (type IN ('weapon', 'armor', 'support')),
    description TEXT,
    price INTEGER NOT NULL CHECK (price >= 0),
    stat_bonus JSONB, -- Flexible stats like {"attack": 10, "defense": 5}
    is_unique BOOLEAN DEFAULT FALSE -- If true, can only be purchased once
);

-- Player stats table
CREATE TABLE player_stats (
    id SERIAL PRIMARY KEY,
    user_id INTEGER UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    player_level INTEGER DEFAULT 1,
    exp INTEGER DEFAULT 0,
    coins INTEGER DEFAULT 0,
    deepest_dungeon_level INTEGER DEFAULT 0,
    health INTEGER DEFAULT 100,
    max_health INTEGER DEFAULT 100,
    equipped_weapon_id INTEGER REFERENCES gear(id) ON DELETE SET NULL,
    equipped_armor_id INTEGER REFERENCES gear(id) ON DELETE SET NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Player gear table (inventory)
CREATE TABLE player_gear (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    gear_id INTEGER NOT NULL REFERENCES gear(id) ON DELETE CASCADE,
    upgrade_level INTEGER DEFAULT 0 CHECK (upgrade_level >= 0),
    purchased_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, gear_id)
);

-- Leaderboard entries
CREATE TABLE leaderboard_entries (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    deepest_level INTEGER NOT NULL CHECK (deepest_level >= 0),
    achieved_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id)
);

-- Create indexes for performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_player_stats_user_id ON player_stats(user_id);
CREATE INDEX idx_player_gear_user_id ON player_gear(user_id);
CREATE INDEX idx_player_gear_gear_id ON player_gear(gear_id);
CREATE INDEX idx_leaderboard_level ON leaderboard_entries(deepest_level DESC);

-- Insert initial gear items (sample data)
INSERT INTO gear (name, type, description, price, stat_bonus, is_unique) VALUES
('Iron Sword', 'weapon', 'A basic iron sword for combat', 100, '{"attack": 10}', false),
('Steel Sword', 'weapon', 'A stronger steel sword', 250, '{"attack": 20}', false),
('Steel Armor', 'armor', 'Protective steel armor', 150, '{"defense": 15}', false),
('Dragon Scale Armor', 'armor', 'Legendary dragon scale armor', 500, '{"defense": 50}', true),
('Health Potion', 'support', 'Restores 50 health points', 50, '{"health_restore": 50}', false),
('Strength Potion', 'support', 'Increases attack by 20% for next dungeon', 75, '{"attack_bonus": 0.2}', false),
('Defense Potion', 'support', 'Increases defense by 20% for next dungeon', 75, '{"defense_bonus": 0.2}', false),
('Magic Sword', 'weapon', 'An enchanted sword with magical properties', 400, '{"attack": 30, "magic": 10}', true);

-- Function to update updated_at timestamp on player_stats
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger to automatically update updated_at
CREATE TRIGGER update_player_stats_updated_at 
    BEFORE UPDATE ON player_stats 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- View for leaderboard
CREATE OR REPLACE VIEW leaderboard_view AS
SELECT 
    u.id,
    u.username,
    ps.player_level,
    le.deepest_level,
    le.achieved_at
FROM leaderboard_entries le
JOIN users u ON le.user_id = u.id
JOIN player_stats ps ON u.id = ps.user_id
WHERE u.is_banned = FALSE
ORDER BY le.deepest_level DESC, le.achieved_at ASC;

-- documentation
COMMENT ON TABLE users IS 'Stores user account information and authentication data';
COMMENT ON TABLE player_stats IS 'Stores player game progression including level, EXP, coins, and health';
COMMENT ON TABLE gear IS 'Catalog of all available gear items in the shop';
COMMENT ON TABLE player_gear IS 'Inventory of gear owned by each player';
COMMENT ON TABLE leaderboard_entries IS 'Records of deepest dungeon levels achieved by players';

COMMENT ON COLUMN users.is_moderator IS 'Flag indicating if user has moderator privileges';
COMMENT ON COLUMN users.is_banned IS 'Flag indicating if user account is banned/disabled';
COMMENT ON COLUMN gear.stat_bonus IS 'JSON object containing stat bonuses (e.g., {"attack": 10, "defense": 5})';
COMMENT ON COLUMN gear.is_unique IS 'If true, this item can only be purchased once per player';
COMMENT ON COLUMN player_gear.upgrade_level IS 'Current upgrade level of the gear item';

-- Grant schema permissions
GRANT ALL ON SCHEMA public TO rpg_user;

-- Grant permissions on all existing tables
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO rpg_user;

-- Grant permissions on all sequences (for SERIAL columns)
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO rpg_user;

-- Set default permissions for future tables
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO rpg_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO rpg_user;

-- Grant usage on sequences (needed for SERIAL columns)
GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO rpg_user;

