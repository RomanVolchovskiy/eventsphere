# 🚀 EventSphere — Стан продакшну та запуску

> Оновлено: 2026-12-09
> Стан: **сайт живий і відкритий для користувачів** ✅ · БД (Supabase) + авторизація працюють · бронювання у режимі вільного доступу (без оплати)

---

## 📍 Поточний стан (перевірено на проді)

| Що | Значення |
|----|----------|
| **GitHub репо** | `RomanVolchovskiy/eventsphere` (гілка `main`, public) |
| **Vercel команда / проєкт** | `sobakahav-7468s-projects` / `eventsphere` (акаунт на gmail) |
| **Прод-URL** | https://eventsphere-bay.vercel.app |
| **Автодеплой** | ✅ кожен `git push` у `main` автоматично збирає й публікує |
| **База даних (Supabase + Prisma)** | 🟢 інтеграція Supabase у Vercel (`POSTGRES_URL`); дані перенесено з Neon 2026-12-09, каталог показує виконавців |
| **Фото виконавців (Vercel Blob)** | 🟢 сховище `eventsphere-blob` підключене до Production і Preview (`BLOB_READ_WRITE_TOKEN`) |
| **Каталог `/catalog`** | 🟢 читає виконавців з БД, фільтр за категоріями працює (виправлено 2026-08-04) |
| **Smart Match** | 🟢 підбирає з БД; движок у `src/lib/match.ts`, rate limit 30/10хв за IP (виправлено 2026-08-04) |
| **Планувальник `/planner`** | 🟢 показує заходи авторизованого користувача з БД (виправлено 2026-08-04) |
| **`/daily`** | 🚧 демо — заклади захардкоджені, відповідників у схемі немає; на сторінці є банер про це |
| **Авторизація (email)** | 🟢 реєстрація і вхід перевірені на проді 2026-07-29 |
| **Авторизація (Google)** | 🟢 працює — перевірено живим входом 2026-12-09 |
| **Бронювання** | 🟢 режим вільного доступу — підтверджується одразу, без оплати |
| **Платежі (Stripe)** | ⏸️ вимкнені (Stripe не працює для UA — див. нижче) |

**Висновок:** сайт уже публічно доступний. Користувачі можуть реєструватися (email/Google),
переглядати каталог і **бронювати безкоштовно**. Запускати `vercel deploy` вручну НЕ треба.

> ℹ️ **Є два Vercel-проєкти**, обидва автодеплояться з того самого `main`:
> - **актуальний** — `sobakahav-7468s-projects/eventsphere` → https://eventsphere-bay.vercel.app
>   (Supabase + Blob). Локальний `.vercel/project.json` вказує саме на нього, CLI працює;
> - **старий** — `rpmans-projects/eventsphere` → https://eventsphere-rpmans-projects.vercel.app
>   (стара база Neon). Досі збирається з кожного push, але з 2026-12-09 усі його адреси
>   віддають 307 на eventsphere-bay (`redirects()` у `next.config.ts`, умова за host).
>   Видалити сам проєкт можна лише з акаунта rpman у дашборді Vercel.

---

## ✅ Що вже зроблено (кроки 1–2 завершені)

Раніше ці кроки були в планах — зараз вони **виконані й перевірені**:

- **env-змінні у Vercel** виставлені: `POSTGRES_URL` (+ інші від інтеграції Supabase),
  `NEXTAUTH_URL`, `NEXTAUTH_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`,
  `BLOB_READ_WRITE_TOKEN`.
- **БД (Supabase)** підключена через Vercel → Storage → Supabase. Вісім користувачів і п'ять
  виконавців перенесено зі старої бази Neon 2026-12-09 (інші таблиці там були порожні).
- **Авторизація email** — реєстрація і вхід перевірені на живому сайті.

Перевірити самостійно: відкрити сайт → `/register` → зареєструватися новою поштою.

> ⚠️ **Не перевіряйте авторизацію через `/api/auth/providers`.** Ця сторінка показує провайдера
> у списку навіть із вигаданим ключем — вона підтверджує лише те, що провайдер увімкнено в коді.
> Саме через таку «перевірку» в цьому файлі роками стояло, що Google-вхід працює, хоча
> в `GOOGLE_CLIENT_ID` лежав заповнювач. Єдина справжня перевірка — пройти вхід руками.
>
> ℹ️ **`/catalog` тепер справді читає БД** (з 2026-08-04) — сторінка динамічна (`ƒ` у виводі
> `next build`), тож порожній каталог означає порожню або недоступну базу. До того список був
> зашитий масивом і виглядав однаково навіть при мертвій БД — саме через це в цьому файлі
> тривалий час стояло, що «БД працює, каталог віддає дані».

