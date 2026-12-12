# Keeper User Service

Система управления пользователями: React, Express, PostgreSQL и pgAdmin.

## Запуск

Требуется Docker Desktop с Docker Compose v2.

```bash
docker compose up --build
```

После запуска:

- приложение: http://localhost:8080
- API: http://localhost:3000
- pgAdmin: http://localhost:5050

Остановка:

```bash
docker compose down
```

## Вход в приложение

- Email: `alexey@keeper.ru`
- Пароль: `Keeper123`
- Код подтверждения при регистрации: `123456`

## pgAdmin

- Email: `admin@keeper.com`
- Пароль: `pgadmin_local_password`

Подключение к PostgreSQL из pgAdmin:

- Host: `postgres`
- Port: `5432`
- Database: `keeper`
- Username: `keeper`
- Password: `keeper_local_password`

