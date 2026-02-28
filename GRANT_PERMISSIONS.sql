-- Grant all permissions to rpg_user on all tables
-- Run this as postgres user in pgAdmin Query Tool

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





