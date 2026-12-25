# API ও Kafka system design

তারিখ: ২৬ ডিসেম্বর ২০২৬। **অবস্থা: review-এর জন্য প্রস্তাব। এর কোনো কোড লেখা হয়নি।**

Table-এর বিবরণ: [database-design.md](database-design.md)। বড় হওয়ার পরিকল্পনা: [system-design.md](system-design.md)।

## ১. লক্ষ্য

- frontend-এর প্রতিটা screen demo data ছেড়ে আসল API-তে চলবে।
- ১০-২০ লাখ user মাথায় রেখে গঠন।
- পেছনের কাজ (notification, feed, হিসাব) Kafka দিয়ে, যাতে user-এর request আটকে না থাকে।

## ২. সিদ্ধান্ত: Kafka এখন থেকেই

আগের plan ছিল Kafka পরে, দরকার হলে। এখন শুরু থেকেই থাকবে। দাম: একটা বাড়তি server চালাতে, দেখতে আর backup রাখতে হবে (local-এও প্রায় ১ GB RAM), আর খরচ বাড়বে।

### Event Kafka-তে পাঠানোর তিন উপায়

| উপায় | সুবিধা | অসুবিধা |
|---|---|---|
| ক. API সরাসরি Kafka-তে পাঠায় | সহজ | database-এ লেখা হলো কিন্তু Kafka বন্ধ থাকলে event **হারিয়ে যায়** |
| **খ. Outbox (বাছাই)** | data আর event একই transaction-এ; কিছু হারায় না | একটা relay process লাগে; সামান্য দেরি |
| গ. Debezium দিয়ে database-এর log পড়া | কোড কম | আরেকটা বড় ব্যবস্থা চালাতে হয় |

## ৩. পুরো ছবি

```mermaid
flowchart LR
    web[React app] -->|HTTPS| api[API servers]
    web <-->|SSE ও WebSocket| api
    api --> pg[(PostgreSQL + outbox)]
    api --> redis[(Redis)]
    api -->|ছবির signed URL| web
    web -->|সরাসরি upload| store[(Object storage)]
    pg --> relay[Outbox relay]
    relay --> kafka{{Kafka}}
    kafka --> n[notification worker]
    kafka --> f[feed worker]
    kafka --> m[media worker]
    kafka --> s[stats worker]
    n --> pg
    n --> redis
    f --> redis
    m --> store
    s --> pg
    redis -->|pub/sub| api
```

একই codebase (modular monolith), তবে আলাদা process: `api`, `relay`, `worker`।

## ৪. কোনটা সাথে সাথে, কোনটা Kafka দিয়ে

| সাথে সাথে (request-এর ভেতরে) | পরে (Kafka) |
|---|---|
| login, permission, সব পড়া | notification বানানো |
| post, like, comment, follow database-এ লেখা | follower-দের feed সাজানো |
| কয়েনের হিসাব (like-এর একই transaction-এ) | ছবি ছোট করা, location মোছা |
| payment নিশ্চিত করা | follow suggestion তৈরি |
| chat message জমা রাখা | console-এর দিনওয়ারি সংখ্যা |
| | challenge শেষে ফলাফল ও coupon |

কয়েন আর টাকা Kafka-তে দিচ্ছি না: balance দেরিতে বা দুইবার বদলানো চলবে না। like-এর সংখ্যা, search (database trigger) যেমন আছে তেমনই থাকবে।

## ৫. Kafka-র নিয়ম

### Topic

| Topic | Event | Key (একই key-র ক্রম ঠিক থাকে) | কে পড়ে |
|---|---|---|---|
| `nio.social` | post.liked, post.unliked, comment.added, post.shared, user.followed, user.blocked | যিনি notification পাবেন | notification, feed |
| `nio.posts` | post.created, post.deleted | author | feed, stats |
| `nio.media` | media.uploaded | media id | media |
| `nio.chat` | message.sent | conversation | notification |
| `nio.users` | user.signed_up, campus.verified, user.banned | user | stats, feed |
| `nio.challenges` | entry.submitted, challenge.ended | challenge | results, notification |
| `nio.billing` | payment.paid, payment.refunded | user | subscription, রসিদ ইমেইল |

শুরুতে প্রতি topic-এ ৬টা partition। পরে বাড়ানো যায়, তবে তখন key-র ক্রম সাময়িক এলোমেলো হতে পারে।

### Event-এর গঠন

```json
{ "id": "uuidv7", "type": "post.liked", "version": 1, "at": "2026-12-26T10:00:00Z",
  "actorId": "…", "data": { "postId": "…", "ownerId": "…" } }
```

Event-এ ইমেইল, নাম বা message-এর লেখা থাকবে না, শুধু id।

### নির্ভরযোগ্যতা

| সমস্যা | ব্যবস্থা |
|---|---|
| Kafka বন্ধ | outbox-এ জমবে, ফিরলে যাবে; site চলতে থাকবে |
| একই event দুইবার | প্রতি consumer `processed_events(consumer, event_id)` মিলিয়ে দেখবে |
| consumer বারবার fail | ৫ বার চেষ্টা, তারপর `<topic>.dlq`-তে; console-এ সংখ্যা দেখাবে |
| অনেক relay একসাথে | `FOR UPDATE SKIP LOCKED` |
| পিছিয়ে পড়া | consumer lag মাপা, বেশি হলে worker বাড়ানো |

