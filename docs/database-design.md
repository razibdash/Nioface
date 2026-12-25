# Nioface database design

তারিখ: ২৬ ডিসেম্বর ২০২৬। **অবস্থা: review-এর জন্য প্রস্তাব। কোনো migration লেখা হয়নি।**

PostgreSQL + Prisma। এখনকার ডিজাইন ধরা হয়েছে আপনার বানানো screen, `frontend/src/types/`, demo data আর `docs/`-এর অন্য লেখাগুলো থেকে।

চিহ্ন: ✅ এখনই আছে, ✏️ আছে কিন্তু column বাড়বে, 🆕 নতুন।

## ০. সব জায়গার নিয়ম

| বিষয় | নিয়ম |
|---|---|
| ID | UUIDv7 (সময় অনুযায়ী সাজানো), তাই `id` দিয়েই cursor pagination |
| সময় | `timestamptz`; প্রতিটা table-এ `created_at` |
| টাকা | পূর্ণসংখ্যা, পয়সায় (`amount_poisha`) |
| নাম | table বহুবচন, `snake_case` |
| মোছা | user, post, comment: `deleted_at` বসে, সারি থাকে। like, follow, save: সারি মুছে যায় |
| সংখ্যা (count) | feed-এ যেন গুনতে না হয়, তাই আলাদা column-এ জমা থাকে; আসল সত্য মূল table |
| Database-এ নেই | session আর ইমেইলের OTP code থাকে Redis-এ (এখন যেমন আছে) |

## ১. পুরো ছবি

```mermaid
erDiagram
    users ||--o{ posts : writes
    users ||--o{ follows : follows
    posts ||--o{ likes : gets
    posts ||--o{ comments : gets
    users ||--o| wallets : has
    users ||--o{ conversation_members : chats
    users ||--o{ stories : shares
    users ||--o{ business_members : works_at
    businesses ||--o{ business_members : employs
    businesses ||--o{ offers : gives
    businesses ||--o{ sponsorships : buys
    sponsorships ||--o| challenges : becomes
    challenges ||--o{ entries : receives
    posts ||--o| entries : submitted_as
    offers ||--o{ coupons : issues
    entries ||--o| coupons : wins
    users ||--o{ payments : makes
```

| Module | Table |
|---|---|
| পরিচয় | `users`, `profiles`, `user_settings`, `campuses`, `campus_verifications` |
| সম্পর্ক | `follows`, `blocks`, `hidden_suggestions` |
| পোস্ট | `posts`, `media`, `post_media`, `likes`, `comments`, `shares`, `saved_posts` |
| Notification | `notifications` |
| Chat ও story | `conversations`, `conversation_members`, `messages`, `stories`, `story_views` |
| কয়েন | `wallets`, `like_rewards`, `coin_gifts`, `coin_entries`, `coin_months` |
| Business ও challenge | `businesses`, `business_members`, `offers`, `sponsorships`, `challenges`, `challenge_campuses`, `challenge_prizes`, `entries`, `coupons`, `business_daily_stats` |
| টাকা | `payments`, `subscriptions` |
| Moderation ও system | `reports`, `audit_log`, `outbox` |

## ২. পরিচয়

```mermaid
erDiagram
    users ||--o| profiles : has
    users ||--o| user_settings : has
    users ||--o{ campus_verifications : requests
    campuses ||--o{ campus_verifications : for
    campuses ||--o{ profiles : studies_at
    media ||--o{ profiles : photo_of
```

### `users` ✏️

