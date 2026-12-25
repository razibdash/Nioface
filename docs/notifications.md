# Notifications

Status: the screen, grouping and live arrival work with demo data. The server side below is **not built yet**.

## What the person sees

- Only the last 7 days, 30 lines at most.
- One line per kind and post: "A, B and 12 others liked your post". All follows share one line.
- A number on the bell for lines with something new since the list was last opened.
- New things appear without reloading.

The grouping rule is in [groupNotifications.ts](../frontend/src/utils/groupNotifications.ts).

## At scale

A post with 100,000 likes must not write or load 100,000 lines. So the server keeps the **group**, not every event.

| Piece | How |
|---|---|
| `notifications` | one row per person, kind and post: latest two names, total count, `updated_at`, `read_at`; partitioned by day |
| Writing | the like, comment, share or follow request only adds a job to a queue; a worker updates the group row |
| Reading | `WHERE user_id = ? AND updated_at > now() - 7 days ORDER BY updated_at DESC LIMIT 30`, one indexed query |
| Removing | drop whole day partitions older than 7 days, no row-by-row delete |
| Live | Server-Sent Events: each API process subscribes to Redis pub/sub for the people connected to it |

- Unliking lowers the count; a group that reaches zero is removed.
- A burst of likes on one post sends at most one push every few seconds, not one per like.
- Nobody is notified about their own actions, or by people they blocked.
- If the live connection drops, the browser reconnects and reads the list again, so nothing is lost.

Server-Sent Events is chosen over WebSocket because messages only go one way. Chat will need WebSocket later.
