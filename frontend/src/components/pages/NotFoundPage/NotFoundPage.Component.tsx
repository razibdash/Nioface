import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import EmptyState from '@/components/molecules/EmptyState'

export default function NotFoundPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()

  return (
    <EmptyState
      level={1}
      icon="search"
      title={t('notFound.title')}
      description={t('notFound.hint')}
      actionLabel={t('notFound.home')}
      onAction={() => navigate('/')}
    />
  )
}
