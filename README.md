# Service CRM

Backend API для CRM автосервиса. Сервис хранит клиентов и их автомобили, расписание записей, заказ-наряды и историю смены статусов.

Стек: Node.js, Express 5, Sequelize, SQLite (по умолчанию). Для production можно переключить диалект на PostgreSQL или MySQL через переменные окружения.

## Возможности

- Клиенты: создание, поиск, просмотр и обновление.
- Автомобили клиента: список и добавление. Автомобиль привязан к клиенту.
- Услуги и сотрудники: справочники, заполняются сидером.
- Записи: создание с проверкой, что автомобиль принадлежит клиенту, расчёт времени окончания по длительности услуги и защита от пересечения слотов у одного сотрудника.
- Свободные слоты: рабочие часы 08:00–18:00, шаг 30 минут, с учётом уже занятого времени.
- Заказ-наряды: из записи или вручную. При завершении связанного заказ-наряда запись переводится в `completed`.
- История статусов для записей и заказ-нарядов.

## Структура

```
src/
  app.js              точка входа и маршруты
  config/             настройки Sequelize
  models/             Client, Vehicle, Service, Employee, Appointment, WorkOrder, StatusHistory
  controllers/        HTTP-обработчики
  services/           бизнес-логика
  validators/         проверка входных данных
  middlewares/        валидация и обработка ошибок
  routes/             маршруты API
migrations/           схема базы
seeders/              начальные услуги, сотрудники, клиенты и автомобили
tests/                API-тесты (Jest, Supertest, SQLite в памяти)
```

## Запуск

```bash
pnpm install
cp .env.example .env
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Сервер слушает порт из `PORT` (по умолчанию `3000`). Корень `GET /` возвращает список эндпоинтов.

Скрипты:

| Команда | Назначение |
| --- | --- |
| `pnpm start` | запуск |
| `pnpm dev` | запуск с перезагрузкой при изменении файлов |
| `pnpm db:migrate` | применить миграции |
| `pnpm db:seed` | загрузить начальные данные |
| `pnpm db:reset` | откатить миграции, применить заново и засеять |
| `pnpm test` | тесты |

## Переменные окружения

| Переменная | Назначение |
| --- | --- |
| `PORT` | порт HTTP-сервера |
| `NODE_ENV` | `development`, `test` или `production` |
| `DB_DIALECT` | `sqlite`, `postgres` или `mysql` |
| `DB_STORAGE` | файл SQLite, по умолчанию `./database.sqlite` |
| `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` | параметры PostgreSQL или MySQL |
| `CORS_ORIGIN` | разрешённый origin, по умолчанию `*` |

Пример PostgreSQL:

```
DB_DIALECT=postgres
DB_HOST=localhost
DB_PORT=5432
DB_NAME=service_crm
DB_USER=postgres
DB_PASSWORD=secret
```

В тестах используется SQLite в памяти, сервер не стартует (`NODE_ENV=test`).

## API

Ошибки приходят в виде `{ "error": { "message": "...", "details": ... } }`. Неизвестный маршрут отвечает `404`.

### Клиенты

| Метод | Путь | Описание |
| --- | --- | --- |
| `GET` | `/api/clients?search=` | список, необязательный поиск |
| `POST` | `/api/clients` | создать: `name`, `phone`, необязательный `email` |
| `GET` | `/api/clients/:id` | клиент по id |
| `PATCH` | `/api/clients/:id` | обновить `name`, `phone`, `email` |
| `GET` | `/api/clients/:id/vehicles` | автомобили клиента |
| `POST` | `/api/clients/:id/vehicles` | добавить автомобиль: `make`, `model`, `licensePlate`, необязательные `year` и `vin` |

### Записи

| Метод | Путь | Описание |
| --- | --- | --- |
| `GET` | `/api/appointments` | список. Фильтры: `date`, `dateFrom`, `dateTo`, `employeeId`, `status` |
| `GET` | `/api/appointments/available` | свободные слоты. Обязательны `date`, `employeeId`, `serviceId` |
| `POST` | `/api/appointments` | создать: `clientId`, `vehicleId`, `employeeId`, `serviceId`, `startTime` (ISO 8601), необязательный `notes` |
| `GET` | `/api/appointments/:id` | запись и история статусов |
| `PATCH` | `/api/appointments/:id` | перенос (`startTime`), заметки или смена `status` |
| `POST` | `/api/appointments/:id/cancel` | отмена |

Статусы записи: `scheduled` → `confirmed` → `in_progress` → `completed`. Из `scheduled` и `confirmed` можно перейти в `cancelled` или `no_show`, из `in_progress` — в `cancelled`. `completed`, `cancelled` и `no_show` конечные.

### Заказ-наряды

| Метод | Путь | Описание |
| --- | --- | --- |
| `GET` | `/api/work-orders` | список. Фильтры: `status`, `clientId` |
| `POST` | `/api/work-orders` | создать из `appointmentId` либо вручную (`clientId`, `vehicleId`, `employeeId`, `serviceId`). Необязательны `description` и `totalPrice` |
| `GET` | `/api/work-orders/:id` | заказ-наряд и история статусов |
| `PATCH` | `/api/work-orders/:id/status` | смена статуса: `status`, необязательный `comment` |

Статусы заказ-наряда: `new` → `in_progress` → `completed`. Из `new` и `in_progress` можно перейти в `cancelled`.
