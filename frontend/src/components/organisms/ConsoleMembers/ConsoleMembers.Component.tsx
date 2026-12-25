import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Button from '@/components/atoms/Button'
import Input from '@/components/atoms/Input'
import Select from '@/components/atoms/Select'
import LoadMore from '@/components/molecules/LoadMore'
import { useDebounced } from '@/hooks/useDebounced'
import { useBanMemberMutation, useChangeRoleMutation, useGetConsoleMembersInfiniteQuery } from '@/store/consoleApi'
import type { Role } from '@/types/console'

const ROLES: Role[] = ['USER', 'MODERATOR', 'ADMIN', 'SUPER_ADMIN']

export default function ConsoleMembers() {
  const { t } = useTranslation()
  const [search, setSearch] = useState('')
  const q = useDebounced(search.trim())
  const { data, isError, hasNextPage, fetchNextPage } = useGetConsoleMembersInfiniteQuery(q)
  const [ban, banned] = useBanMemberMutation()
  const [changeRole, changed] = useChangeRoleMutation()
  const members = data?.pages.flatMap((page) => page.items) ?? []

  return (
    <div className="flex flex-col gap-card">
      <div className="rounded-lg border border-muted bg-surface px-card py-element focus-within:ring-2 focus-within:ring-primary">
        <Input type="search" aria-label={t('console.search')} placeholder={t('console.search')} value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      {(isError || banned.isError || changed.isError) && <p role="alert">{t('console.actionFailed')}</p>}
      {data && members.length === 0 && <p>{t('console.nobody')}</p>}
      <ul className="flex flex-col gap-element">
        {members.map((member) => (
          <li key={member.id} className="flex flex-wrap items-center gap-element rounded-xl border border-muted bg-surface p-card">
            <div className="min-w-48 flex-1">
              <p className="font-bold wrap-break-word">
                {member.name}
                {member.banned && <span className="text-danger"> ({t('console.isBanned')})</span>}
              </p>
              <p className="text-sm wrap-break-word text-text-muted">{member.email}</p>
            </div>
            {/* Nobody changes another super admin, or themselves, from here. */}
            {member.role === 'SUPER_ADMIN' ? (
              <span className="text-primary">{t('console.roles.SUPER_ADMIN')}</span>
            ) : (
              <>
                <Select
                  aria-label={t('console.roleOf', { name: member.name })}
                  value={member.role}
                  options={ROLES.map((role) => ({ value: role, label: t(`console.roles.${role}`) }))}
                  onChange={(event) => {
                    const role = event.target.value as Role
                    if (confirm(t('console.confirmRole', { name: member.name, role: t(`console.roles.${role}`) }))) changeRole({ id: member.id, role })
                  }}
                />
                <Button
                  size="sm"
                  variant={member.banned ? 'muted' : 'danger'}
                  onClick={() => (member.banned || confirm(t('console.confirmBan', { name: member.name }))) && ban({ id: member.id, banned: !member.banned })}
                >
                  {t(member.banned ? 'console.unban' : 'console.ban')}
                </Button>
              </>
            )}
          </li>
        ))}
      </ul>
      {hasNextPage && <LoadMore key={members.length} label={t('console.more')} onLoadMore={fetchNextPage} />}
    </div>
  )
}
