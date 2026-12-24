import type { RadioProps } from './Radio.Types'

export default function Radio(props: RadioProps) {
  return <input {...props} type="radio" className="size-4 cursor-pointer accent-primary" />
}
