-- Search by meaning of the letters rather than their exact spelling.
-- The searchable form of every post and name is worked out once, when it is written, and kept in a
-- separate `search` schema that triggers maintain. Prisma manages only `public`, so it leaves this alone.
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- One spelling for letters that people mix up: long and short vowels, the three s sounds, and so on.
CREATE FUNCTION nio_fold(input text) RETURNS text
LANGUAGE sql IMMUTABLE STRICT PARALLEL SAFE AS $$
  SELECT trim(regexp_replace(
    replace(
      translate(
        -- য়, ড় and ঢ় are a letter plus a dot. Set য় aside before য becomes জ.
        replace(replace(replace(lower(normalize(input, NFC)),
          E'\u09af\u09bc', E'\ue000'), E'\u09a1\u09bc', E'\u09b0'), E'\u09a2\u09bc', E'\u09b0'),
        E'\u09c0\u09c2\u0988\u098a\u09b6\u09b7\u09a3\u09af\u09ce\u0981',
        E'\u09bf\u09c1\u0987\u0989\u09b8\u09b8\u09a8\u099c\u09a4'),
      E'\ue000', E'\u09af\u09bc'),
    '[\s!-/:-@\[-`{-~\u0964\u0965\u2018\u2019\u201c\u201d]+', ' ', 'g'))
$$;

-- The consonants of each word in Latin letters, so that "karima" and করিমা both become "krm".
CREATE FUNCTION nio_skeleton(input text) RETURNS text
LANGUAGE sql IMMUTABLE STRICT PARALLEL SAFE AS $$
  WITH latin AS (
    -- Latin spellings of one sound: ch and chh, sh, ph, and the h of kh, bh and the rest.
    SELECT translate(
      regexp_replace(
        replace(replace(replace(replace(lower(normalize(input, NFC)), 'chh', 'c'), 'ch', 'c'), 'sh', 's'), 'ph', 'f'),
        '([bcdfgjklmnpqrstvz])h', '\1', 'g'),
      'vzq', 'bjk') AS t
  ), joined AS (
    -- Bangla letters written as two or more characters.
    SELECT replace(replace(replace(replace(replace(replace(replace(t,
      E'\u0995\u09cd\u09b7', 'k'), E'\u09cd\u09af', ''), E'\u09af\u09bc', ''), E'\u09a1\u09bc', 'r'),
      E'\u09a2\u09bc', 'r'), E'\u0999', 'ng'), E'\u0982', 'ng') AS t
    FROM latin
  ), letters AS (
    SELECT translate(replace(replace(t, E'\u098b', 'ri'), E'\u09c3', 'r'),
      -- consonants, then independent vowels, then signs that are dropped
      E'\u0995\u0996\u0997\u0998\u099a\u099b\u099c\u099d\u09af\u099e\u099f\u09a0\u09a4\u09a5\u09ce\u09a1\u09a2\u09a6\u09a7\u09a3\u09a8\u09aa\u09ab\u09ac\u09ad\u09ae\u09b0\u09b2\u09b6\u09b7\u09b8\u09b9'
      || E'\u0985\u0986\u0987\u0988\u0989\u098a\u098f\u0990\u0993\u0994'
      || E'\u09be\u09bf\u09c0\u09c1\u09c2\u09c7\u09c8\u09cb\u09cc\u09cd\u0981\u0983\u09bc\u09d7',
      'kkggccjjjnttttt' || 'ddddnnpfbbmrlsssh' || 'aaaaaaaaaa') AS t
    FROM joined
  ), vowels AS (
    -- A vowel counts only at the start of a word.
    SELECT regexp_replace(regexp_replace(t, '\m[aeiou]+', 'A', 'g'), '[aeiouyw]', '', 'g') AS t FROM letters
  )
  SELECT trim(regexp_replace(regexp_replace(lower(t), '[^a-z0-9]+', ' ', 'g'), '(.)\1+', '\1', 'g')) FROM vowels
$$;

CREATE SCHEMA search;

CREATE TABLE search.posts (
  post_id uuid PRIMARY KEY,
  fold text NOT NULL,
  sound text NOT NULL,
  words tsvector NOT NULL
);

CREATE TABLE search.users (
  user_id uuid PRIMARY KEY,
  fold text NOT NULL,
  sound text NOT NULL
);

-- A deleted post leaves the index, so searching never has to filter it out.
CREATE FUNCTION search.index_post() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    DELETE FROM search.posts WHERE post_id = OLD.id;
  ELSIF NEW.deleted_at IS NOT NULL THEN
    DELETE FROM search.posts WHERE post_id = NEW.id;
  ELSE
    INSERT INTO search.posts VALUES (NEW.id, nio_fold(NEW.body), ' ' || nio_skeleton(NEW.body), to_tsvector('simple', nio_fold(NEW.body)))
    ON CONFLICT (post_id) DO UPDATE SET fold = excluded.fold, sound = excluded.sound, words = excluded.words;
  END IF;
  RETURN NULL;
END $$;

CREATE FUNCTION search.index_user() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    DELETE FROM search.users WHERE user_id = OLD.id;
  ELSE
    INSERT INTO search.users VALUES (NEW.id, ' ' || nio_fold(NEW.name), ' ' || nio_skeleton(NEW.name))
    ON CONFLICT (user_id) DO UPDATE SET fold = excluded.fold, sound = excluded.sound;
  END IF;
  RETURN NULL;
END $$;

-- Only changes to the text matter: likes and comment counts must not rebuild the index.
CREATE TRIGGER posts_search AFTER INSERT OR DELETE OR UPDATE OF body, deleted_at ON posts
  FOR EACH ROW EXECUTE FUNCTION search.index_post();
CREATE TRIGGER users_search AFTER INSERT OR DELETE OR UPDATE OF name ON users
  FOR EACH ROW EXECUTE FUNCTION search.index_user();

INSERT INTO search.posts
  SELECT id, nio_fold(body), ' ' || nio_skeleton(body), to_tsvector('simple', nio_fold(body)) FROM posts WHERE deleted_at IS NULL;
INSERT INTO search.users SELECT id, ' ' || nio_fold(name), ' ' || nio_skeleton(name) FROM users;

CREATE INDEX posts_words_idx ON search.posts USING gin (words);
CREATE INDEX posts_fold_idx ON search.posts USING gin (fold gin_trgm_ops);
CREATE INDEX posts_sound_idx ON search.posts USING gin (sound gin_trgm_ops);
CREATE INDEX users_fold_idx ON search.users USING gin (fold gin_trgm_ops);
CREATE INDEX users_sound_idx ON search.users USING gin (sound gin_trgm_ops);
