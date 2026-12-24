# Home feed-এর design

তারিখ: ২৫ ডিসেম্বর ২০২৬। **অবস্থা:** প্রস্তাব, এখনো বানানো হয়নি। পুরো system-এর ছবি: [system-design.md](system-design.md)।

## ১. কী লাগবে

**কাজ:** পোস্ট করা, Home feed দেখা, like, comment, নিজের পোস্ট মোছা। Scroll করলে আরও পোস্ট আসবে, আসার সময় skeleton দেখাবে।

**মান:**
- Feed-এর একটা পাতা server থেকে ৯৫% ক্ষেত্রে ৩০০ ms-এর নিচে (p95)।
- ২ লাখ monthly user সামলানো, আর বড় হওয়ার পথ খোলা রাখা।
- Like-এর সংখ্যা কয়েক সেকেন্ড পিছিয়ে থাকলে চলবে। কার পোস্ট কে মুছতে পারে, সেখানে কোনো ছাড় নেই।

**এই ধাপে নেই:** ছবি upload, বন্ধু ও follow, ranking, চ্যালেঞ্জ টিকিট, share।

## ২. হিসাব (২ লাখ MAU)

অনুমান: ৪০% প্রতিদিন আসে (৮০ হাজার), জনপ্রতি দিনে ৩০ পাতা feed, ১০টা like, ২টা comment, ০.৩টা পোস্ট; peak গড়ের ৩ গুণ।

| কী | দিনে | সেকেন্ডে (peak) | বছরে সারি |
|---|---|---|---|
| Feed পড়া | ২৪ লাখ | ~৮৫ | |
| Like | ৮ লাখ | ~২৮ | ~২৯ কোটি |
| Comment | ১.৬ লাখ | ~৬ | ~৬ কোটি |
| পোস্ট | ২৪ হাজার | ~১ | ~৯০ লাখ |

এই চাপ একটা ভালো PostgreSQL আর ২টা API server-এর জন্য বড় নয়। আসল ঝুঁকি হলো `likes` টেবিলের আকার আর ভুল query।

## ৩. গঠন

```
Browser (infinite scroll)
   │  GET /api/v1/feed?cursor=…
   ▼
Load balancer / nginx
   ▼
API server × N  (কোনো state নেই, তাই সংখ্যা বাড়ানো যায়)
   ├── Redis        session, rate limit, পরে feed cache
   └── PostgreSQL   মূল সত্য
```

## ৪. Database

| টেবিল | মূল কলাম | Index |
|---|---|---|
| `posts` | id (UUIDv7), author_id, body (≤২০০০ অক্ষর), like_count, comment_count, created_at, deleted_at | primary key (id); (author_id, id) |
| `likes` | post_id, user_id | primary key (post_id, user_id), তাই দুইবার like হয় না |
| `comments` | id (UUIDv7), post_id, author_id, body | (post_id, id) |

`like_count` আর `comment_count` পোস্টের সারিতেই থাকবে, একই transaction-এ বদলাবে। Feed দেখানোর সময় গুনতে হবে না।

## ৫. API

| কাজ | Request |
|---|---|
| Feed | `GET /api/v1/feed?cursor=&limit=10` |
| পোস্ট করা | `POST /api/v1/posts` (`Idempotency-Key` সহ, যাতে দুইবার না যায়) |
| মোছা | `DELETE /api/v1/posts/:id` (শুধু লেখক) |
| Like দেওয়া / তুলে নেওয়া | `PUT` / `DELETE /api/v1/posts/:id/like` |
| Comment | `GET` / `POST /api/v1/posts/:id/comments` |

উত্তর: `{ items: [...], nextCursor: "…" | null }`

**Cursor কেন, page number কেন নয়:** `OFFSET 10000` দিলে database আগের ১০ হাজার সারি পড়ে ফেলে দেয়, আর নতুন পোস্ট এলে একই পোস্ট দুইবার দেখা যায়। Cursor হলো শেষ পোস্টের id: `WHERE id < cursor ORDER BY id DESC LIMIT 11`। যত নিচেই যান, গতি একই থাকে। ১১তম সারি বলে দেয় আরও আছে কি না।

