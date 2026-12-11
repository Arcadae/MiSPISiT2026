exports.up = (pgm) => {
  pgm.sql(`
    ALTER TABLE inserts ADD COLUMN IF NOT EXISTS comment TEXT DEFAULT '';
  `);
};

exports.down = (pgm) => {
  pgm.sql(`ALTER TABLE inserts DROP COLUMN IF EXISTS comment;`);
};
