import express from 'express';
import pg from 'pg';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 8080;

// Адрес базы берется из переменной окружения, которую задает docker-compose
const dbUrl = process.env.DATABASE_URL || 'postgres://app:app@localhost:5432/app';
const pool = new pg.Pool({ connectionString: dbUrl });

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'templates'));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/bootstrap', express.static(path.join(__dirname, 'node_modules/bootstrap/dist')));
// Функция инициализации БД (создание таблицы и повторные попытки подключения)
async function initDB() {
  let retries = 10;
    while (retries > 0) {
      try {
        // Существующая таблица
        await pool.query(`
          CREATE TABLE IF NOT EXISTS inserts (
            id SERIAL PRIMARY KEY,
            start_time NUMERIC NOT NULL,
            duration NUMERIC NOT NULL,
            ad_file TEXT NOT NULL,
            transition TEXT NOT NULL,
            status TEXT NOT NULL
          );
        `);
        // НОВАЯ ТАБЛИЦА ДЛЯ ЛР5
        await pool.query(`
          CREATE TABLE IF NOT EXISTS events (
            id SERIAL PRIMARY KEY,
            action_type TEXT NOT NULL,
            record_id INTEGER NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
          );
        `);
        console.log('Database connected and tables initialized');
        break;
      } catch (err) {
        console.log(`Database connection failed. Retries left: ${retries}. Error: ${err.message}`);
        retries -= 1;
        if (retries === 0) process.exit(1);
        await new Promise(res => setTimeout(res, 3000));
      }
    }
}
await initDB();

// ---------- Главная ----------
app.get('/', (req, res) => res.render('index'));

// ---------- Просмотр списка ----------
app.get('/inserts', async (req, res) => {
  const result = await pool.query('SELECT * FROM inserts ORDER BY id');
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
    'INSERT INTO inserts (start_time, duration, ad_file, transition, status) VALUES ($1, $2, $3, $4, $5) RETURNING id',
    [start_time, duration, ad_file, transition, 'ready']
  );
  const newId = result.rows[0].id;

  //Записываем событие
  await pool.query(
    'INSERT INTO events (action_type, record_id) VALUES ($1, $2)',
    ['CREATE_INSERT', newId]
  );

  res.redirect(`/inserts`);

});

app.get('/inserts/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      'SELECT * FROM inserts WHERE id = $1',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Вставка не найдена' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// ---------- Отказ ----------
app.get('/errors/invalid-timecode', (req, res) => {
  res.render('errors/invalid-timecode', {
    reason: req.query.reason || 'unknown',
    start_time: req.query.start_time || '',
    duration: req.query.duration || ''
  });
});

// ---------- ЛР5: Экран уведомлений ----------
app.get('/events', async (req, res) => {
  // Получаем события и присоединяем имя файла из таблицы inserts
  const result = await pool.query(`
    SELECT e.id, e.action_type, e.record_id, e.created_at, i.ad_file
    FROM events e
    JOIN inserts i ON e.record_id = i.id
    ORDER BY e.created_at DESC
  `);
  res.render('events/list', { events: result.rows });
});
app.listen(PORT, '0.0.0.0', () => console.log(`Server on port ${PORT}`));
