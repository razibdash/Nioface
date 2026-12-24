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
| Tests | Vitest, Testing Library |
| Linting | Oxlint |

```
frontend/src/
├── assets/        Images, icons, fonts
├── components/    atoms, molecules, organisms, templates, pages
├── config/        Environment values and constants
├── context/       React contexts
├── hooks/         Shared hooks
├── mocks/         Sample data
├── routes/        Route list
├── services/      API calls
├── store/         Redux store and slices
├── styles/        Tailwind import and theme
├── test/          Test setup
├── types/         Shared types
└── utils/         Helper functions
```

Component rules are in [AGENT.md](../AGENT.md). `@/` points to `src/`.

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

Express 5, TypeScript, PostgreSQL with Prisma, Redis, PM2. Feature folders are in `backend/src/features/`. Only `users` (read-only) is built; the others are empty.

Kafka, search and the rest of the scaling plan are in [system design](system-design.md).

## Suggested build order

1. Login and profile
2. Posts, feed, likes, comments, shares
3. Follow or friends, notifications
4. Chat
5. Stories

