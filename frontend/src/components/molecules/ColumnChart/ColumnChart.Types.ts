export type ColumnChartProps = {
  title: string
  /** Oldest first. `text` is the value as it should be read. */
  rows: { name: string; value: number; text: string }[]
  tableLabel: string
}
