import { useState } from 'react'
import Button from '@/components/atoms/Button'
import type { CouponProps } from './Coupon.Types'

/** A won prize, drawn as the torn-off end of the challenge ticket. */
export default function Coupon(props: CouponProps) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    // Without a clipboard the code is still on screen to read out.
    await navigator.clipboard?.writeText(props.code).then(
      () => setCopied(true),
      () => {},
    )
  }

  return (
    <div className="flex flex-col rounded-xl border-2 border-dashed border-stub-line bg-stub">
      <div className="flex flex-col gap-tight p-card">
        <span className="text-sm">{props.heading}</span>
        <strong className="font-heading text-2xl">{props.reward}</strong>
        <span className="text-sm">{props.place}</span>
      </div>
      <div className="flex items-center justify-between gap-element border-t-2 border-dashed border-stub-line p-card">
        <div>
          <span className="block text-sm">{props.codeLabel}</span>
          <strong className="text-2xl tracking-widest">{props.code}</strong>
        </div>
        <Button variant="action" onClick={copy}>
          {copied ? props.copiedLabel : props.copyLabel}
        </Button>
      </div>
      <p className="px-card pb-card text-sm">{props.note}</p>
    </div>
  )
}
