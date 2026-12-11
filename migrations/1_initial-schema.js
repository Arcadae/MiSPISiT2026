exports.up = (pgm) => {
  // Используем IF NOT EXISTS, чтобы миграция не упала на базе 5-й лабы
  pgm.sql(`
    CREATE TABLE IF NOT EXISTS inserts (
      id SERIAL PRIMARY KEY,
      start_time NUMERIC NOT NULL,
      duration NUMERIC NOT NULL,
      ad_file TEXT NOT NULL,
      transition TEXT NOT NULL,
      status TEXT NOT NULL
    );
  `);
  pgm.sql(`
    CREATE TABLE IF NOT EXISTS events (
      id SERIAL PRIMARY KEY,
      action_type TEXT NOT NULL,
      record_id INTEGER NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
};

exports.down = (pgm) => {
  pgm.sql(`DROP TABLE IF EXISTS events;`);
  pgm.sql(`DROP TABLE IF EXISTS inserts;`);
};
