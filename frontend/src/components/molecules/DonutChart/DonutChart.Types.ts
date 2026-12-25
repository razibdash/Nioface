export type DonutChartProps = {
  title: string
  /** `text` is the value as it should be read. */
  parts: { name: string; value: number; text: string }[]
}
