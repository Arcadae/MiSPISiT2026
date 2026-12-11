# Автоматизация процессов вставки рекламных блоков в видеоконтент

**Лабораторная работа №6: Выпуск версии, миграция, бэкап**
**Стек:** Node.js (Express, EJS), Bootstrap, PostgreSQL, node-pg-migrate.

## Описание системы
Система предназначена для управления вставками рекламных блоков в видеоконтент...

## Функции
1. Создание вставки (с указанием времени, длительности, файла и комментария).
2. Просмотр списка вставок и карточки конкретной записи.
3. Экран уведомлений (событий).
4. Ошибочный сценарий (отказ при некорректном времени).

## Правила
- Время начала не может быть отрицательным.
- Вставки не могут пересекаться по времени.
- Название рекламного файла обязательно.

## Запуск
```text
Репозиторий: https://github.com/Arcadae/MiSPISiT2026
Ветка: lab6
Pull Request: https://github.com/Arcadae/MiSPISiT2026/pull/6
Образ: igrauerstein/mispisit-lab1:0.0.6

git clone -b lab5 https://github.com/Arcadae/MiSPISiT2026
cd MiSPISiT2026
docker compose up -d

git checkout lab6
docker compose up -d

docker compose run --rm backup
docker compose down -v
docker compose up -d db
docker compose run --rm restore
docker compose up -d