### 🔍 Хардкод замість даних — перевірено 2026-08-04

Сайт будувався інтерфейсом уперед, тож кілька розділів жили на вигаданих масивах. Спільна
прикмета: виконавці з id `"1"`…`"6"`, тоді як у БД ключі — cuid, тож посилання вели у 404.
Знайдено й виправлено: `/catalog`, `/api/smart-match`, `/planner`. Перевірено й визнано
здоровими: `/dashboard` (реальні дані + авторизація), `/pro` (масиви — це тарифи, їм там місце).
`/daily` лишається демонстраційним із банером.

**Як перевіряти надалі:** 200 і правдоподібний вигляд нічого не доводять. Дивитись, чи є в
сторінці виклик `getDb()`, і чи відкриваються посилання, які вона генерує.

---

## 💳 Платежі — режим вільного доступу (поточний)

**Чому без оплати:** Stripe офіційно **не підтримує акаунти, зареєстровані в Україні**
для прийому платежів. Тому на період набору користувачів платний checkout вимкнено,
а бронювання підтверджується одразу.

**Як це керується — один прапорець у Vercel env vars:**

| `NEXT_PUBLIC_PAYMENTS_ENABLED` | Поведінка бронювання |
|-------------------------------|----------------------|
| не встановлено / ≠ `true` (зараз) | **Вільний доступ** — бронювання `CONFIRMED` одразу, без оплати |
| `=true` | Платний Stripe Checkout (потрібні Stripe-ключі, див. нижче) |

> Після зміни прапорця обов'язково **Redeploy** — env підхоплюються лише новим деплоєм.

### Коли будуть платежі: варіанти для України

Stripe для UA-юрособи не підходить. Реальні шляхи:

1. **Український платіжний шлюз** (рекомендовано для UA-ринку) — підтримують ФОП/ТОВ, UAH,
   локальні картки, Apple/Google Pay:
   - **WayForPay** або **Fondy** — підтримують *split-платежі* (комісія платформі + виплата
     виконавцю), що ідеально для маркетплейсу
   - **LiqPay** (ПриватБанк) — найпростіший старт для ФОП
   - **monobank acquiring / Plata by mono** — сучасний, швидке підключення
2. **Закордонна юрособа** (Польща / Естонія e-Residency / US LLC через Stripe Atlas) — тоді
   можна лишити Stripe, але додається юридична/податкова складність.

Заміна торкнеться 3 файлів: `src/app/api/payments/checkout/route.ts`,
`src/app/api/payments/webhook/route.ts`, `src/lib/stripe.ts` + клієнтський виклик у
`BookingPanel.tsx`. Логіка бронювань лишається.

### (Довідково) Якщо вмикати Stripe

1. Ключі: https://dashboard.stripe.com/apikeys → `STRIPE_SECRET_KEY`,
   `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
2. Вебхук: Developers → Webhooks → endpoint
   `https://<домен>/api/payments/webhook`, події `checkout.session.completed`,
   `charge.refunded` → `STRIPE_WEBHOOK_SECRET`
3. Додати ці 3 ключі + `NEXT_PUBLIC_PAYMENTS_ENABLED=true` у Vercel → Redeploy
4. Тест-картка: `4242 4242 4242 4242`, будь-яка майбутня дата, будь-який CVC

---

## 🔐 Безпека — зробити найближчим часом

- [x] ✅ **БД перестворено** (2026-07-29) — стару базу покинуто разом зі скомпрометованим паролем.
  Нова база створена через **Vercel → Storage** (Neon), тож `DATABASE_URL` тепер керується
  інтеграцією й доступна з того ж акаунта Vercel. Схему розгорнуто `prisma migrate deploy`,
  дані залито `prisma/seed.ts`. Стара база лишилась в іншому, недоступному акаунті Neon.
- [x] ✅ **`NEXTAUTH_SECRET` ротовано** (2026-07-29) — попередня версія цього файлу містила його
  у відкритому вигляді в **публічному** репозиторії. Новий секрет виставлено у Vercel (Production)
  і в локальному `.env`, зроблено Redeploy; перевірено — `/api/auth/session` порожня.
- [x] ✅ **Демо-акаунти без паролів** (2026-07-30) — `prisma/seed.ts` лежить у публічному репо,
  тож пароль `password123` з нього знав будь-хто. Тестового клієнта `test@eventsphere.com`
  видалено з БД і з seed; п'ятьом демо-виконавцям `passwordHash` очищено (`null`) і прибрано
  з seed. Вхід ними тепер відхиляється (`CredentialsSignin`) — перевірено на проді.
  Картки каталогу від цього не залежать: `Vendor` посилається на `User`, а не на пароль.
