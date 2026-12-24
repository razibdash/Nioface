import { useTranslation } from 'react-i18next'

export type ComingSoonTitle = 'challenges' | 'newPost' | 'chat' | 'friends' | 'notifications'

export default function ComingSoonPage({ title }: { title: ComingSoonTitle }) {
  const { t } = useTranslation()

  return (
    <section className="rounded-xl border border-muted bg-surface p-section">
      <h1 className="text-xl font-bold">{t(`nav.${title}`)}</h1>
      <p className="text-text-muted">{t('comingSoon')}</p>
    </section>
  )
}
