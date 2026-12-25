import { useTranslation } from 'react-i18next'
import BackHeader from '@/components/molecules/BackHeader'
import EmptyState from '@/components/molecules/EmptyState'
import SavedPost from '@/components/organisms/SavedPost'
import { useGetPostExtrasQuery } from '@/store/postExtrasApi'

export default function SavedPage() {
  const { t } = useTranslation()
  const { data } = useGetPostExtrasQuery()
  const saved = data?.saved ?? []

  return (
    <>
      <BackHeader to="/profile" title={t('post.saved')} backLabel={t('challenge.back')} />
      {saved.map((id) => (
        <SavedPost key={id} id={id} />
      ))}
      {data && saved.length === 0 && <EmptyState icon="bookmark" title={t('post.noSaved')} description={t('post.noSavedHint')} />}
      <p className="text-center text-sm text-text-muted">{t('post.savedDemo')}</p>
    </>
  )
}