- [x] `.env*` не комітиться (вже в `.gitignore`)
- [x] HTTPS активний (Vercel автоматично)
- [x] ✅ **Старий секрет Google (`…9G8U`) видалено** (2026-08-04)
- [x] ✅ **Старий секрет Google (`…AfMK`) видалено** (2026-12-09) — його використовував лише
  проєкт rpmans, який тепер перенаправляє на bay. Лишився один секрет (`…IUJm`, проєкт bay)
- [ ] При вмиканні платежів — Live-ключі, не Test

---

## КРОК (опційно) — Власний домен

1. Vercel → проєкт → **Settings → Domains** → **Add**
2. Введіть домен → додайте DNS-записи у реєстратора (Vercel покаже які)
3. Дочекайтесь видачі SSL (HTTPS автоматично)
4. **Оновіть** `NEXTAUTH_URL` на новий домен
5. **Додайте** домен у Google OAuth (origins + redirect URI); за наявності платежів — у webhook URL
6. Redeploy

### Google OAuth — де що лежить

Діючий клієнт (налаштований 2026-07-30):

| | |
|---|---|
| Google Cloud проєкт | `eventsphere-498808` |
| OAuth-клієнт | **Web client 1** (Web application) |
| Publishing status | `In production` — заходити можуть усі, верифікація не потрібна |
| Client ID | `299144292043-33a5b4f180ibvet0ga0kliu1uli3hqo5.apps.googleusercontent.com` |

Клієнт належить акаунту **sobakahav@gmail.com** — з іншого акаунта (наприклад, коледжського)
проєкт `eventsphere-498808` не відкривається.

Прописані адреси (додано 2026-12-09 для bay):
- origins: `https://eventsphere-bay.vercel.app`, `https://eventsphere-rpmans-projects.vercel.app`,
  `http://localhost:3000`
- redirect URIs: ті самі, з хвостом `/api/auth/callback/google`

Секрет у консолі видно **лише в момент створення**. Якщо його немає під рукою — не шукайте,
а випустіть новий: Credentials → клієнт → Client secrets → **Add secret**. Старий працює
паралельно, доки його не видалити.

Перевірити ключ, не заходячи в акаунт (покаже `redirect_uri_mismatch`, якщо адреса не прописана):
```
curl -s -i "https://accounts.google.com/o/oauth2/v2/auth?client_id=<CLIENT_ID>&redirect_uri=<URLENCODED_CALLBACK>&response_type=code&scope=openid%20email%20profile" | grep -i ^location
```

При зміні домену: додати нові origins + redirect URI в цьому ж клієнті, оновити `NEXTAUTH_URL`, Redeploy.

> Доступ до Google Calendar API у вході **не запитується** (лише `openid email profile`) — саме тому
> верифікація застосунку не потрібна. Якщо колись знадобиться календар, scope додається окремо
> й тягне за собою верифікацію.

### ⚠️ `NEXTAUTH_URL` — найпідступніша змінна тут

**Симптом:** вхід через Google проходить до кінця, Google питає дозвіл — а потім браузер
показує `ERR_FAILED` на адресі `http://localhost:3000/api/auth/callback/google...`.

**Причина:** у Vercel `NEXTAUTH_URL` = `http://localhost:3000`. NextAuth будує з неї адресу
повернення й віддає Google саме її, тож Google слухняно відправляє користувача на його ж
комп'ютер. Правильне значення — `https://eventsphere-bay.vercel.app` (без `/` у кінці).
Траплялось двічі: 2026-08-04 на старому проєкті (значення злетіло на localhost під час
редагування сусідніх змінних) і на новому проєкті bay, де до 2026-12-09 стояв localhost.

**Перевірка збоку, без входу в акаунт** — покаже, куди прод просить Google повернути:
```bash
U=https://eventsphere-bay.vercel.app
J=$(mktemp); TOK=$(curl -s -c "$J" "$U/api/auth/csrf" | sed -E 's/.*"csrfToken":"([^"]+)".*/\1/')
curl -s -b "$J" -o /dev/null -D - -X POST "$U/api/auth/signin/google" \
  --data-urlencode "csrfToken=$TOK" --data-urlencode "callbackUrl=$U/" \
  | grep -i ^location | grep -oE 'redirect_uri=[^&]+'
```
Має вивести `redirect_uri=https%3A%2F%2Feventsphere-bay.vercel.app...`, а не `localhost`.

