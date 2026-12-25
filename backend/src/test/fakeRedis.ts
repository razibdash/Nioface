// An in-memory stand-in for the parts of Redis that sessions use.
export function fakeRedis() {
  const store = new Map<string, any>()
  return {
    store,
    async get(key: string) { return store.get(key) ?? null },
    async set(key: string, value: string) { store.set(key, value) },
    async del(...keys: string[]) { return keys.filter((key) => store.delete(key)).length },
    async expire() {},
    async sadd(key: string, value: string) { store.set(key, (store.get(key) ?? new Set()).add(value)) },
    async srem(key: string, value: string) { store.get(key)?.delete(value) },
    async smembers(key: string) { return [...(store.get(key) ?? [])] },
  }
}
