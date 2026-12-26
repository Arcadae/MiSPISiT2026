# AGENTS.md

Стек: Node.js 20, Express, PostgreSQL 16, EJS, Bootstrap 5.
Запуск: `docker compose up -d`, адрес http://localhost:8080
Проверка: сценарий `docs/testing.md`

Структура: 
- `server.js` — логика
- `migrations/` — миграции (не менять старые!)
- `templates/` — EJS
- `docs/` — документация

Правила:
- Структуру базы меняют только новой миграцией.
- Теги опубликованных образов не перезаписывают.
- Папку `backup` и пароли в репозиторий не добавляют.
- После изменения кода нужно проходить сценарий из `docs/testing.md`.
