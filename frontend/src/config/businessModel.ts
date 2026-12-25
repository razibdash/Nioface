// The projections of docs/business-model.md for month 12. All of them are estimates, not measurements.
export const SCENARIOS = {
  careful: { campuses: 2, users: 2000, challenges: 2, pages: 10, premium: 0.5, income: { challenges: 16000, pages: 4990, premium: 1490 }, cost: 46293, salary: 0 },
  middle: { campuses: 5, users: 8000, challenges: 8, pages: 40, premium: 1, income: { challenges: 96000, pages: 19960, premium: 11920 }, cost: 117552, salary: 90000 },
  hopeful: { campuses: 12, users: 25000, challenges: 20, pages: 150, premium: 1.5, income: { challenges: 300000, pages: 74850, premium: 55875 }, cost: 302407, salary: 250000 },
} as const

export type Scenario = keyof typeof SCENARIOS

export const PRICES = [
  ['starter', 5000],
  ['campus', 15000],
  ['multi', 40000],
  ['pages', 499],
  ['premium', 149],
] as const

/** The build steps of docs/backend-plan.md. */
export const STAGES = [
  ['base', 'done'],
  ['foundation', 'now'],
  ['profiles', 'later'],
  ['photos', 'later'],
  ['live', 'later'],
  ['stories', 'later'],
  ['coins', 'later'],
  ['business', 'later'],
  ['premium', 'later'],
  ['launch', 'later'],
] as const
