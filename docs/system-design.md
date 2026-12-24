# Nioface System Design

তারিখ: ২৪ ডিসেম্বর ২০২৬। **অবস্থা:** backend-এর stack ঠিক হয়েছে: Express 5 + TypeScript, PostgreSQL + Prisma, Redis। বাকি অংশ প্রস্তাব।

## ১. লক্ষ্য

- **কাজ:** account, প্রোফাইল, ফ্রেন্ড, ফিড, পোস্ট, লাইক, কমেন্ট, শেয়ার, কয়েন, চ্যালেঞ্জ, Business পেজ, সার্চ, নোটিফিকেশন; পরে স্টোরি ও চ্যাট।
- **স্কেল:** ১০ লাখ monthly user (MAU) পর্যন্ত নকশা, আর ১ কোটিতে যাওয়ার পথ খোলা থাকবে।
- **গতি:** ৯৫% ফিড request ৩০০ ms-এর নিচে (p95)।
- **চালু থাকা:** ৯৯.৯% (মাসে প্রায় ৪৩ মিনিট বন্ধ পর্যন্ত)।
- **নিখুঁত হতে হবে:** account, কয়েন, payment। **কয়েক সেকেন্ড দেরি চলে:** লাইক সংখ্যা, ফিড, সার্চ।
- **আপাতত বাইরে:** লাইভ ভিডিও, একাধিক region, recommendation-এর machine learning।

## ২. Load-এর হিসাব

অনুমান: MAU-র ৪০% প্রতিদিন আসে; জনপ্রতি দিনে ৫০টা read, ১০টা লাইক, ২টা কমেন্ট, ১০টা মেসেজ, ০.৩টা পোস্ট; অর্ধেক পোস্টে ০.৫ MB ছবি; ১০০টা ছবি দেখা (প্রতিটা ১০০ KB); peak গড়ের ৩ গুণ।

| MAU | ১০ হাজার | ১ লাখ | ১০ লাখ | ১ কোটি |
|---|---|---|---|---|
| Read/সেকেন্ড (peak) | ৭ | ৭০ | ৭০০ | ৭,০০০ |
| Write/সেকেন্ড (peak) | ৩ | ৩০ | ৩১০ | ৩,১০০ |
| একসাথে chat connection | ৪০০ | ৪,০০০ | ৪০,০০০ | ৪,০০,০০০ |
| নতুন সারি/বছর | ৩.৩ কোটি | ৩৩ কোটি | ৩৩০ কোটি | ৩,৩০০ কোটি |
| নতুন ছবি/বছর | ০.১ TB | ১ TB | ১১ TB | ১১০ TB |
| ছবি পাঠানো/মাস | ১ TB | ১২ TB | ১২০ TB | ১.২ PB |

ভিডিও এতে ধরা নেই; ভিডিও যোগ করলে storage আর bandwidth অনেক গুণ বাড়বে।

## ৩. তিনটা পথ

| পথ | ভালো | খারাপ |
|---|---|---|
| ক. প্রথম দিন থেকে microservices, Kafka, Elasticsearch | বড় দলে ভাগ করা সহজ | শূন্য ব্যবহারকারীতে অনেক server-এর খরচ; বানানো ধীর; debug কঠিন |
| **খ. Modular monolith, ধাপে ধাপে ভাঙা (সুপারিশ)** | দ্রুত বানানো, সস্তা, পরে ভাগ করা যায় | module-এর সীমা মানার শৃঙ্খলা লাগে |
| গ. Firebase/Supabase ধরনের তৈরি backend | সবচেয়ে দ্রুত শুরু | বড় হলে খরচ ও নিয়ন্ত্রণ সমস্যা |

"খ"-তে Kafka, Elasticsearch, Cuckoo filter সবই থাকবে, তবে **যখন দরকার তখন**। কোডে তাদের জায়গা প্রথম দিন থেকে রাখা হবে।

## ৪. চূড়ান্ত আকারের ছবি

