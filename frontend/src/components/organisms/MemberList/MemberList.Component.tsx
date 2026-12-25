import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Button from '@/components/atoms/Button'
import ReviewCard from '@/components/molecules/ReviewCard'
import SearchBar from '@/components/molecules/SearchBar'
import { useGetModerationQuery, useSetBannedMutation } from '@/store/adminApi'
import { formatNumber } from '@/utils/formatNumber'

/** Finding a person, and stopping or restoring their account. */
export default function MemberList() {
  const { t, i18n } = useTranslation()
  const { data } = useGetModerationQuery()
  const [setBanned] = useSetBannedMutation()
  const [query, setQuery] = useState('')
  const words = query.trim().toLowerCase()
  const found = data?.members.filter((member) => `${member.name} ${member.email}`.toLowerCase().includes(words))

  return (
    <>
      <SearchBar value={query} onChange={setQuery} placeholder={t('admin.findMember')} />
      {found?.map((member) => (
        <ReviewCard
          key={member.id}
          title={member.name}
          tag={member.banned ? t('admin.banned') : undefined}
          lines={[member.email, t('admin.reportCount', { number: formatNumber(member.reports, i18n.language) })]}
          actions={
            member.banned ? (
              <Button variant="muted" onClick={() => setBanned({ id: member.id, banned: false })}>
                {t('admin.unban')}
              </Button>
            ) : (
              <Button
                variant="muted"
                onClick={() => window.confirm(t('admin.confirmBan', { name: member.name })) && setBanned({ id: member.id, banned: true })}
              >
                <span className="text-danger">{t('admin.ban')}</span>
              </Button>
            )
          }
        />
      ))}
    </>
  )
}
