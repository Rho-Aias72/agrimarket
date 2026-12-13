CREATE TABLE IF NOT EXISTS productos (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre     TEXT    NOT NULL,
    categoria  TEXT    NOT NULL,
    precio     INTEGER NOT NULL CHECK (precio > 0),
    unidad     TEXT    NOT NULL,
    stock      INTEGER NOT NULL CHECK (stock >= 0),
    productor  TEXT    NOT NULL,
    municipio  TEXT    NOT NULL,
    icono      TEXT,
    publicado  INTEGER NOT NULL DEFAULT 0 CHECK (publicado IN (0, 1)),
    creado_en  TEXT    NOT NULL DEFAULT CURRENT_TIMESTAMP
);
