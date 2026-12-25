# Who to follow

Status: the screens and the mixing rule work with demo data ([suggest.ts](../frontend/src/utils/suggest.ts)). The server side below is **not built yet**.

## The rule

1. Three pools, plus the rest: **mutual** (followed by people you follow), **new** (joined in the last 14 days), **popular** (10,000 followers or more).
2. Places are filled in a fixed pattern, mostly mutuals: mutual, mutual, new, mutual, popular, mutual, new, other.
3. Inside a pool the order is a weighted shuffle. More mutuals, a newer account or more followers make an early place more likely, not certain.
4. One random seed per visit: the list holds still while you use it and changes on reload.

People you already follow, have hidden or have blocked never appear.

## At scale

Finding friends of friends on every page view would join millions of rows. So the work is split: pools are prepared in the background, and a request only mixes them.

| Piece | How |
|---|---|
| `follows(follower_id, followee_id, created_at)` | primary key on both, second index on `followee_id` |
| `users.follower_count` | counted like likes: Redis first, written to the database in batches |
| `suggest:{user}:mutual` | Redis sorted set, best 200, score = number of mutuals; kept 24 hours |
| `suggest:new`, `suggest:popular` | two sorted sets shared by everyone, rebuilt every few minutes |

**Building the mutual pool** (a queued job, after a follow or for an active user whose set has expired): take up to 500 of the latest people you follow, up to 200 of the people each of them follows, count the repeats, drop those you already follow, keep the top 200. Very widely followed accounts are not expanded, as their lists say little about you.

**Answering a request:** read the three sets, drop followed and blocked ids, mix with the pattern and the visit's seed, return 15 with the seed and offset as the cursor. The cost depends on the pool size, not on how many users exist.

**A new account** has no mutuals, so those places go to people from the same campus, then new and popular.

For 200,000 users following 200 people each, `follows` has about 40 million rows, which one PostgreSQL server handles with these indexes. That is an estimate, not a load test.
