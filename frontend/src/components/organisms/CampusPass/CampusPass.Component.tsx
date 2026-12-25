import { Link } from 'react-router'
import CoinPill from '@/components/atoms/CoinPill'
import type { CampusPassProps } from './CampusPass.Types'

/** The profile's identity card, shaped like a student ID with a tear-off stub. */
export default function CampusPass({ name, avatarUrl, details, verifiedLabel, bio, stats, progress, nameAs: Name = 'h1' }: CampusPassProps) {
  return (
    <section className="overflow-hidden rounded-xl bg-pass text-on-pass">
      <div className="flex gap-card p-card">
        {avatarUrl ? (
          <img src={avatarUrl} alt={name} fetchPriority="high" className="h-30 w-24 shrink-0 rounded-lg object-cover" />
        ) : (
          <span aria-hidden="true" className="flex h-30 w-24 shrink-0 items-center justify-center rounded-lg bg-pass-muted font-heading text-4xl font-bold">
            {name.charAt(0).toUpperCase()}
          </span>
        )}
        <div className="flex min-w-0 flex-col gap-tight">
          <Name className="font-heading text-3xl font-bold break-words">{name}</Name>
          {details.map((line) => (
            <span key={line} className="text-sm">
              {line}
            </span>
          ))}
          {verifiedLabel && <span className="text-sm font-bold text-gold">{verifiedLabel}</span>}
        </div>
      </div>

      {bio && <p className="px-card pb-card">{bio}</p>}

      {stats && (
        <dl className="flex justify-around gap-element border-t border-on-pass/20 p-element text-center">
          {stats.map((stat) => (
            <div key={stat.label} className="flex flex-col-reverse">
              <dt className="text-sm">{stat.label}</dt>
              <dd className="font-heading text-xl font-bold">{stat.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {progress && (
        <div className="flex flex-col gap-element border-t-2 border-dashed border-on-pass/40 p-card">
          <div className="flex items-center justify-between gap-element">
            <strong className="font-heading text-xl">{progress.levelLabel}</strong>
            {progress.href ? (
              <Link to={progress.href} className="rounded-full">
                <CoinPill amount={progress.coins} label={progress.coinsLabel} />
              </Link>
            ) : (
              <CoinPill amount={progress.coins} label={progress.coinsLabel} />
            )}
          </div>
          <div
            role="progressbar"
            aria-label={progress.nextLabel}
            aria-valuenow={progress.percent}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-2.5 overflow-hidden rounded-full bg-pass-muted"
          >
            <div className="h-full rounded-full bg-gold" style={{ width: `${progress.percent}%` }} />
          </div>
          <span className="text-sm">{progress.nextLabel}</span>
        </div>
      )}
    </section>
  )
}