**প্রতি পাতায় query ২টা, পোস্ট যতই হোক:** (১) পোস্ট আর লেখক একসাথে, (২) এই ১০টার কোনগুলোতে আমি like দিয়েছি।

## ৬. Feed কীভাবে বড় হবে

| ধাপ | Feed কোথা থেকে | কখন পরের ধাপ |
|---|---|---|
| ১ (এখন) | সরাসরি PostgreSQL, নতুন থেকে পুরোনো | p95 > ৩০০ ms, বা database CPU টানা ৬০%+ |
| ২ | Redis-এ সাম্প্রতিক পোস্টের id আর পোস্ট cache; read replica | বন্ধু/follow চালু হলে |
| ৩ | Hybrid: সাধারণ কেউ পোস্ট করলে follower-দের Redis তালিকায় id বসে (fan-out on write); অনেক follower-ওয়ালা account-এর পোস্ট পড়ার সময় আনা হয় | তালিকা লিখতে worker পিছিয়ে পড়লে |
| ৪ | Kafka, `likes`/`comments` partition, like-এর সংখ্যা Redis-এ জমিয়ে লেখা | |

API আর cursor সব ধাপে একই থাকবে, তাই frontend বদলাতে হবে না।

## ৭. Frontend

- **Data:** RTK Query-র infinite query। Redux Toolkit-এই আছে, নতুন library লাগবে না।
- **Infinite scroll:** তালিকার শেষ আসার ৪০০px আগেই পরের পাতা চাওয়া হবে।
- **Skeleton:** প্রথমবার ৩টা, পরের পাতার সময় নিচে ১টা।
- **ব্যর্থ হলে:** "আবার চেষ্টা করুন" বাটন। আগের পোস্টগুলো থাকবে।
- **Like:** চাপলেই দেখাবে, server না মানলে ফিরে যাবে।
- **লম্বা তালিকা:** `content-visibility: auto`, যাতে পর্দার বাইরের পোস্ট browser না আঁকে।
- **ফিরে আসা:** অন্য পেজ থেকে ফিরলে আগের জায়গাতেই থাকবে।

## ৮. নিরাপত্তা ও ব্যর্থতা

- সব request-এ login লাগবে; মোছার সময় server যাচাই করবে লেখক কে।
- পোস্ট আর comment-এ আলাদা rate limit, দৈর্ঘ্যের সীমা, HTML হিসেবে কখনো দেখানো হবে না।
- মোছা মানে `deleted_at` বসানো, যাতে অভিযোগ যাচাই করা যায়।
- Redis বন্ধ হলে cache ছাড়া database থেকে চলবে (login বাদে, session Redis-এ)।

## ৯. প্রমাণ

"দ্রুত" মুখে বললে হবে না:
1. ২ লাখ নমুনা user, ২০ লাখ পোস্ট, ২ কোটি like বসানো।
2. প্রতিটা query `EXPLAIN ANALYZE` দিয়ে দেখা যে index ব্যবহার হচ্ছে।
3. k6 দিয়ে peak-এর ৩ গুণ চাপ (~২৫০ request/সেকেন্ড), p95 < ৩০০ ms আর error < ১%।

## ১০. প্রধান সিদ্ধান্ত

| সিদ্ধান্ত | সমাধান করে | খারাপ দিক | কখন বদলাবো |
|---|---|---|---|
| Cursor pagination | গভীরে গিয়েও একই গতি, দুইবার দেখানো নেই | নির্দিষ্ট পাতায় লাফ দেওয়া যায় না | পাতার নম্বর দরকার হলে (admin-এ) |
| আগে সরাসরি database | সহজ, ভুল কম | সব read database-এ | p95 > ৩০০ ms বা CPU ৬০%+ |
| সংখ্যা পোস্টের সারিতে | feed-এ গোনা লাগে না | ভাইরাল পোস্টে একই সারিতে অনেক লেখা | এক পোস্টে সেকেন্ডে ~১০০+ like |
| Kafka এখন নয় | খরচ ও জটিলতা কম | পরে যোগ করার কাজ | ৩+ রকমের background consumer |

**সবচেয়ে দুর্বল জায়গা:** `likes` টেবিল সবচেয়ে দ্রুত বড় হবে আর একটাই primary database। প্রথম পদক্ষেপ partition, তারপর read replica।