| Column | Type | নোট |
|---|---|---|
| id | uuid PK | |
| email | text unique | |
| name | text | profile edit-এ নাম বদলালে এখানেই বদলাবে |
| password_hash | text, null | |
| **role** 🆕 | enum `USER, MODERATOR, ADMIN, SUPER_ADMIN` | default `USER` |
| account_type | enum `STUDENT, GENERAL, BUSINESS` | মানুষটা কে (role থেকে আলাদা) |
| birth_date | date | |
| campus_verified_at | timestamptz, null | |
| follower_count, following_count 🆕 | int | Redis-এ জমিয়ে পরে লেখা |
| notifications_seen_at 🆕 | timestamptz, null | bell-এর সংখ্যার জন্য |
| banned_at 🆕 | timestamptz, null | |
| deleted_at 🆕 | timestamptz, null | account মুছলে নাম-ইমেইল মুছে সারি থাকবে, কারণ টাকার হিসাব এতে বাঁধা |
| created_at, updated_at | | |

**Role কে কী পারবে** (উপরেরটা নিচের সব পারে):

| Role | বাড়তি ক্ষমতা |
|---|---|
| USER | সাধারণ ব্যবহার |
| MODERATOR | report দেখা, post সরানো, campus যাচাই অনুমোদন |
| ADMIN | ban, sponsorship অনুমোদন, challenge চালানো |
| SUPER_ADMIN | অন্যদের role বদলানো |

### `profiles` 🆕 (user প্রতি ১টা)

`user_id` PK/FK, `bio`, `campus_id` FK null, `department`, `city`, `batch_year`, `photo_id` FK `media` null, `cover_id` FK `media` null

### `user_settings` 🆕 (user প্রতি ১টা)

`user_id` PK/FK, `messages_from` enum `EVERYONE, FOLLOWING, NOBODY`, `following_seen_by` (একই enum), `suggested` bool, `searchable` bool, `notify_likes`, `notify_comments`, `notify_shares`, `notify_follows`, `notify_challenges` bool, `accent` enum `BLUE, GREEN, PLUM`

### `campuses` 🆕

`id` PK, `name` unique, `email_domain` unique null

### `campus_verifications` 🆕

`id`, `user_id` FK, `campus_id` FK, `email`, `method` enum `EMAIL, ID_CARD`, `status` enum `PENDING, APPROVED, REFUSED`, `id_card_media_id` FK null (যাচাইয়ের পর ছবি মুছে ফেলা হবে), `reviewed_by` FK `users` null, `reviewed_at`
Index: `(status, id)` admin-এর queue-এর জন্য।

## ৩. সম্পর্ক

```mermaid
erDiagram
    users ||--o{ follows : follower
    users ||--o{ follows : followee
    users ||--o{ blocks : blocker
    users ||--o{ hidden_suggestions : hides
```

| Table | Column | Key / Index | নিয়ম |
|---|---|---|---|
| `follows` 🆕 | follower_id, followee_id, created_at | PK (follower_id, followee_id); index (followee_id, created_at) | নিজেকে follow করা যাবে না (CHECK) |
| `blocks` 🆕 | blocker_id, blocked_id, created_at | PK (blocker_id, blocked_id); index (blocked_id) | block করলে দুই দিকের follow মুছবে |
| `hidden_suggestions` 🆕 | user_id, hidden_id, created_at | PK (user_id, hidden_id) | |

আলাদা "friend" table নেই। screen গুলো follow ধরে বানানো; দুজন দুজনকে follow করলে সেটাই বন্ধুত্ব।

## ৪. পোস্ট

```mermaid
erDiagram
    users ||--o{ posts : writes
    posts ||--o{ post_media : shows
    media ||--o{ post_media : used_in
    posts ||--o{ likes : gets
    users ||--o{ likes : gives
    posts ||--o{ comments : gets
    users ||--o{ comments : writes
    comments ||--o{ comments : reply_to
    posts ||--o{ shares : shared_as
    posts ||--o{ saved_posts : saved_as
    users ||--o{ saved_posts : saves
```

### `posts` ✏️

`id`, `author_id` FK, `body`, `feeling` 🆕 enum `HAPPY, EXCITED, SAD, STUDYING` null, `place` 🆕 text null, `like_count`, `comment_count`, `share_count` 🆕, `created_at`, `deleted_at`
Index: `(author_id, id)` ✅

