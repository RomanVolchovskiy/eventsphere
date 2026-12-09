# EventSphere (ЄСвято)

Платформа для планування подій: каталог виконавців (зали, фото, кейтеринг, декор, музика),
підбір під бюджет (Smart Match), бронювання, чат із виконавцем і планувальник заходу
(завдання, гості, таймлайн).

- **Прод:** https://eventsphere-bay.vercel.app (Vercel-проєкт `sobakahav-7468s-projects/eventsphere`)
- **Репозиторій:** `RomanVolchovskiy/eventsphere`, гілка `main` (кожен push у неї автоматично деплоїться)
- **Стан продакшну, секрети, OAuth, платежі:** [PRODUCTION_SETUP.md](PRODUCTION_SETUP.md)

## Стек

| Шар | Що використовується |
|-----|---------------------|
| Фреймворк | Next.js 16 (App Router, Turbopack), React 19, TypeScript |
| Стилі | Tailwind CSS 4 + власні стилі в `src/app/globals.css` |
| БД | PostgreSQL (Supabase, інтеграція Vercel) через Prisma 7 з `@prisma/adapter-pg` |
| Авторизація | NextAuth 4: email + пароль (bcrypt) і Google OAuth |
| Файли | Vercel Blob: фото виконавців |
| Rate limiting | Upstash Redis; без нього працює запасний лімітер у пам'яті |
| Платежі | Stripe, **зараз вимкнено**: Stripe не працює з українськими акаунтами |
| Хостинг | Vercel, команда `sobakahav-7468s-projects` |

> ⚠️ Next.js 16 має несумісні зміни відносно старіших версій. Перед тим як змінювати
> маршрутизацію, кешування чи middleware, читайте документацію в `node_modules/next/dist/docs/`
> (див. [AGENTS.md](AGENTS.md)).

## Локальний запуск

Потрібні Node.js 20+ і npm.

```bash
npm install          # postinstall сам запускає `prisma generate`
cp .env.production.example .env   # і заповнити значення (див. нижче)
npm run dev          # http://localhost:3000
```

> ℹ️ **Локальний `.env` вказує на стару базу Neon, а не на прод.** Прод працює на Supabase.
> Якщо підставите локально `POSTGRES_URL` від Supabase, dev-сервер працюватиме з живими
> даними: усе, що створите чи видалите, з'явиться на сайті.

### Змінні середовища

| Змінна | Обов'язкова | Призначення |
|--------|:-----------:|-------------|
| `POSTGRES_URL` | на проді | Рядок підключення до Supabase. Ставить інтеграція Vercel; `getDb()` бере її першою |
| `DATABASE_URL` | локально, для міграцій і seed | Рядок підключення до Postgres. Запасний для `getDb()` і єдиний для `prisma migrate` / `prisma/seed.ts` |
| `NEXTAUTH_URL` | так | Базова адреса сайту без `/` у кінці. Локально `http://localhost:3000` |
| `NEXTAUTH_SECRET` | так | Згенерувати: `openssl rand -hex 32` |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | для входу через Google | OAuth-клієнт з Google Cloud |
| `BLOB_READ_WRITE_TOKEN` | для завантаження фото | Токен сховища Vercel Blob |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | ні | Спільний rate limiter. Підходить і пара `KV_REST_API_URL` / `KV_REST_API_TOKEN` з інтеграції Vercel |
| `NEXT_PUBLIC_PAYMENTS_ENABLED` | ні | `true` вмикає Stripe Checkout. Без неї бронювання безкоштовні |
| `STRIPE_SECRET_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `STRIPE_WEBHOOK_SECRET` | лише з платежами | Ключі Stripe |

На Vercel env-змінні підхоплюються **лише новим деплоєм**: після зміни потрібен Redeploy.

### База даних

```bash
npx prisma migrate dev       # застосувати міграції до бази з DATABASE_URL (локально)
npx prisma migrate deploy    # те саме для продакшну, без генерації нових міграцій
npx tsx prisma/seed.ts       # демо-виконавці для каталогу (tsx не в залежностях, npx його завантажить)
npx prisma studio            # переглянути дані в браузері
```

Схема лежить у [prisma/schema.prisma](prisma/schema.prisma) (`User`, `Vendor`, `Service`, `Event`,
`Booking`, `Review`, `Guest`, `Timeline`, `Availability`, `Conversation`, `Message`). Prisma Client
генерується в `src/generated/prisma`; код отримує його через `getDb()` з `src/lib/db.ts`.

**Демо-виконавці.** Seed створює виконавців з email на `@eventsphere.com` і без пароля, тож
увійти під ними неможливо. Інтерфейс показує їх з позначкою «Демо», без рейтингу, а бронювати
їх чи писати їм не можна ([src/lib/demo.ts](src/lib/demo.ts)). Реєстрацію на цей домен закрито.

## Скрипти

| Команда | Що робить |
|---------|-----------|
| `npm run dev` | Dev-сервер на Turbopack |
| `npm run build` | Продакшн-збірка |
| `npm run start` | Запуск зібраної версії |
| `npm run lint` | ESLint |

## Структура

```
prisma/              схема, міграції, seed
src/app/             сторінки та API (App Router)
  api/               auth, bookings, conversations, events (гості, таймлайн),
                     vendors, smart-match, payments, google-calendar
  catalog/           каталог виконавців і сторінка виконавця
  smart-match/       підбір виконавців під бюджет
  planner/           планувальник заходу
  messages/          чат
  dashboard/, me/    кабінет клієнта
  vendor/            кабінет виконавця
  pro/               тарифи
  daily/             демо-сторінка (дані захардкоджені, на сторінці є банер)
  terms/, privacy/   юридичні сторінки (тексти в src/lib/legal.ts)
src/components/
  afisha/            поточний дизайн головної, «Афіша»
  noir/, carnival/, atlas/   попередні редакції, головна їх уже не використовує
src/lib/             auth, db, match (движок Smart Match), ratelimit, conversations, stripe…
```

## Деплой

Деплой іде через GitHub-інтеграцію Vercel: push у `main` збирає й публікує прод. Запускати
`vercel deploy` вручну не потрібно. Локальна папка `.vercel/` прив'язана до актуального
проєкту, тож `vercel env ls/add` і `vercel redeploy` працюють звідси. Змінні Supabase позначені
як sensitive, тому `vercel env pull` їх не показує.

З того ж `main` досі збирається й старий проєкт `rpmans-projects/eventsphere`, але його
адреси перенаправляють на eventsphere-bay (`redirects()` у `next.config.ts`). Подробиці в
[PRODUCTION_SETUP.md](PRODUCTION_SETUP.md).

## Перевірка змін

- Відповідь 200 і правдоподібна сторінка ще не означають, що вона працює: частину розділів
  колись наповнювали вигаданими масивами. Перевіряйте, що сторінка читає БД (`getDb()`)
  і що згенеровані нею посилання відкриваються.
- Авторизацію перевіряйте справжнім входом, а не через `/api/auth/providers`.
- Якщо вхід поштою працює, а через Google ні, майже завжди винен `NEXTAUTH_URL`
  (розділ про `NEXTAUTH_URL` у [PRODUCTION_SETUP.md](PRODUCTION_SETUP.md)).

## Відомі обмеження

- Онлайн-оплати вимкнено. Варіанти для України (WayForPay, Fondy, LiqPay, mono) описані
  в [PRODUCTION_SETUP.md](PRODUCTION_SETUP.md).
- `/daily` працює на демо-даних.
- Реквізити оператора в `src/lib/legal.ts` ще не заповнені.
