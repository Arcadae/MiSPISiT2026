import express from 'express';
import pg from 'pg';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 8080;

const dbUrl = process.env.DATABASE_URL || 'postgres://app:app@localhost:5432/app';
const pool = new pg.Pool({ connectionString: dbUrl });

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'templates'));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/bootstrap', express.static(path.join(__dirname, 'node_modules/bootstrap/dist')));

// ---------- Главная ----------
app.get('/', (req, res) => res.render('index'));

// ---------- Просмотр списка ----------
app.get('/inserts', async (req, res) => {
  const result = await pool.query('SELECT * FROM inserts ORDER BY id DESC');
  res.render('inserts/list', { inserts: result.rows });
});

// ---------- Форма ----------
app.get('/inserts/new', (req, res) => {
  res.render('inserts/form', { insert: null });
});

// ---------- Создание ----------
app.post('/inserts', async (req, res) => {
  const start_time = Number(req.body.start_time);
  const duration = Number(req.body.duration);
  const ad_file = (req.body.ad_file || '').trim();
  const transition = req.body.transition || 'cut';
  const comment = (req.body.comment || '').trim(); // НОВОЕ ПОЛЕ

  let reason = null;
  if (!Number.isFinite(start_time) || start_time < 0) reason = 'start_time_negative';
  else if (!Number.isFinite(duration) || duration <= 0) reason = 'duration_invalid';
  else if (!ad_file) reason = 'ad_file_empty';
  else {
    const overlaps = await pool.query(
      'SELECT id FROM inserts WHERE $1 < start_time + duration AND $1 + $2 > start_time',
      [start_time, duration]
    );
    if (overlaps.rows.length > 0) reason = 'overlap';
  }

  if (reason) {
    return res.redirect(`/errors/invalid-timecode?reason=${reason}&start_time=${start_time}&duration=${duration}`);
  }

  const result = await pool.query(
    'INSERT INTO inserts (start_time, duration, ad_file, transition, status, comment) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id',
    [start_time, duration, ad_file, transition, 'ready', comment]
  );

  await pool.query(
    'INSERT INTO events (action_type, record_id) VALUES ($1, $2)',
    ['CREATE_INSERT', result.rows[0].id]
  );

  res.redirect(`/inserts/${result.rows[0].id}`);
});

// ---------- Карточка ----------
app.get('/inserts/:id', async (req, res) => {
  const result = await pool.query('SELECT * FROM inserts WHERE id = $1', [req.params.id]);
  if (result.rows.length === 0) return res.status(404).send('Вставка не найдена');
  res.render('inserts/show', { insert: result.rows[0] });
});

app.post('/inserts/:id/tested', async (req, res) => {
  const id = req.params.id;
  await pool.query("UPDATE inserts SET status = 'tested' WHERE id = $1", [id]);

  // Фиксируем событие (ЛР5)
  await pool.query(
    'INSERT INTO events (action_type, record_id) VALUES ($1, $2)',
    ['MARK_TESTED', id]
  );

  res.redirect(`/inserts/${id}`);
});

// ---------- События (ЛР5) ----------
app.get('/events', async (req, res) => {
  const result = await pool.query(`
    SELECT e.id, e.action_type, e.record_id, e.created_at, i.ad_file
    FROM events e JOIN inserts i ON e.record_id = i.id ORDER BY e.created_at DESC
  `);
  res.render('events/list', { events: result.rows });
});

// ---------- Отказ ----------
app.get('/errors/invalid-timecode', (req, res) => {
  res.render('errors/invalid-timecode', {
    reason: req.query.reason || 'unknown',
    start_time: req.query.start_time || '',
    duration: req.query.duration || ''
  });
});

app.listen(PORT, '0.0.0.0', () => console.log(`Server on port ${PORT}`));
