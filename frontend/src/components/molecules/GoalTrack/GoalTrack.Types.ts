export type GoalTrackProps = {
  label: string
  /** Null when it is not measured or not launched. */
  value: number | null
  target: number
  text: string
  note?: string
}
