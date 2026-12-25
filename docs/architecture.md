# Architecture

## Overview

Nioface is a social media site. Verified campus students can also join challenges sponsored by local businesses ([business model](business-model.md), [product plan](product-plan.md)). Planned features: posts, feed, likes, comments, shares, stories, chat, profiles, follow or friends, notifications and search.

The frontend structure is in place. The features are not built yet.

## Frontend

| Part | Choice |
|---|---|
| UI library | React 19 |
| Language | TypeScript |
| Build tool | Vite 8 |
| State | Redux Toolkit |
| Routing | React Router |
| Styling | Tailwind CSS 4 |
| Languages | react-i18next: Bangla (default) and English. User posts are not translated |
| Tests | Vitest, Testing Library |
| Linting | Oxlint |

```
frontend/src/
├── assets/        Images, icons, fonts
├── components/    atoms, molecules, organisms, templates, pages
├── config/        Environment values and constants
├── context/       React contexts
├── hooks/         Shared hooks
├── i18n/          Translation setup and text in each language
├── routes/        Route list
├── services/      API calls
├── mocks/         Demo data for screens whose API is not built (challenges, coins, people, notifications, settings, post photos, saves and reports, business offers and coupons, chat, stories, premium, moderation)
├── store/         Redux store, slices and the RTK Query API (posts, likes, comments, profiles)
├── styles/        Tailwind import and theme
├── test/          Test setup
├── types/         Shared types
└── utils/         Helper functions
```

Component rules are in [AGENT.md](../AGENT.md). `@/` points to `src/`.

## Sign-in and security

| Topic | How |
|---|---|
| Sessions | Random token in an `HttpOnly`, `SameSite=Lax` cookie (`Secure` in production). Redis holds only its hash, for 7 days |
| Passwords | argon2id (built into Node), 8 characters or more, common ones refused |
| Email check | 6-digit code, 15 minutes, 5 guesses. An account is created only after it |
| Forged requests | Changes need the `X-Requested-With: nioface` header |
| Guessing | Rate limit per IP on `/api/v1/auth`, and a pause after repeated wrong passwords |
| Privacy | Sign-up and reset answer the same whether or not the email has an account |
| Campus badge | Student account with a `.edu` or `.ac` email address |
| Access | `requireAuth` in the API. Route guards in the app only decide what to show |

The app calls the API at `/api` on its own address (Vite proxy in development, nginx in production).

Before the site is public: set up email (without `SMTP_HOST`, codes are only written to the log), serve over HTTPS, and set a strong `POSTGRES_PASSWORD`.

## Performance

| Technique | Where |
|---|---|
| Lazy loading | Pages in `src/routes/`, images in `Avatar` |
| Code splitting | Separate chunks per page, plus `react` and `redux` chunks (`vite.config.ts`) |
| Dynamic imports | `import()` in `src/routes/` |
| Asset compression | `vite-plugin-image-optimizer` with `sharp` and `svgo` |
| Build compression | `build/compress.ts` writes `.gz` and `.br` files |
| Priority hints | `fetchPriority` and `loading` on images |

The production web server must be set up to send the `.br` and `.gz` files.

## Backend

Express 5, TypeScript, PostgreSQL with Prisma, Redis, PM2. Feature folders are in `backend/src/features/`. `auth`, `users`, `posts`, `likes`, `comments`, `search` ([how it works](search.md)), `campus`, `admin` and `audit` are built; the others are empty. Staff routes use `requireRole`, which reads the role from the database on every request. The super admin console is at `/super-admin`, with its own sign-in. The first super admin is made with `npm run set-role -- <email> SUPER_ADMIN`. Tables are planned in [database design](database-design.md). Like counts are read from Redis and written to the database every 5 seconds ([feed design](feed-design.md)). The feed loads 10 posts at a time as the reader scrolls (`?campus=true` keeps only verified students), and `GET /posts/:id` gives one post for its own page; the numbers on screen are refreshed from the cache every 10 seconds.

Background work goes through Kafka: a change writes an event to the `outbox` table in the same transaction, `relay.js` sends it to Kafka, and `worker.js` handles it ([design](api-system-design.md)). Kafka, search and the rest of the scaling plan are in [system design](system-design.md).

## Suggested build order

1. Login and profile
2. Posts, feed, likes, comments, shares
3. Follow or friends, notifications
4. Chat
5. Stories

