-- Keep live Sans tickets and records in place so older clients remain compatible.
CREATE TABLE boss_challenges (
  player_id TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  boss TEXT NOT NULL CHECK (boss IN ('flowey','asriel')),
  run_id TEXT NOT NULL UNIQUE,
  started INTEGER NOT NULL,
  PRIMARY KEY (player_id,boss)
);
CREATE TABLE boss_best (
  player_id TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  boss TEXT NOT NULL CHECK (boss IN ('flowey','asriel')),
  hp INTEGER NOT NULL CHECK (hp BETWEEN 2 AND 20 AND hp % 2 = 0),
  won_at INTEGER NOT NULL,
  PRIMARY KEY (player_id,boss)
);
CREATE INDEX boss_order ON boss_best(boss,hp DESC,won_at,player_id);

CREATE VIEW challenge_scores AS
  SELECT player_id,'sans' AS boss,hp,won_at FROM sans_best
  UNION ALL
  SELECT player_id,boss,hp,won_at FROM boss_best;
