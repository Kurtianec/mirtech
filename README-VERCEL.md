# MirTech — версия для Vercel + GitHub + Neon

Магазин вживаної техніки (без шахмат). Next.js 15 + PostgreSQL (Neon) + Prisma.

Твои данные уже внутри: 6 товаров, категории, промокоды, настройки, отзывы —
они зальются в Neon сидом (`prisma/seed-data.json`).

---

## ШАГ 1. База данных на Neon

1. Зарегистрируйся на **https://neon.tech** (бесплатный план подходит).
2. Создай проект: **Create project** → имя `mirtech`, регион ближе к Украине
   (например, `Frankfurt (eu-central-1)`).
3. На дашборде найди блок **Connection Details**:
   - выбери **Pooled connection** → скопируй строку — это `DATABASE_URL`
   - выбери **Direct connection** → скопируй строку — это `DIRECT_URL`
4. Там же кнопка **SQL Editor** пригодится позже, если захочешь глянуть таблицы.

Строки имеют вид:
```
postgresql://user:pass@ep-xxx-pooler.eu-central-1.aws.neon.tech/neondb?sslmode=require
postgresql://user:pass@ep-xxx.eu-central-1.aws.neon.tech/neondb?sslmode=require
```
(у pooled-строки в адресе есть `-pooler`, у прямой — нет)

---

## ШАГ 2. Залить проект на GitHub

```bash
# распакуй архив, зайди в папку проекта
cd mirtech-vercel

git init
git add .
git commit -m "MirTech store — initial commit"

# создай пустой репозиторий на https://github.com/new (имя например mirtech)
# БЕЗ README и .gitignore — у нас всё своё

git branch -M main
git remote add origin https://github.com/ТВОЙ_ЛОГИН/mirtech.git
git push -u origin main
```

---

## ШАГ 3. Залить данные в Neon (один раз с компьютера)

Нужен установленный Node.js 18+.

```bash
cd mirtech-vercel

cp .env.example .env
# открой .env и вставь свои строки DATABASE_URL и DIRECT_URL из Neon

npm install
npx prisma db push     # создаст таблицы в Neon
npm run db:seed        # зальёт товары, промокоды, настройки
```

Проверка: в Neon → Tables появятся Product (6 строк), PromoCode (16) и т.д.

---

## ШАГ 4. Подключить Vercel

1. Зайди на **https://vercel.com** → **Sign up with GitHub** (так проще всего).
2. **Add New... → Project** → найди репозиторий `mirtech` → **Import**.
3. Vercel сам определит Next.js. Настройки билда оставь как есть.
4. Перед нажатием **Deploy** открой **Environment Variables** и добавь:

   | Name | Value |
   |---|---|
   | `DATABASE_URL` | pooled-строка из Neon |
   | `DIRECT_URL` | прямая строка из Neon |
   | `ADMIN_PASSWORD` | твой пароль от админки |

5. Жми **Deploy**. Через 2–3 минуты сайт живой:
   `https://mirtech-твой-логин.vercel.app`

---

## ШАГ 5. Дальше всё просто

- Любой `git push` в `main` = автоматический редеплой на Vercel.
- Админка: `https://твой-сайт.vercel.app/admin`
  (пароль — тот, что в `ADMIN_PASSWORD`).
- Картинки товаров лежат в `public/uploads/` — едут вместе с репозиторием.

---

## Если что-то не так

| Проблема | Решение |
|---|---|
| Build error: `PrismaClient` не найден | Проверь, что `postinstall: prisma generate` есть в package.json (есть) |
| Сайт выдаёт 500 на товарах | Проверь `DATABASE_URL` в Vercel → Settings → Environment Variables |
| `prisma db push` ругается на пароль | В строке подключения спецсимволы пароля надо URL-encode (например `@` → `%40`) |
| Хочу новый промокод | Админка → Промокоды, или SQL Editor в Neon |
