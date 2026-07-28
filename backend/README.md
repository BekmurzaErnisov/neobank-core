# 💻 NeoBank Backend API (NestJS)

Серверная часть банкинга. Настроена на работу с переменными окружения и Docker.

## Инфраструктура
* **Порт приложения**: 3000
* **Порт СУБД (PostgreSQL)**: 5433 (изменен во избежание конфликтов с локальным Postgres)

## Доступные API Эндпоинты
* `POST /api/users/register` — Регистрация клиента (Bcrypt хэширование)
* `POST /api/auth/login` — Авторизация и выдача JWT-токена
* `POST /api/accounts` — Открытие счета (Защищено JWT)
* `GET /api/accounts` — Получение счетов текущего юзера (Защищено JWT)
* `POST /api/transactions/transfer` — ACID-перевод между счетами (Защищено JWT)
* `GET /api/transactions/history` — Лента операций (Защищено JWT)
