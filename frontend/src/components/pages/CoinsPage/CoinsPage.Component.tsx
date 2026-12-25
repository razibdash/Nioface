import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import Button from '@/components/atoms/Button'
import Card from '@/components/atoms/Card'
import PageLoader from '@/components/atoms/PageLoader'
import ProgressBar from '@/components/atoms/ProgressBar'
import BadgeTile from '@/components/molecules/BadgeTile'
import CoinEntryRow from '@/components/molecules/CoinEntryRow'
import EmptyState from '@/components/molecules/EmptyState'
import FilterTabs from '@/components/molecules/FilterTabs'
import LoadMore from '@/components/molecules/LoadMore'
import CoinWallet from '@/components/organisms/CoinWallet'
import ProfileLayout from '@/components/templates/ProfileLayout'
import { useGetCoinHistoryQuery, useGetCoinSummaryQuery } from '@/store/coinsApi'
import { formatDate, formatMonth } from '@/utils/challengeDates'
import { formatNumber } from '@/utils/formatNumber'
import { BADGES, levelOf } from '@/utils/levels'

const icons = { likes: 'heart', giftSent: 'gift', giftReceived: 'gift', challenge: 'ticket' } as const
const PAGE = 10

export default function CoinsPage() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const { data: summary } = useGetCoinSummaryQuery()
  const { data: history } = useGetCoinHistoryQuery()
  const [tab, setTab] = useState('all')
  const [shown, setShown] = useState(PAGE)
  const number = (value: number) => formatNumber(value, i18n.language)

  if (!summary || !history) return <PageLoader label={t('loading')} />

  const { level, remaining, percent } = levelOf(summary.earned)
  const entries = history.recent.filter((entry) => tab === 'all' || (tab === 'spent') === entry.amount < 0)
  const months = history.months.filter((month) => (tab === 'spent' ? month.spent > 0 : true))
  const signed = (amount: number) => `${amount < 0 ? '−' : '+'}${number(Math.abs(amount))}`

  return (
    <ProfileLayout
      aside={
        <>
          <CoinWallet
            balanceLabel={t('coins.balance')}
            balance={number(summary.balance)}
            levelLabel={t('profile.level', { level: number(level) })}
            nextLabel={
              remaining ? t('profile.toNextLevel', { coins: number(remaining), level: number(level + 1) }) : t('coins.topLevel')
            }
            percent={percent}
          >
            <Button variant="action" fullWidth disabled={summary.balance === 0} onClick={() => navigate('/coins/gift')}>
              {t('coins.gift')}
            </Button>
          </CoinWallet>

          <Card>
            <div className="flex justify-between gap-element">
              <h2 className="font-bold">{t('coins.today')}</h2>
              <span className="text-sm text-text-muted">
                {t('coins.ofLimit', { count: number(summary.likedToday), limit: number(summary.dailyLimit) })}
              </span>
            </div>
            <ProgressBar value={(summary.likedToday / summary.dailyLimit) * 100} label={t('coins.today')} />
            <p className="text-sm text-text-muted">{t('coins.how')}</p>
          </Card>

          <Card>
            <h2 className="font-bold">{t('coins.badges')}</h2>
            <ul className="grid grid-cols-3 gap-element">
              {BADGES.map((goal) => (
                <BadgeTile
                  key={goal}
                  name={t(`coins.badge.${goal}`)}
                  note={summary.earned >= goal ? t('coins.earned') : t('coins.atCoins', { coins: number(goal) })}
                  earned={summary.earned >= goal}
                />
              ))}
            </ul>
          </Card>
        </>
      }
    >
      <h1 className="text-2xl font-bold">{t('coins.history')}</h1>
      <FilterTabs
        label={t('coins.history')}
        value={tab}
        onChange={(value) => {
          setTab(value)
          setShown(PAGE)
        }}
        options={(['all', 'received', 'spent'] as const).map((value) => ({ value, label: t(`coins.tabs.${value}`) }))}
      />
      <h2 className="font-bold">{t('coins.recent')}</h2>
      {entries.length === 0 ? (
        <EmptyState icon="gift" title={t('coins.none')} />
      ) : (
        <Card>
          <ul>
            {entries.slice(0, shown).map((entry) => (
              <CoinEntryRow
                key={entry.id}
                icon={icons[entry.kind]}
                title={t(`coins.kind.${entry.kind}`, { who: entry.who, count: number(entry.amount) })}
                date={entry.createdAt}
                language={i18n.language}
                day={entry.kind === 'likes' ? formatDate(entry.createdAt, i18n.language) : undefined}
                amount={signed(entry.amount)}
                spent={entry.amount < 0}
              />
            ))}
          </ul>
        </Card>
      )}
      {shown < entries.length && <LoadMore key={shown} label={t('post.showMore')} onLoadMore={() => setShown(shown + PAGE)} />}

      {months.length > 0 && (
        <Card>
          <h2 className="font-bold">{t('coins.older')}</h2>
          <ul>
            {months.map((month) => (
              <li key={month.month} className="flex justify-between gap-element border-b border-muted py-element last:border-b-0">
                <span>{formatMonth(month.month, i18n.language)}</span>
                <span className="flex gap-card font-heading font-bold">
                  {tab !== 'spent' && <span className="text-success">{signed(month.received)}</span>}
                  {tab !== 'received' && month.spent > 0 && <span className="text-text-muted">{signed(-month.spent)}</span>}
                </span>
              </li>
            ))}
          </ul>
          <p className="text-sm text-text-muted">{t('coins.archiveNote')}</p>
        </Card>
      )}
    </ProfileLayout>
  )
}
