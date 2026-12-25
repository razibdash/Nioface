import { useTranslation } from 'react-i18next'
import TimeAgo from '@/components/atoms/TimeAgo'
import LoadMore from '@/components/molecules/LoadMore'
import { useGetAuditInfiniteQuery } from '@/store/consoleApi'

export default function ConsoleActivity() {
  const { t, i18n } = useTranslation()
  const { data, isError, hasNextPage, fetchNextPage } = useGetAuditInfiniteQuery()
  const entries = data?.pages.flatMap((page) => page.items) ?? []

  return (
    <div className="flex flex-col gap-element">
      {isError && <p role="alert">{t('console.actionFailed')}</p>}
      {data && entries.length === 0 && <p>{t('console.noActivity')}</p>}
      <ul className="flex flex-col gap-element">
        {entries.map((entry) => (
          <li key={entry.id} className="flex items-baseline justify-between gap-element rounded-xl border border-muted bg-surface p-card">
            <span className="min-w-0 wrap-break-word">
              <b>{entry.actor}</b> {t(`console.did.${entry.action}`, { note: entry.note })}
            </span>
            <TimeAgo date={entry.createdAt} language={i18n.language} />
          </li>
        ))}
      </ul>
      {hasNextPage && <LoadMore key={entries.length} label={t('console.more')} onLoadMore={fetchNextPage} />}
    </div>
  )
}
