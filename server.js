import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 8080;
const DATA_FILE = path.join(__dirname, 'data', 'inserts.json');

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'templates'));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

function readInserts() {
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}
function writeInserts(list) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(list, null, 2), 'utf8');
}
function nextId(list) {
  return list.reduce((m, x) => Math.max(m, x.id), 0) + 1;
}

// ---------- главная (ЛР1, теперь EJS) ----------
app.get('/', (req, res) => res.render('index'));

// ---------- ЛР2: просмотр ----------
app.get('/inserts', (req, res) => {
  res.render('inserts/list', { inserts: readInserts() });
});

// ---------- ЛР2: форма ----------
app.get('/inserts/new', (req, res) => {
  res.render('inserts/form', { insert: null });
});

// ---------- ЛР2: создание / изменение ----------
app.post('/inserts', (req, res) => {
  const start_time = Number(req.body.start_time);
  const duration = Number(req.body.duration);
  const ad_file = (req.body.ad_file || '').trim();
  const transition = req.body.transition || 'cut';

  let reason = null;
  if (!Number.isFinite(start_time) || start_time < 0) reason = 'start_time_negative';
  else if (!Number.isFinite(duration) || duration <= 0) reason = 'duration_invalid';
  else if (!ad_file) reason = 'ad_file_empty';
  else {
    const overlaps = readInserts().find(x =>
      start_time < x.start_time + x.duration &&
      start_time + duration > x.start_time
    );
    if (overlaps) reason = 'overlap';
  }

  if (reason) {
    return res.redirect(
      `/errors/invalid-timecode?reason=${reason}` +
      `&start_time=${encodeURIComponent(req.body.start_time || '')}` +
      `&duration=${encodeURIComponent(req.body.duration || '')}`
    );
  }

  const inserts = readInserts();
  const newItem = { id: nextId(inserts), start_time, duration, ad_file, transition, status: 'ready' };
  inserts.push(newItem);
  writeInserts(inserts);
  res.redirect(`/inserts/${newItem.id}`);
});

// ---------- ЛР2: карточка ----------
app.get('/inserts/:id', (req, res) => {
  const id = Number(req.params.id);
  const insert = readInserts().find(x => x.id === id);
  if (!insert) return res.status(404).send('Вставка не найдена');
  res.render('inserts/show', { insert });
});

// ---------- ЛР2: отказ ----------
app.get('/errors/invalid-timecode', (req, res) => {
  res.render('errors/invalid-timecode', {
    reason: req.query.reason || 'unknown',
    start_time: req.query.start_time || '',
    duration: req.query.duration || ''
  });
});

app.use((req, res) => res.status(404).send('Страница не найдена'));

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server listening on http://0.0.0.0:${PORT}`);
});