```
                 ব্যবহারকারী (web)
                        │
                 DNS + CDN + WAF ───── Object Storage (ছবি, ভিডিও)
                        │                        ▲
                  Load Balancer                  │ signed URL দিয়ে সরাসরি upload
           ┌────────────┴────────────┐           │
      API servers (অনেকগুলো)   WebSocket servers (chat)
      auth│social│feed│coins│challenge│business
           │          │            │
        Redis     PostgreSQL ── read replicas
     (cache,      (মূল সত্য)
      session)        │ outbox
                      ▼
                    Kafka
        ┌─────────┬───┴──────┬──────────┐
     feed      নোটিফিকেশন  search     analytics,
     worker     worker     indexer    স্পন্সর রিপোর্ট
                             │
                       Elasticsearch / OpenSearch
```

## ৫. কোন প্রযুক্তি কোন কাজে, কখন

| প্রযুক্তি | কাজ | কখন চালু |
|---|---|---|
| Node.js + TypeScript (Express 5) | API; frontend-এর সাথে একই ভাষা | শুরু |
| PostgreSQL | মূল ডাটা, transaction | শুরু |
| Object Storage + CDN | ছবি, ভিডিও, static file | শুরু |
| Redis | cache, session, rate limit, কাউন্টার | শুরু |
| Kafka | পোস্ট, লাইকের event থেকে ফিড, নোটিফিকেশন, সার্চ, রিপোর্ট | অনেক consumer বা background কাজ জমতে থাকলে |
| Elasticsearch / OpenSearch | মানুষ, পোস্ট, চ্যালেঞ্জ খোঁজা; autocomplete | Postgres full-text search ধীর বা দুর্বল হলে |
| Cuckoo filter (Redis) | নিচে দেখুন | ফিডে বারবার একই পোস্ট আটকাতে |
| Read replica, partitioning | read আর বড় টেবিল সামলানো | ধাপ ২ থেকে ৩ |
| Sharding বা ScyllaDB/Cassandra | মেসেজ আর ফিডের বিশাল ডাটা | এক primary আর না পারলে |

**Cuckoo filter:** কম memory-তে বলে "এটা সম্ভবত আগে দেখা" বা "নিশ্চিতভাবে দেখেনি"। Bloom filter-এর মতো, তবে item মোছা যায়। কাজে লাগবে: ফিডে দেখা পোস্ট বাদ দেওয়া, username নেওয়া হয়েছে কিনা আগে যাচাই। মাঝে মাঝে ভুল "হ্যাঁ" বলে, তাই টাকা বা অনুমতির সিদ্ধান্তে ব্যবহার করা যাবে না।

## ৬. গুরুত্বপূর্ণ অংশের নকশা

### ফিড
- সাধারণ ব্যবহারকারী পোস্ট করলে follower-দের ফিড তালিকায় (Redis) post ID বসানো হবে (fan-out on write)।
- অনেক follower-ওয়ালা account-এর পোস্ট পড়ার সময় আনা হবে (fan-out on read)।
- ১০ লাখ MAU-তে গড়ে ২০০ follower ধরলে peak-এ সেকেন্ডে প্রায় ৮০০ ফিড-লেখা।
- ধাপ ১-এ শুধু database থেকে পড়া, সঠিক index দিয়ে।

### ছবি
Browser server থেকে signed URL নিয়ে সরাসরি object storage-এ upload করবে। Worker ছোট, মাঝারি, বড় size আর WebP/AVIF বানাবে, metadata (location) মুছবে, ক্ষতিকর ফাইল যাচাই করবে। দেখানো হবে CDN থেকে, `srcset` আর lazy loading দিয়ে।

### লাইক আর কয়েন
- `likes` টেবিলে (user, post) unique, তাই দুইবার লাইক হয় না।
- কয়েন আলাদা ledger টেবিলে, একই transaction-এ।
- দেখানো সংখ্যা Redis-এ জমিয়ে কিছুক্ষণ পরপর database-এ লেখা হবে, যাতে জনপ্রিয় পোস্টের একটা সারিতে চাপ না পড়ে।

### সার্চ
Database-ই সত্য; search index হলো copy, কয়েক সেকেন্ড পিছিয়ে থাকতে পারে, নষ্ট হলে নতুন করে বানানো যাবে।

### চ্যাট (পরে)
WebSocket server আলাদা; server-দের মধ্যে Redis pub/sub; মেসেজ আগে database-এ, তারপর পাঠানো; মাস ধরে partition।

## ৭. ডাটা আর API-র নিয়ম