> Вхід поштою від цієї змінної **не залежить** — тому «пошта працює, Google ні» вказує саме сюди.

---

## ⚙️ Технічна примітка: БД і rate limiting

Доступ до БД — лише через **Prisma** (`getDb()` у `src/lib/db.ts`); Supabase тут просто
Postgres, клієнта `@supabase/supabase-js` у проєкті немає. `getDb()` бере `POSTGRES_URL`
(інтеграція Supabase), а якщо її немає — `DATABASE_URL`, і дописує `uselibpqcompat=true`,
щоб `sslmode=require` працював без суворої перевірки сертифіката.

**Міграції й seed читають лише `DATABASE_URL`** (`prisma.config.ts`, `prisma/seed.ts`). Щоб
застосувати їх до Supabase, підставте в `DATABASE_URL` рядок підключення до Supabase (краще
прямий, без пулера — `POSTGRES_URL_NON_POOLING`). Змінні Supabase у Vercel позначені як
sensitive, `vercel env pull` їх не віддає — беріть рядок у Supabase Dashboard.

**SQL-консоль Vercel** (Storage → база → Query) просить код автентифікатора і виконує **одну**
команду за раз: скрипт `BEGIN; …; COMMIT;` падає з «cannot insert multiple commands into a
prepared statement». Кілька вставок об'єднуйте в одну команду через `WITH … INSERT`. Для запису
треба вимкнути перемикач «Read only», а після — увімкнути назад.

Фото виконавців вантажаться напряму в **Vercel Blob** (`src/app/api/vendors/me/photos/route.ts`,
`src/app/vendor/PhotoManager.tsx`); без `BLOB_READ_WRITE_TOKEN` маршрут повертає помилку.

Rate limiting (`src/lib/ratelimit.ts`) працює на **Upstash Redis**: лічильники спільні для всіх
інстансів Vercel, тож ліміт не множиться на кількість холодних стартів. Ліміти: реєстрація —
5 за 15 хв на IP, Smart Match — 30 за 10 хв на IP, checkout — 10 за годину на користувача.

Підключення — будь-яка пара змінних: `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN`
(пряме) або `KV_REST_API_URL` / `KV_REST_API_TOKEN` (інтеграція Upstash у Vercel Marketplace).
Без них, а також коли Redis не відповів за 1 с чи повернув помилку, вмикається запасний
лімітер у пам'яті одного інстансу — запит не падає, але ліміт стає слабшим. На проді це видно
в логах: `ratelimit: Upstash Redis не налаштовано` або `fallback на пам'ять`.

---

## 🔗 Корисні посилання

| Сервіс | URL |
|--------|-----|
| Vercel (проєкт) | https://vercel.com/sobakahav-7468s-projects/eventsphere |
| Vercel env vars | https://vercel.com/sobakahav-7468s-projects/eventsphere/settings/environment-variables |
| Прод-сайт | https://eventsphere-bay.vercel.app |
| Supabase | https://supabase.com/dashboard (або Vercel → Storage → `supabase-bole-desert`) |
| Старий проєкт (Neon) | https://vercel.com/rpmans-projects/eventsphere |
| Google Cloud | https://console.cloud.google.com |

---

## 🆘 Troubleshooting

| Симптом | Причина / рішення |
|---------|-------------------|
| Реєстрація/каталог падає | Перевірити `POSTGRES_URL` (інтеграція Supabase) і зробити Redeploy |
| Завантаження фото падає | Немає `BLOB_READ_WRITE_TOKEN` — підключити Blob-сховище до середовища → Redeploy |
| `Configuration` error на логіні | `NEXTAUTH_SECRET` / `NEXTAUTH_URL` не збігається з доменом |
| `redirect_uri_mismatch` (Google) | Redirect URI у Google ≠ домен сайту (має точно збігатися) |
| **Після Google-дозволу браузер кидає `ERR_FAILED` на `localhost:3000`** | `NEXTAUTH_URL` у Vercel вказує на localhost — виправити на прод-домен → Redeploy (див. розділ про `NEXTAUTH_URL`) |
| Пошта працює, Google — ні | Майже завжди `NEXTAUTH_URL` або `GOOGLE_CLIENT_*`; вхід поштою від них не залежить |
| Сторінка «працює», але дані вигадані | Перевірити, чи є в ній `getDb()` — див. розділ про хардкод |
| Бронювання просить оплату, хоча має бути безкоштовним | Прибрати `NEXT_PUBLIC_PAYMENTS_ENABLED` (або ≠ `true`) → Redeploy |
| Зміни в env не діють | Env підхоплюються лише новим деплоєм — зробіть Redeploy |
