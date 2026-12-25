# Foundation (step 1) Implementation Plan

> **For agentic workers:** use superpowers:executing-plans. Steps use checkboxes.

**Goal:** Server-checked roles, bans, campus verification by staff, and a record of what staff did.

**Architecture:** New features `audit`, `admin` and `campus` in `backend/src/features/`. `requireRole` reads the role from the database on every staff request. A ban ends every session and blocks sign-in.

**Tech Stack:** Express 5, Prisma, PostgreSQL, Redis, Zod, Vitest + supertest. No new dependency.

**Spec:** [docs/database-design.md](../../database-design.md)

## Global Constraints

- Follow [AGENT.md](../../../AGENT.md): router → controller → service → repository; only repositories query; other features through `index.ts`; Zod on every input; `.js` imports.
- Roles, lowest first: `USER, MODERATOR, ADMIN, SUPER_ADMIN`. A higher role may do all that a lower one may.
- MODERATOR: campus verification. ADMIN: members, ban, audit log. SUPER_ADMIN: change roles.
- Every list is cursor paginated (`limit` 1 to 50, default 20).
- No commit unless the user asks.

## Review Focus

- Staff acting on someone of equal or higher rank, or on themselves: refused with 403.
- A banned person signing in with the right password: 403 `banned`; wrong password still answers 401.
- Two moderators deciding the same request: the second gets 409.
- A role lowered while the person is signed in: the next staff request is refused.
- A verification request sent twice, or by someone already verified: 409.

---

### Task 1: Schema and migration

**Files:** `backend/prisma/schema.prisma`, new migration `foundation`, `backend/prisma/seed.ts`, new `backend/prisma/set-role.ts`, `backend/package.json` (`set-role` script)

**Produces:** enums `Role`, `VerificationStatus`; `User.role` (default `USER`), `User.bannedAt`; models `Campus { id, name unique, emailDomain unique? }`, `CampusVerification { id, userId, campusId, status, reviewedById?, reviewedAt?, createdAt }` (index `(status, id)`), `AuditLog { id, actorId, action, targetType, targetId, note?, createdAt }` (indexes `(targetType, targetId)`, `(actorId, id)`)

The `method` and `id_card_media_id` columns wait for photo upload (step 3).

- [ ] Edit schema; add to the migration a partial unique index: one `PENDING` request per user
- [ ] `npm run db:migrate -- --name foundation`; expect "in sync"
- [ ] Seed: campuses (du, buet, cu, ru, ju `.ac.bd`); `demo@gmail.com` becomes `SUPER_ADMIN`
- [ ] `set-role.ts <email> <ROLE>`: the way to make the first super admin on a live server

### Task 2: Roles and bans in auth

**Files:** `middleware/auth.ts`, `features/users/users.repository.ts`, `features/auth/auth.service.ts`, `features/auth/auth.test.ts`

**Produces:** `requireRole(min: Role): RequestHandler[]` (sets `res.locals.userId`, `res.locals.role`); `hasRole(role, min): boolean`; `publicAccount` returns `role`

- [ ] Tests: `me` returns `role: 'USER'`; banned login answers 403 `banned`; banned with wrong password answers 401
- [ ] See them fail, implement, see them pass

### Task 3: Admin API

**Files:** `features/audit/{audit.repository,index}.ts`, `features/admin/{admin.router,controller,service,repository,schema,test}.ts`, `app.ts`

**Produces:** `record(tx, { actorId, action, targetType, targetId, note? })`, `findEntries(limit, cursor?)`

| Route under `/api/v1/admin` | Role | Answer |
|---|---|---|
| `GET /members?q=&cursor=` | ADMIN | `{ items: [{ id, name, email, role, banned }], nextCursor }` |
| `PUT /members/:id/ban`, `DELETE` same | ADMIN | 204 |
| `PUT /members/:id/role` `{ role }` | SUPER_ADMIN | 204 |
| `GET /audit?cursor=` | ADMIN | `{ items, nextCursor }` |

Actions: `banned, unbanned, role_changed`. The change and its audit row go in one transaction. Email is returned here only, to staff.

- [ ] Tests: signed out 401; USER 403; ban ends sessions and records; equal or higher rank 403; self 403; role change takes effect on the next request
- [ ] See them fail, implement, see them pass

### Task 4: Campus verification API

**Files:** `features/campus/{campus.router,controller,service,repository,schema,test}.ts`, `app.ts`

| Route | Who | Answer |
|---|---|---|
| `GET /api/v1/campuses` | signed in | `[{ id, name }]` |
| `POST /api/v1/campuses/:id/verification` | STUDENT | 201; 409 if pending or verified; 403 if not a student |
| `GET /api/v1/admin/verifications?cursor=` | MODERATOR | `{ items: [{ id, name, email, university }], nextCursor }` |
| `PUT /api/v1/admin/verifications/:id` `{ approve }` | MODERATOR | 204; 409 if already decided |

Approving sets `users.campus_verified_at` and records `verified`; refusing records `refused`; one transaction.

- [ ] Tests for each row and the Review Focus lines
- [ ] See them fail, implement, see them pass

### Task 5: Frontend uses the server's role

**Files:** `frontend/src/types/account.ts`, `utils/isStaff.ts`, `test/fakeApi.ts`, `AdminPage.Tests.tsx`, `i18n/locales/{bn,en}.ts` (`banned` message)

- [ ] `Account.role`; `isStaff` is true for `ADMIN` and `SUPER_ADMIN`
- [ ] Sign-in screen shows the `banned` message
- [ ] `npm run lint`, `npm test`, `npm run build` in both folders; update `docs/architecture.md`

## After this plan

Connect the admin screen (verify, members, log) to these routes. Per-user rate limit and error tracking, also listed for step 1 in the backend plan.
