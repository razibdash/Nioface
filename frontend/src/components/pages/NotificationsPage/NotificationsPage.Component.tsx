import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import Button from '@/components/atoms/Button'
import Card from '@/components/atoms/Card'
import PageLoader from '@/components/atoms/PageLoader'
import EmptyState from '@/components/molecules/EmptyState'
import NotificationItem from '@/components/molecules/NotificationItem'
import { useGetNotificationsQuery, useMarkNotificationsMutation } from '@/store/notificationsApi'
import type { NotificationGroup } from '@/types/notification'
import { formatNumber } from '@/utils/formatNumber'
import { isToday } from '@/utils/groupNotifications'

const icons = { like: 'heart', comment: 'comment', share: 'share', follow: 'user' } as const

export default function NotificationsPage() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const { data } = useGetNotificationsQuery()
  const [mark] = useMarkNotificationsMutation()
  const unseen = data?.unseen ?? 0

  // Looking at the list clears the number on the bell, also for what arrives while it is open.
  useEffect(() => {
    if (unseen > 0) mark({ seen: true })
  }, [unseen, mark])

  if (!data) return <PageLoader label={t('loading')} />

  function who({ names, others }: NotificationGroup) {
    const [first, second] = names
    if (others > 0) return t('notifications.many', { first, second, number: formatNumber(others, i18n.language) })
    return second ? t('notifications.two', { first, second }) : first
  }

  function open(group: NotificationGroup) {
    mark({ read: [group.id] })
    // A single post has no page of its own yet, so your profile is where your posts are.
    navigate(group.kind === 'follow' ? '/friends' : '/profile')
  }

  const sections = [
    { key: 'today' as const, groups: data.groups.filter((group) => isToday(group.createdAt)) },
    { key: 'earlier' as const, groups: data.groups.filter((group) => !isToday(group.createdAt)) },
  ]
  const unread = data.groups.filter((group) => group.unread).map((group) => group.id)

  return (
    <>
      <div className="flex items-center justify-between gap-element">
        <h1 className="text-2xl font-bold">{t('nav.notifications')}</h1>
        {unread.length > 0 && (
          <Button size="sm" variant="ghost" onClick={() => mark({ read: unread })}>
            {t('notifications.markAll')}
          </Button>
        )}
      </div>

      {data.groups.length === 0 && <EmptyState icon="bell" title={t('notifications.none')} />}

      {sections.map(
        (section) =>
          section.groups.length > 0 && (
            <Card key={section.key}>
              <h2 className="font-bold">{t(`notifications.${section.key}`)}</h2>
              <ul className="flex flex-col gap-tight">
                {section.groups.map((group) => (
                  <li key={group.id}>
                    <NotificationItem
                      name={who(group)}
                      message={t(`notifications.kind.${group.kind}`)}
                      detail={group.postText}
                      date={group.createdAt}
                      language={i18n.language}
                      icon={icons[group.kind]}
                      unread={group.unread}
                      unreadLabel={t('notifications.unread')}
                      onOpen={() => open(group)}
                    />
                  </li>
                ))}
              </ul>
            </Card>
          ),
      )}

      <p className="text-center text-sm text-text-muted">{t('notifications.weekOnly')}</p>
    </>
  )
}
