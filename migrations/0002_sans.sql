-- A ranked entry can only be written by completing a live Sans challenge.
CREATE TABLE sans_challenges (
  player_id TEXT PRIMARY KEY NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  run_id TEXT NOT NULL UNIQUE,
  started INTEGER NOT NULL
);
CREATE TABLE sans_best (
  player_id TEXT PRIMARY KEY NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  hp INTEGER NOT NULL CHECK(hp BETWEEN 1 AND 20),
  won_at INTEGER NOT NULL
);
CREATE INDEX sans_order ON sans_best(hp DESC,won_at,player_id);
CREATE TABLE endings (
  player_id TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  route TEXT NOT NULL CHECK(route IN ('peace','neutral','slaughter')),
  earned_at INTEGER NOT NULL,
  PRIMARY KEY(player_id,route)
);
