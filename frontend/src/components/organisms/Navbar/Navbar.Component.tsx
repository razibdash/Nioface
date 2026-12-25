import { useTranslation } from 'react-i18next'
import { Link, NavLink } from 'react-router'
import Badge from '@/components/atoms/Badge'
import Icon, { type IconName } from '@/components/atoms/Icon'
import Logo from '@/components/atoms/Logo'
import type { NavbarProps } from './Navbar.Types'

type NavItem = { to: string; key: 'home' | 'challenges' | 'post' | 'chat' | 'me' | 'friends' | 'notifications'; icon: IconName }

const menu: NavItem[] = [
  { to: '/', key: 'home', icon: 'home' },
  { to: '/challenges', key: 'challenges', icon: 'ticket' },
  { to: '/new', key: 'post', icon: 'plus' },
  { to: '/chat', key: 'chat', icon: 'chat' },
  { to: '/profile', key: 'me', icon: 'user' },
]

const shortcuts: NavItem[] = [
  { to: '/friends', key: 'friends', icon: 'friends' },
  { to: '/notifications', key: 'notifications', icon: 'bell' },
]

export default function Navbar({ actions, search, unseen = 0, unread = 0 }: NavbarProps) {
  const { t } = useTranslation()

  return (
    <>
      <header className="sticky top-0 z-10 bg-background">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-element px-card py-element">
          {/* The side rail already shows the mark on wider screens. */}
          <Link to="/" className="md:hidden">
            {/* On phones only the mark shows, so the icons fit in one row. */}
            <Logo withName compact />
          </Link>
          <span className="hidden font-heading text-2xl font-extrabold md:block">Nioface</span>

          <div className="hidden w-64 lg:block">{search}</div>

          <div className="flex items-center gap-element">
            {actions}
            {/* Narrower screens have no room for the box, so this opens the search page. */}
            <NavLink
              to="/search"
              aria-label={t('nav.search')}
              title={t('nav.search')}
              className="rounded-full p-element text-text-muted hover:bg-muted aria-[current=page]:text-primary lg:hidden"
            >
              <Icon name="search" />
            </NavLink>
            {shortcuts.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                aria-label={t(`nav.${item.key}`)}
                title={t(`nav.${item.key}`)}
                className="relative rounded-full p-element text-text-muted hover:bg-muted aria-[current=page]:text-primary"
              >
                <Icon name={item.icon} />
                {item.key === 'notifications' && (
                  <span className="absolute top-0 right-0">
                    <Badge count={unseen} />
                  </span>
                )}
              </NavLink>
            ))}
          </div>
        </div>
      </header>

      {/* A bottom bar on phones, a side rail on wider screens. */}
      <nav
        aria-label={t('nav.main')}
        className="fixed inset-x-0 bottom-0 z-20 flex h-nav items-center justify-around border-t border-muted bg-surface md:inset-y-0 md:right-auto md:h-auto md:w-rail md:flex-col md:justify-start md:gap-element md:border-t-0 md:border-r md:py-card"
      >
        <Link to="/" className="hidden md:block">
          <Logo />
        </Link>
        {menu.map((item) =>
          item.key === 'post' ? (
            <NavLink
              key={item.to}
              to={item.to}
              aria-label={t('nav.newPost')}
              className="flex size-13 items-center justify-center rounded-xl bg-action text-on-action md:h-16 md:w-18 md:flex-col md:bg-transparent md:text-text-muted md:hover:bg-muted md:aria-[current=page]:bg-muted md:aria-[current=page]:text-primary"
            >
              <Icon name={item.icon} />
              <span className="hidden text-xs font-semibold md:block">{t('nav.post')}</span>
            </NavLink>
          ) : (
            <NavLink
              key={item.to}
              to={item.to}
              className="relative flex min-h-12 min-w-14 flex-col items-center justify-center rounded-xl text-xs font-semibold text-text-muted hover:bg-muted aria-[current=page]:text-primary md:h-16 md:w-18 md:aria-[current=page]:bg-muted"
            >
              <Icon name={item.icon} />
              <span>{t(`nav.${item.key}`)}</span>
              {item.key === 'chat' && (
                <span className="absolute top-0 right-0">
                  <Badge count={unread} />
                </span>
              )}
            </NavLink>
          ),
        )}
      </nav>
    </>
  )
}
