import { useTranslation } from 'react-i18next'
import Button from '@/components/atoms/Button'
import EmptyState from '@/components/molecules/EmptyState'
import ReviewCard from '@/components/molecules/ReviewCard'
import { useDecideVerificationMutation, useGetModerationQuery } from '@/store/adminApi'

/** Students asking for the campus verified badge. */
export default function VerifyQueue() {
  const { t } = useTranslation()
  const { data } = useGetModerationQuery()
  const [decide] = useDecideVerificationMutation()

  if (data && data.verifications.length === 0) return <EmptyState icon="user" title={t('admin.clear')} />

  return data?.verifications.map((request) => (
    <ReviewCard
      key={request.id}
      title={request.name}
      lines={[request.university, request.email]}
      actions={
        <>
          <Button variant="action" onClick={() => decide({ id: request.id, approve: true })}>
            {t('admin.approve')}
          </Button>
          <Button variant="muted" onClick={() => decide({ id: request.id, approve: false })}>
            {t('admin.reject')}
          </Button>
        </>
      }
    />
  ))
}
