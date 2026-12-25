# AI Agent Rules

Rules for AI coding agents working on Nioface.

## Before you change anything

- Read [docs/architecture.md](docs/architecture.md).
- Read the files you are about to edit and follow their existing style.

## Project layout

- `frontend/`: React 19 app built with Vite, written in TypeScript.
- `backend/`: Express 5 API in TypeScript, with PostgreSQL (Prisma) and Redis.
- `docs/`: project documentation.

## Commands

Run these inside `frontend/`:

| Task | Command |
|---|---|
| Install dependencies | `npm install` |
| Start the dev server | `npm run dev` |
| Lint | `npm run lint` |
| Test | `npm test` |
| Production build | `npm run build` |

## Atomic design

- Components live in `frontend/src/components/`: `atoms`, `molecules`, `organisms`, `templates`, `pages`.
- Import only from lower levels: `pages → templates → organisms → molecules → atoms`.
- Atoms, molecules and templates take data through props. They do not use the Redux store or services.
- Each component has its own folder:

```
Name/
├── Name.Component.tsx
├── Name.Types.ts
├── Name.Tests.tsx
└── index.ts
```

- Import a component through its folder: `import Avatar from '@/components/atoms/Avatar'`.
- Style with Tailwind CSS classes. Do not add CSS Module files. Theme colours go in `src/styles/global.css` under `@theme`.
- Padding, margin and gap use only the spacing tokens: `tight`, `element`, `card`, `section`, `page`, `nav`, `rail` (for example `p-card`, `gap-element`). Do not use numbers such as `p-4`.
- Corners: `rounded-xl` for cards, tickets and panels; `rounded-lg` for buttons, fields and tiles inside a card; `rounded-full` for pills and avatars. No other radius.
- Use colour tokens such as `bg-surface` or `text-primary`, never hex values in components. Dark values are set in the `.dark` block of `global.css`.
- API calls go in `src/services/`.
- Interface text goes in both `src/i18n/locales/bn.ts` and `en.ts`, and is read with `useTranslation`. Atoms and molecules receive it as props.

## Performance

- Load every page with `lazy(() => import(...))` in `src/routes/`.
- Use `import()` for large libraries or components that are not needed on first load.
- Images load lazily. Give only images visible on page open `loading="eager"` and, for the most important one, `fetchPriority="high"` (`priority` on `Avatar`).
- Keep images in `src/assets/` or `public/` so the build compresses them.

## Backend

Run these inside `backend/`: `npm run dev`, `npm run lint`, `npm test`, `npm run build`, `npm run db:migrate`, `npm run db:seed`.

- Each feature lives in `src/features/<name>/`: `router`, `controller`, `service`, `repository`, `schema` (Zod), `test` and `index.ts`. Use `users` as the example. Create only the files a feature needs.
- Calls go one way: router → controller → service → repository.
- Only repositories query the database. A feature uses another feature through its `index.ts`.
- Validate every input with Zod. Never return private fields such as email.
- Imports end in `.js` (Node ES modules).
- Change the database only through Prisma migrations.
- Keep no state in process memory; use PostgreSQL or Redis, because several processes run.

## Rules

- Keep changes limited to what was asked.
- Use function components and hooks.
- Do not add a dependency or change the stack without asking.
- Never commit secrets, `.env` files, `node_modules/` or `dist/`.
- Run `npm run lint`, `npm test` and `npm run build` before saying frontend work is done. If either fails, say so.
- Commit or push only when asked.
- Update `docs/architecture.md` when the structure or stack changes.
