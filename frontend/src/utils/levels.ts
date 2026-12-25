// Total coins needed to reach level 1, 2, 3 and so on.
const STEPS = [0, 500, 1200, 2000, 3000, 4500, 6500, 9000, 12000]

/** Coins that earn a badge. */
export const BADGES = [100, 1000, 10000] as const

export function levelOf(earned: number) {
  const level = STEPS.filter((step) => earned >= step).length
  const from = STEPS[level - 1]
  const next = STEPS[level]
  return {
    level,
    /** Coins still needed; zero at the top level. */
    remaining: next === undefined ? 0 : next - earned,
    percent: next === undefined ? 100 : Math.floor(((earned - from) / (next - from)) * 100),
  }
}
