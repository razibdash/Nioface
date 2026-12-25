import type { CoinWalletProps } from './CoinWallet.Types'

/** The balance and level, drawn like the campus pass with a tear-off stub. */
export default function CoinWallet({ balanceLabel, balance, levelLabel, nextLabel, percent, children }: CoinWalletProps) {
  return (
    <section className="rounded-xl bg-pass text-on-pass">
      <div className="flex flex-col gap-tight p-card">
        <span className="text-sm">{balanceLabel}</span>
        <strong className="flex items-center gap-element font-heading text-4xl text-gold">
          <svg className="size-7" viewBox="0 0 14 14" aria-hidden="true">
            <circle cx="7" cy="7" r="5.5" fill="none" stroke="currentColor" strokeWidth="2" />
          </svg>
          {balance}
        </strong>
      </div>
      <div className="flex flex-col gap-element border-t-2 border-dashed border-on-pass/40 p-card">
        <strong className="font-heading text-xl">{levelLabel}</strong>
        <div
          role="progressbar"
          aria-label={nextLabel}
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-2.5 overflow-hidden rounded-full bg-pass-muted"
        >
          <div className="h-full rounded-full bg-gold" style={{ width: `${percent}%` }} />
        </div>
        <span className="text-sm">{nextLabel}</span>
        {children}
      </div>
    </section>
  )
}
