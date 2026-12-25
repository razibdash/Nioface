# Search

Status: people and posts are searched on the server. Challenges are demo data and are matched in the browser.

`GET /api/v1/search?q=&type=all|people|posts&offset=` (signed in, at least 2 letters, 90 requests a minute).

## How a match is found

| Way | Finds |
|---|---|
| Word prefixes (full-text) | বই also finds বইয়ের |
| Letters in common (`pg_trgm`) | half-typed and misspelt words |
| Folding (`nio_fold`) | করীমা and করিমা: long and short vowels, the s sounds, ণ and ন, য and জ are one |
| Sound (`nio_skeleton`) | karima and করিমা: the consonants of each word in Latin letters |

The sound match keeps only consonants, so short words can match things they should not. It counts for less when ordering.

Not handled: spellings that drop a whole sound (বিষ্টি for বৃষ্টি), and searching by meaning.

## Storage

`search.posts` and `search.users` hold the folded text, worked out once when a row is written. Database triggers keep them up to date. They are in their own schema because Prisma manages only `public`.

A post is looked for among the newest 5,000 first; only rare words search the whole index. Measured on a laptop with 200,000 posts of random words: 25 to 75 ms for a common word, 90 to 225 ms for a rare one, before caching. Real text and many users at once have not been tested.

## Cache

| What | Where | For |
|---|---|---|
| People found, and the ids of matching posts | Redis | 60 seconds; 30 when nothing was found |
| Results already seen | the browser | 60 seconds |

Likes, what you liked and deleted posts are read fresh on every request. When many ask the same new thing at once, one query runs and the rest wait for it. Without Redis, search still works.