### `media` 🆕 (সব ছবির একটাই তালিকা)

`id`, `owner_id` FK, `storage_key` unique, `mime`, `width`, `height`, `bytes`, `status` enum `UPLOADING, READY, REJECTED`, `created_at`
আসল file থাকবে object storage-এ; database-এ শুধু ঠিকানা।

### অন্যগুলো

| Table | Column | Key / Index |
|---|---|---|
| `post_media` 🆕 | post_id, media_id, position | PK (post_id, position) |
| `likes` ✏️ | post_id, user_id, created_at | PK (post_id, user_id); 🆕 index (user_id) |
| `comments` ✏️ | id, post_id, author_id, body, 🆕 parent_id (null), 🆕 deleted_at | index (post_id, id); (parent_id) |
| `shares` 🆕 | post_id, user_id, created_at | PK (post_id, user_id) |
| `saved_posts` 🆕 | user_id, post_id, created_at | PK (user_id, post_id); index (user_id, created_at) |

Reply এক ধাপই (reply-র reply একই parent-এর নিচে বসবে)।

## ৫. Notification

```mermaid
erDiagram
    users ||--o{ notifications : receives
    posts ||--o{ notifications : about
```

`notifications` 🆕: প্রতিটা ঘটনা নয়, **একটা দল একটা সারি** ("A, B আর আরও ১২ জন like দিয়েছে")।

`id`, `user_id` FK, `kind` enum `LIKE, COMMENT, SHARE, FOLLOW, CHALLENGE`, `post_id` FK null, `challenge_id` FK null, `group_key` text, `latest_actor_ids` uuid[] (শেষ ২ জন), `actor_count` int, `updated_at`, `read_at`
Key: unique (user_id, group_key); index (user_id, updated_at)

[notifications.md](notifications.md)-এ দিন ধরে partition করার কথা আছে। সেটা বাদ দিয়েছি: partition করলে `(user_id, group_key)` unique রাখা যায় না, ফলে একই দল দুই সারি হয়ে যেতে পারে। ৩০ দিনের পুরোনো সারি একটা job অল্প অল্প করে মুছবে।

## ৬. Chat ও story

```mermaid
erDiagram
    conversations ||--|{ conversation_members : has
    users ||--o{ conversation_members : joins
    conversations ||--o{ messages : holds
    users ||--o{ messages : sends
    media ||--o{ messages : attached
    users ||--o{ stories : posts
    stories ||--o{ story_views : seen_by
    users ||--o{ story_views : views
```

| Table | Column | Key / Index |
|---|---|---|
| `conversations` 🆕 | id, pair_key (দুজনের id ছোট-বড় সাজিয়ে), last_message_at | unique (pair_key) |
| `conversation_members` 🆕 | conversation_id, user_id, last_read_message_id, unread_count | PK (conversation_id, user_id); index (user_id) |
| `messages` 🆕 | id, conversation_id, sender_id, body, media_id (null), created_at | index (conversation_id, id) |
| `stories` 🆕 | id, author_id, body, tone enum `INK, BLUE, GOLD, RED`, media_id (null), expires_at | index (author_id, expires_at) |
| `story_views` 🆕 | story_id, viewer_id, created_at | PK (story_id, viewer_id) |

Online আছে কিনা আর "লিখছে..." database-এ যাবে না, Redis-এ থাকবে।

## ৭. কয়েন

```mermaid
erDiagram
    users ||--|| wallets : owns
    users ||--o{ coin_entries : history
    users ||--o{ coin_months : summary
    users ||--o{ coin_gifts : sends
    users ||--o{ coin_gifts : receives
    posts ||--o{ like_rewards : rewarded
    users ||--o{ like_rewards : by
```

