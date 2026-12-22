-- Legacy players have no trustworthy registration or last sign-in timestamp.
ALTER TABLE players ADD COLUMN registered_at INTEGER;
ALTER TABLE players ADD COLUMN last_login_at INTEGER;

-- Membership is granted by the operator, never by a public registration field.
CREATE TABLE game_admins (
  player_id TEXT PRIMARY KEY NOT NULL REFERENCES players(id) ON DELETE CASCADE
);
