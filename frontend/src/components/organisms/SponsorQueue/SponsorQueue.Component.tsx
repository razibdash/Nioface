import { useTranslation } from 'react-i18next'
import Button from '@/components/atoms/Button'
import EmptyState from '@/components/molecules/EmptyState'
import ReviewCard from '@/components/molecules/ReviewCard'
import { useDecideSponsorshipMutation } from '@/store/adminApi'
import { useGetSponsorshipsQuery } from '@/store/businessApi'

/** Challenges that businesses asked to sponsor. */
export default function SponsorQueue() {
  const { t } = useTranslation()
  const { data } = useGetSponsorshipsQuery()
  const [decide] = useDecideSponsorshipMutation()
  const waiting = data?.filter((item) => item.status === 'review')

  if (waiting && waiting.length === 0) return <EmptyState icon="ticket" title={t('admin.clear')} />

  return waiting?.map((item) => (
    <ReviewCard
      key={item.id}
      title={item.title}
      lines={[item.prize, t(`business.packages.${item.package}`)]}
      actions={
        <>
          <Button variant="action" onClick={() => decide({ id: item.id, title: item.title, approve: true })}>
            {t('admin.approve')}
          </Button>
          <Button variant="muted" onClick={() => decide({ id: item.id, title: item.title, approve: false })}>
            {t('admin.reject')}
          </Button>
        </>
      }
    />
  ))
}