| Table | Column | Key / Index | কেন |
|---|---|---|---|
| `wallets` 🆕 | user_id, balance, earned_total | PK user_id; CHECK balance >= 0 | balance কখনো ঋণাত্মক হবে না; level আসে earned_total থেকে |
| `like_rewards` 🆕 | post_id, user_id, giver_paid bool, reversed_at, created_at | PK (post_id, user_id); index (user_id, created_at) | এক post-এ একবারই কয়েন; unlike করে আবার like দিলে নতুন কয়েন নয়; দিনের ৫০-এর সীমা |
| `coin_gifts` 🆕 | id, sender_id, receiver_id, amount, idempotency_key | unique (sender_id, idempotency_key) | দুইবার চাপলেও একবার যাবে |
| `coin_entries` 🆕 | id, user_id, amount (+/−), kind enum `LIKE_GIVEN, LIKE_RECEIVED, LIKE_REVERSED, GIFT_SENT, GIFT_RECEIVED, CHALLENGE_PRIZE`, ref_id, created_at | মাস ধরে partition; index (user_id, id) | প্রতিটা বদলের খাতা; কখনো update হয় না |
| `coin_months` 🆕 | user_id, month, received, spent | PK (user_id, month) | পুরোনো ইতিহাস, মাস ধরে যোগফল ([coin-history.md](coin-history.md)) |

`wallets`, `coin_entries` আর যে ঘটনা থেকে কয়েন এলো, তিনটা **একই transaction**-এ লেখা হবে।

## ৮. Business ও challenge

```mermaid
erDiagram
    businesses ||--|{ business_members : has
    users ||--o{ business_members : is
    businesses ||--o{ offers : creates
    businesses ||--o{ sponsorships : requests
    sponsorships ||--o| challenges : creates
    challenges ||--o{ challenge_campuses : open_to
    campuses ||--o{ challenge_campuses : joins
    challenges ||--|{ challenge_prizes : offers
    challenges ||--o{ entries : receives
    users ||--o{ entries : submits
    posts ||--o| entries : is
    offers ||--o{ coupons : gives
    entries ||--o| coupons : wins
    users ||--o{ coupons : holds
    businesses ||--o{ business_daily_stats : measured_by
```

| Table | Column | Key / Index |
|---|---|---|
| `businesses` 🆕 | id, name, category, logo_media_id | |
| `business_members` 🆕 | business_id, user_id, member_role enum `OWNER, STAFF` | PK (business_id, user_id); index (user_id) |
| `offers` 🆕 | id, business_id, title, detail, valid_until, active, claimed_count, used_count | index (business_id, id) |
| `sponsorships` 🆕 | id, business_id, title, prize, package enum `STARTER, CAMPUS, MULTI`, status enum `REVIEW, LIVE, ENDED, REJECTED`, reviewed_by | index (status, id) |
| `challenges` 🆕 | id, sponsorship_id (null, unique), title, sponsor_name, brief, prize_text, rules text[], needs_photo, starts_at, ends_at, results_at (null), entrant_count | index (ends_at) |
| `challenge_campuses` 🆕 | challenge_id, campus_id | PK (দুটো মিলে); কোনো সারি না থাকলে সব campus |
| `challenge_prizes` 🆕 | challenge_id, rank, reward, coins | PK (challenge_id, rank) |
| `entries` 🆕 | id, challenge_id, user_id, post_id, judge_score, final_score, rank | unique (challenge_id, user_id); unique (post_id); index (challenge_id, final_score) |
| `coupons` 🆕 | id, code, user_id, offer_id (null), entry_id (null), expires_at, used_at, redeemed_by | unique (code); unique (offer_id, user_id); unique (entry_id); CHECK offer_id আর entry_id-র ঠিক একটা থাকবে |
| `business_daily_stats` 🆕 | business_id, day, views | PK (business_id, day) |

- Challenge-এ জমা দেওয়া মানে একটা **post** করা। তাই ছবি, like আর comment আলাদা করে বানাতে হয় না, leaderboard সেই post-এর like থেকে আসে।
- Coupon ব্যবহার: `UPDATE coupons SET used_at = now() WHERE code = ? AND used_at IS NULL`। একটা code দুই দোকানে একসাথে দিলেও একবারই কাটবে।

