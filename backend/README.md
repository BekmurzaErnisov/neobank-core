# 💻 NeoBank Backend API (NestJS Enterprise Core)

Серверная архитектура личного кабинета банкинга и интеграционных шлюзов.

## 🛠️ Инфраструктурный контур (Docker)
* **PostgreSQL (Порт 5433)**: Хранение пользователей, счетов, транзакций, истории курсов валют и абонентов ЖКХ.
* **Redis (Порт 6379)**: Брокер сообщений и оперативная память для очередей задач BullMQ.

## 📁 Реализованные модули и эндпоинты
* **`AuthModule` & `UsersModule`**: Регистрация и авторизация клиентов с хэшированием паролей через `bcrypt`.
  * `POST /api/users/register`
  * `POST /api/auth/login`
* **`AccountsModule`**: Генерация уникальных счетов. Поддержка `Soft Delete` (`@DeleteDateColumn`) — счета помечаются датой удаления, но сохраняются для финансового аудита. Заблокировано закрытие счетов с ненулевым балансом.
  * `POST /api/accounts`
  * `GET /api/accounts`
  * `DELETE /api/accounts/:id`
* **`TransactionsModule`**: Внутренние межбанковские переводы. Связан со слоем `NotificationsModule`.
  * `POST /api/transactions/transfer` (ACID-транзакция)
  * `GET /api/transactions/history`
* **`NotificationsModule`**: Асинхронный воркер `NotificationProcessor` для разгрузки главного потока. Принимает задачи на СМС и Email, кладет их в Redis и обрабатывает в фоновом режиме.
* **`RatesModule`**: Фоновый крон-парсер (`@Cron`). Каждые 15 минут забирает XML с API Нацбанка КР, конвертирует через `fast-xml-parser` и обновляет кэш котировок в СУБД.
  * `GET /api/rates`
* **`BillingModule`**: Двухэтапный платежный шлюз для интеграции с коммунальными службами и мобильными операторами. Автоматически наполняет тестовую базу абонентов (Seeding) через `OnModuleInit`.
  * `GET /api/billing/providers` — Список компаний (MegaCom, Aknet, Северэлектро)
  * `POST /api/billing/check` — Этап CHECK (Валидация лицевого счета и вывод долга)
  * `POST /api/billing/pay` — Этап PAY (ACID-списание денег с карты и гашение задолженности)
