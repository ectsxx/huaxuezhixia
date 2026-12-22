-- One D1 binding (DB). The revision guards read/merge/write across devices.
CREATE TABLE players (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    name_key TEXT NOT NULL UNIQUE,
    salt TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    iterations INTEGER NOT NULL,
    save_json TEXT CHECK (save_json IS NULL OR json_valid(save_json)),
    revision INTEGER NOT NULL DEFAULT 0,
    stations INTEGER NOT NULL DEFAULT 0 CHECK (stations BETWEEN 0 AND 12),
    stars INTEGER NOT NULL DEFAULT 0 CHECK (stars BETWEEN 0 AND 36),
    score INTEGER NOT NULL DEFAULT 0 CHECK (score BETWEEN 0 AND 3360),
    achieved_at INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX players_rank ON players(score DESC, achieved_at, id) WHERE stations > 0;

CREATE TABLE sessions (
    digest TEXT PRIMARY KEY NOT NULL,
    player_id TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL
);
CREATE INDEX sessions_expiry ON sessions(expires_at);
CREATE INDEX sessions_owner ON sessions(player_id, expires_at DESC);

CREATE TABLE rate_limits (
    bucket TEXT PRIMARY KEY NOT NULL,
    hits INTEGER NOT NULL,
    expires_at INTEGER NOT NULL
);
CREATE INDEX limits_expiry ON rate_limits(expires_at);
