# Express-market

REST API интернет-магазина на Node.js + Express с JWT-аутентификацией и простым HTML/CSS/JS клиентом.

## Стек

- **Backend:** Node.js, Express, TypeScript, Prisma ORM, PostgreSQL, Redis
- **Auth:** JWT (access + refresh токены в httpOnly cookies)
- **Frontend:** Vanilla JS, HTML, CSS

## Возможности

- Регистрация и вход пользователей
- Каталог товаров с фильтрацией по категориям
- Корзина (добавление, удаление, подсчёт суммы)
- Панель администратора (пользователь `admin`) — CRUD товаров и категорий

## Запуск

### 1. Переменные окружения

- См. .env.example

### 2. Установка и миграции
```bash
npm install
npx prisma migrate dev
npx prisma generate
```

### 3. Старт
```bash
npm run dev
```

`http://localhost:3000` — клиент.


## API

| Метод | Путь | Описание |
|-------|------|----------|
| POST | `/app/reg` | Регистрация |
| POST | `/app/auth` | Вход |
| POST | `/app/logout` | Выход |
| GET | `/app/products` | Список товаров |
| POST | `/app/product` | Создать товар |
| PUT | `/app/product` | Обновить товар |
| DELETE | `/app/product` | Удалить товар |
| GET | `/app/categories` | Список категорий |
| POST | `/app/categories` | Создать категорию |
| GET | `/app/basket` | Корзина |
| POST | `/app/add-basket` | Добавить в корзину |
| DELETE | `/app/delete-basket` | Удалить из корзины |