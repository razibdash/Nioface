import { Prisma } from '../../generated/prisma/client.js'
import { prisma } from '../../lib/prisma.js'

// Ranking looks only at the newest matches, so a very common word costs no more than a rare one.
const CANDIDATES = 300
// A common word is found often enough among these, without reading the whole index.
const RECENT = 5_000
// How alike a misspelt word must be to count, from 0 to 1.
const SIMILARITY = 0.45

type Terms = { fold: string; skeleton: string }

/** The query written the way the index is. */
export async function prepare(query: string): Promise<Terms> {
  const [terms] = await prisma.$queryRaw<Terms[]>`SELECT nio_fold(${query}) AS fold, nio_skeleton(${query}) AS skeleton`
  return terms
}

// Every word of the query must start a word of the text. One letter alone would match almost everything.
function soundsLike(skeleton: string) {
  const words = skeleton.split(' ').filter((word) => word.length > 1)
  if (words.length === 0) return Prisma.sql`false`
  return Prisma.sql`(${Prisma.join(
    words.map((word) => Prisma.sql`sound LIKE ${`% ${word}%`}`),
    ' AND ',
  )})`
}

type Query = <T>(sql: Prisma.Sql) => Promise<T[]>

// The similarity setting lasts for one transaction only.
const withSimilarity = <T>(work: (query: Query) => Promise<T>) =>
  prisma.$transaction(async (tx) => {
    await tx.$executeRawUnsafe(`SET LOCAL pg_trgm.word_similarity_threshold = ${SIMILARITY}`)
    return work((sql) => tx.$queryRaw(sql))
  })

export type PersonRow = { id: string; name: string; accountType: string; verified: boolean }

export function findPeople({ fold, skeleton }: Terms, limit: number) {
  const sounds = soundsLike(skeleton)

  return withSimilarity((query) =>
    query<PersonRow>(Prisma.sql`
      SELECT u.id, u.name, u.account_type AS "accountType", u.campus_verified_at IS NOT NULL AS verified
      FROM search.users s
      JOIN users u ON u.id = s.user_id
      WHERE s.fold LIKE ${`%${fold}%`} OR ${fold} <% s.fold OR ${sounds}
      ORDER BY
        (s.fold LIKE ${`% ${fold}%`})::int
          + word_similarity(${fold}, s.fold)
          + (${sounds})::int * 0.5
          + (u.campus_verified_at IS NOT NULL)::int * 0.1 DESC,
        u.name, u.id
      LIMIT ${limit}`),
  )
}

/**
 * Looks among the newest posts first. Only when that finds too few, which means the words are rare,
 * is the whole index searched, where its rarity is what makes that quick.
 */
export async function findPostIds({ fold, skeleton }: Terms, limit: number) {
  // Punctuation is already gone from the folded query, so it cannot change the meaning of this.
  const prefixes = Prisma.sql`to_tsquery('simple', ${fold.split(' ').map((word) => `${word}:*`).join(' & ')})`
  const sounds = soundsLike(skeleton)
  const matches = Prisma.sql`(words @@ ${prefixes} OR fold LIKE ${`%${fold}%`} OR ${fold} <% fold OR ${sounds})`

  const ranked = (candidates: Prisma.Sql) => Prisma.sql`
    WITH found AS MATERIALIZED (${candidates})
    SELECT post_id AS id, count(*) OVER () AS found FROM found
    ORDER BY
      (fold LIKE ${`%${fold}%`})::int
        + (words @@ ${prefixes})::int * 0.8
        + word_similarity(${fold}, fold)
        + (${sounds})::int * 0.5 DESC,
      post_id DESC
    LIMIT ${limit}`

  return withSimilarity(async (query) => {
    const [oldest] = await query<{ id: string }>(
      Prisma.sql`SELECT post_id AS id FROM search.posts ORDER BY post_id DESC OFFSET ${RECENT} LIMIT 1`,
    )
    let rows = await query<{ id: string; found: bigint }>(
      ranked(Prisma.sql`
        SELECT * FROM search.posts
        WHERE ${oldest ? Prisma.sql`post_id > ${oldest.id}::uuid AND` : Prisma.empty} ${matches}
        ORDER BY post_id DESC
        LIMIT ${CANDIDATES}`),
    )
    if (oldest && Number(rows[0]?.found ?? 0) < limit) {
      // Materialized first, so the database uses the word indexes and not a walk through every post.
      rows = await query(
        ranked(Prisma.sql`
          WITH every AS MATERIALIZED (SELECT * FROM search.posts WHERE ${matches})
          SELECT * FROM every ORDER BY post_id DESC LIMIT ${CANDIDATES}`),
      )
    }
    return rows.map((row) => row.id)
  })
}