## ৯. টাকা

```mermaid
erDiagram
    users ||--o{ payments : makes
    businesses ||--o{ payments : billed
    payments ||--o| subscriptions : activates
    payments ||--o| sponsorships : pays_for
    users ||--o{ subscriptions : has
```

| Table | Column | Key / Index |
|---|---|---|
| `payments` 🆕 | id, user_id, business_id (null), purpose enum `PREMIUM, BUSINESS_PAGE, SPONSORSHIP`, sponsorship_id (null), amount_poisha, method enum `BKASH, NAGAD, CARD`, status enum `PENDING, PAID, FAILED, REFUNDED`, gateway_txn_id, idempotency_key, paid_at | unique (gateway_txn_id); unique (user_id, idempotency_key) |
| `subscriptions` 🆕 | id, user_id, business_id (null), plan enum `PREMIUM, BUSINESS_PAGE`, payment_id, starts_at, ends_at, cancelled_at | unique (payment_id); index (user_id, ends_at) |

Gateway থেকে server নিজে নিশ্চিত হলেই `PAID`। Payment-এর সারি কখনো মোছা হবে না।

## ১০. Moderation ও system

```mermaid
erDiagram
    users ||--o{ reports : files
    users ||--o{ audit_log : acts
```

| Table | Column | Key / Index |
|---|---|---|
| `reports` 🆕 | id, reporter_id, target_type enum `POST, COMMENT, USER, STORY`, target_id, reason enum `SPAM, ABUSE, FALSE, ADULT, OTHER`, status enum `OPEN, REMOVED, KEPT`, decided_by, decided_at | unique (reporter_id, target_type, target_id); index (status, target_type, target_id) |
| `audit_log` 🆕 | id, actor_id, action, target_type, target_id, note, created_at | index (target_type, target_id); (actor_id, id) |
| `outbox` 🆕 | id, event, payload jsonb, created_at, sent_at | partial index: sent_at IS NULL |

`reports.target_id` চার রকম জিনিস দেখাতে পারে, তাই এতে foreign key নেই; code যাচাই করবে। বিকল্প ছিল চারটা আলাদা column, সেটা নতুন ধরন যোগ করলেই বদলাতে হতো।

## ১১. যা ইচ্ছা করে রাখিনি

| কী | কেন |
|---|---|
| Creator আয়, payout, ads, boost | [business-model.md](business-model.md)-এর প্রথম সংস্করণে নেই; payout-এ আইনি অনুমোদন লাগবে |
| Group chat | screen নেই। `conversation_members` থাকায় পরে যোগ করা যাবে |
| ভিডিও | screen নেই |
| Feed table | follower-দের feed তালিকা থাকবে Redis-এ ([system-design.md](system-design.md)) |

## ১২. বানানোর ক্রম

একবারে সব migration নয়। যে ধাপ বানানো হবে, শুধু তার table যোগ হবে: (১) role, ban, campus, audit_log → (২) profiles, settings, follows, blocks → (৩) media, saved, shares, reports → (৪) notifications, chat → (৫) stories → (৬) কয়েন → (৭) business, challenge → (৮) টাকা।

`outbox` যোগ হবে যখন প্রথম background queue লাগবে।

## ১৩. আপনি যেগুলো দেখে মত দেবেন

1. **Role:** একজনের একটাই role ধরেছি। একসাথে কয়েকটা লাগলে `user_roles` নামে আলাদা table হবে।
2. **Friend না follow:** শুধু follow ধরেছি।
3. **Challenge-এর entry = post:** তাই entry সবার feed-এ দেখা যাবে।
4. **Business:** একটা business-এ একাধিক লোক (মালিক ও কর্মচারী) রেখেছি, যাতে দোকানের কর্মী coupon যাচাই করতে পারে।
5. **Comment reply:** এক ধাপের reply রেখেছি।