একই key-র দুটো event দুই relay আগে-পরে পাঠাতে পারে, তাই consumer ক্রমের উপর ভরসা না করে database থেকে বর্তমান অবস্থা পড়বে। outbox-এর পাঠানো সারি ৭ দিন পর মোছা হবে।

### প্রযুক্তি

- Broker: `apache/kafka` (KRaft, ZooKeeper লাগে না)। local-এ ১টা, live-এ অন্তত ৩টা বা managed service।
- Client: `@confluentinc/kafka-javascript`। `kafkajs` আর রক্ষণাবেক্ষণ হচ্ছে না বলে ধরা হচ্ছে। এটা native library, তাই Windows আর Alpine Docker-এ install হয় কিনা সবার আগে যাচাই করতে হবে।

## ৬. API

সব `/api/v1`-এর নিচে, তালিকায় cursor pagination, ইনপুটে Zod, টাকা ও কয়েনে `Idempotency-Key`। ✅ মানে API আছে, শুধু frontend জুড়তে হবে।

| Module | API | Frontend-এর কোন কাজ |
|---|---|---|
| Admin ✅ | `/admin/members`, `/admin/members/:id/ban`, `/admin/verifications`, `/admin/audit` | পুরোনো `/admin` পাতার member, verify, log |
| Profile | `GET/PUT /me/profile`, `GET/PUT /me/settings` | getProfileDetails, saveProfileDetails, getSettings, saveSettings |
| Follow | `PUT/DELETE /users/:id/follow`, `GET /users/:id/follow-stats`, `GET /me/following`, `GET /suggestions`, `PUT /users/:id/block` | setFollow, getFollowStats, getFollowing, getSuggestions |
| Notification | `GET /notifications`, `PUT /notifications/read`, `GET /events` (SSE) | getNotifications, markNotifications |
| Media | `POST /media` (signed URL), `POST /media/:id/done` | ছবি upload |
| Post extras | `POST /posts` (ছবি, feeling, place সহ), `PUT/DELETE /posts/:id/save`, `GET /me/saved`, `POST /reports` | attachDetails, setSaved, reportPost, getPostExtras |
| Moderation | `GET /admin/reports`, `PUT /admin/reports/:id` | decideReport |
| Chat | `GET /chats`, `GET/POST /chats/:userId/messages`, `PUT /chats/:userId/read`, `WS /ws` | getChats, getThread, sendMessage, readChat |
| Story | `GET/POST /stories`, `PUT /stories/:id/seen`, `DELETE /stories/:id` | getStories, addStory, seeStory, deleteStory |
| Coins | `GET /coins`, `GET /coins/history`, `POST /coins/gifts` | getCoinSummary, getCoinHistory, sendGift |
| Challenge | `GET /challenges`, `GET /challenges/:id`, `…/standings`, `…/result`, `POST …/entries` | getChallenges, getStandings, getResult, enterChallenge |
| Business | `GET/POST /offers`, `PUT /offers/:id`, `POST /offers/:id/claim`, `POST /coupons/redeem`, `GET/POST /sponsorships`, `PUT /admin/sponsorships/:id`, `GET /business/report` | businessApi-র সব, decideSponsorship |
| Premium | `GET /membership`, `POST /payments`, `POST /payments/callback`, `PUT /membership` | getMembership, subscribe, setRenews, setAccent |

Chat WebSocket দিয়ে (দুই দিকে যায়), notification SSE দিয়ে (এক দিকে)। একাধিক server-এর মধ্যে পৌঁছাতে Redis pub/sub।

## ৭. বানানোর ক্রম

প্রতিটা ধাপ শেষ: migration → API → test → frontend জোড়া → browser-এ দেখা।

| ধাপ | কী | কেন এই জায়গায় |
|---|---|---|
| ০ | Kafka ভিত্তি: Docker, outbox, relay, consumer কাঠামো, DLQ | পরের সব এর উপর |
| ১ | পুরোনো `/admin` পাতা জোড়া | API তৈরি আছে |
| ২ | Profile, settings, follow, notification | প্রথম আসল Kafka consumer |
| ৩ | Media, ছবি, save, report | |
| ৪ | Chat | |
| ৫ | Story | |
| ৬ | কয়েন | |
| ৭ | Challenge ও business | কয়েন আর ছবি লাগে |
| ৮ | Premium ও payment | gateway লাগে |
| ৯ | Load test, monitoring, deploy | |

## ৮. আপনার সিদ্ধান্ত লাগবে

| কী | কখন লাগবে | আমার প্রস্তাব |
|---|---|---|
| ছবি কোথায় থাকবে | ধাপ ৩ | local-এ S3-ধরনের ব্যবস্থা; live-এ Cloudflare R2 বা AWS S3 |
| Payment gateway | ধাপ ৮ | SSLCommerz (bKash, Nagad, card একসাথে); ততদিন নকল gateway |
| Live-এ Kafka | ধাপ ৯ | managed service |