মূল টেবিল: `users`, `profiles`, `campus_verifications`, `friendships`, `posts`, `media`, `likes`, `comments`, `shares`, `coin_ledger`, `challenges`, `entries`, `businesses`, `notifications`, `messages`, `outbox`, `audit_log`।

- ID: **UUIDv7** (সময় অনুযায়ী সাজানো, অনেক server-এ বানানো যায়)।
- তালিকা: **cursor pagination**, page number নয়।
- টাকা ও কয়েনের request-এ **idempotency key**।
- Path-এ version (`/api/v1/...`)।
- **Outbox:** ডাটা আর event একই transaction-এ লেখা হবে, পরে Kafka-তে যাবে; তাই event হারায় না।
- Module অন্য module-এর টেবিল সরাসরি পড়বে না, service interface দিয়ে চাইবে।

## ৮. নিরাপত্তা, ব্যর্থতা, পর্যবেক্ষণ

- Password argon2; ছোট মেয়াদের token httpOnly cookie-তে; প্রতিটা request-এ অনুমতি যাচাই; input validation; rate limit।
- Redis বন্ধ হলে database থেকে ধীরে চলবে; Kafka বন্ধ হলে outbox-এ জমবে; search বন্ধ হলে বাকি সাইট চলবে।
- সব বাইরের call-এ timeout; retry-তে backoff; payment-এ অন্ধ retry নয়।
- প্রতিদিন backup আর point-in-time recovery; **restore করে পরীক্ষা** করতে হবে।
- Structured log, request ID, latency/error/traffic metric, alert।
- ধাপ পাল্টানোর আগে load test (k6)।

## ৯. ধাপে ধাপে বড় করা

| ধাপ | MAU | কী থাকবে | পরের ধাপে যাওয়ার সংকেত |
|---|---|---|---|
| ১ | ~১০ হাজার | ১টা API, PostgreSQL, Redis, CDN | p95 > ৩০০ ms, বা server একটাই থাকা ঝুঁকি |
| ২ | ~১ লাখ | একাধিক API server, load balancer, read replica, background worker | background কাজ পিছিয়ে পড়ছে; সার্চ ধীর |
| ৩ | ~১০ লাখ | Kafka, OpenSearch, ফিড cache, Cuckoo filter, বড় টেবিল partition | primary database-এর CPU টানা ৬০%+ |
| ৪ | ~১ কোটি | service আলাদা করা, sharding, আলাদা message store | |

## ১০. প্রধান সিদ্ধান্ত

| সিদ্ধান্ত | সমাধান করে | খারাপ দিক | কখন বদলাবো |
|---|---|---|---|
| Modular monolith | দ্রুত বানানো, সহজ deploy | একটা bug পুরোটা ফেলতে পারে | দুটো দল আলাদা deploy চাইলে, বা chat আলাদা scale লাগলে |
| PostgreSQL | সম্পর্কযুক্ত ডাটা, transaction | লেখা এক জায়গায় | write টানা ৫,০০০/সেকেন্ডের কাছে বা ডাটা কয়েক TB ছাড়ালে |
| Hybrid ফিড | দ্রুত পড়া, তারকা account সামলানো | কোড জটিল | follower-এর সীমা load test দেখে |
| Kafka পরে, outbox আগে | শুরুতে খরচ কম | পরে যোগ করার কাজ | ৩+ consumer বা queue-তে মিনিটের বেশি দেরি |
| CDN + object storage | bandwidth আর storage | cache মোছা কঠিন | শুরু থেকেই |

**সবচেয়ে দুর্বল জায়গা:** একটাই primary database। প্রথমে ভাঙবে বড় টেবিলে (`likes`, `messages`, ফিড)। তখন partition, তারপর মেসেজ আর ফিড আলাদা store-এ।

## ১১. Development-এর ক্রম

1. ~~`backend/` scaffold, Docker-এ PostgreSQL ও Redis, health check, test~~ (হয়ে গেছে), তারপর CI
2. Signup, login, প্রোফাইল
3. পোস্ট, ছবি upload, ফিড
4. লাইক, কমেন্ট, কয়েন
5. ফ্রেন্ড, ক্যাম্পাস যাচাই
6. চ্যালেঞ্জ, Business পেজ, report ও admin

প্রতিটা ধাপে frontend-এর mock data বদলে আসল API বসবে।
