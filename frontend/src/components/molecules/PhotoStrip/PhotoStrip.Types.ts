export type PhotoStripProps = {
  photos: string[]
  /** Describes each picture, given its place counted from 1. */
  label: (place: number) => string
  /** With these two, each picture can be taken out again. */
  removeLabel?: (place: number) => string
  onRemove?: (index: number) => void
}
