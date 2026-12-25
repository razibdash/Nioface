# Coin history and archiving

Status: the screen works this way with demo data. The server side below is **not built yet**.

## Problem

Every like earns coins, so one active person can collect hundreds of rows a day. Nobody scrolls through that, and one table that only grows gets slow.

## What the app shows

| Age | Shown as |
|---|---|
| Last 30 days | One row per day for all likes; each gift and challenge prize on its own |
| 1 to 12 months | One row per month: received and given |
| Older than 12 months | Not shown |

## What the server keeps

| Table | Holds | Kept for |
|---|---|---|
| `wallets` | balance and total earned, one row per person | always |
| `coin_entries` | every change, partitioned by month | 90 days, then the partition moves to the archive |
| `coin_months` | received and given per person per month | 12 months shown, then archived |

- The balance is read from `wallets`, never added up from history, so archiving cannot change anyone's coins or level.
- Archived rows are moved to cheap storage, not deleted: a disputed gift or coin fraud may need them.
- A whole month is detached at once (`ALTER TABLE ... DETACH PARTITION`), which avoids deleting millions of rows one at a time.
- A scheduled job runs monthly: fill `coin_months`, check the totals, then detach and export the old partition.

The 30 days, 90 days and 12 months are proposals. How long money-like records must legally be kept has not been checked.
