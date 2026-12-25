# Backend plan

Status on 2026-12-26. Read with `architecture.md` and `system-design.md`.

## Where the project stands

- All planned UI screens are built.
- On the real API: signup, login, email verification, password reset, feed, posts, likes, comments, post page, campus feed, profile, search.
- On demo data (`frontend/src/mocks/`, served by `queryFn` in `frontend/src/store/*Api.ts`): challenges, coins and levels, friends/follow, notifications, profile edit and settings, post photos/feeling/place/save/report, business page, chat, stories, premium, admin panel.
- To connect a screen, turn its `queryFn` into a `query`. Pages should not need to change.
- Performance: first round done. Mobile TBT is still far above 200 ms; measure again once real APIs replace the demo data. Self-hosting fonts is optional and not done.

## Steps

Each step: database tables, API, tests, then remove the demo data behind the screens.

1. **Foundation:** admin role (now only `utils/isStaff.ts`, demo account), campus verification (nothing sets `campusVerifiedAt` except the seed), rate limit per signed-in user as well as per address (a campus may share one address), logs and error tracking.
2. **Profiles:** profile edit, settings, follow.
3. **Photos:** file storage and CDN, post photos, save, report.
4. **Notifications and chat:** real time (WebSocket), background job queue.
5. **Stories:** expire after 24 hours.
6. **Coins and challenges:** coin ledger, leaderboard, coupons.
7. **Business and admin:** offers, sponsorships, moderation.
8. **Premium:** payment gateway.
9. **Scale and launch:** k6 load tests, caching, indexes, read replica, backups, deploy.

## Rules (1–2 million users)

- No state in server memory, so more servers can be added.
- Cursor pagination on every list.
- Coins, coupons and payments are idempotent.
- Kafka and Elasticsearch only when measurements show the need.

## Not decided yet (ask the user)

- Where files are stored.
- Payment gateway (bKash, Nagad, SSLCommerz).
- SMTP account.
- Hosting.
