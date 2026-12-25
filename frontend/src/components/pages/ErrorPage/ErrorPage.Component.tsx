import { useTranslation } from 'react-i18next'
import EmptyState from '@/components/molecules/EmptyState'

/**
 * Shown in place of a screen that broke. A reload also covers the common case:
 * a new version was deployed and the old page files are gone.
 */
export default function ErrorPage() {
  const { t } = useTranslation()

  return (
    <div role="alert">
      <EmptyState
        level={1}
        icon="close"
        title={t('crash.title')}
        description={t('crash.hint')}
        actionLabel={t('crash.reload')}
        onAction={() => window.location.reload()}
      />
    </div>
  )
}
