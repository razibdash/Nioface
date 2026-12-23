import { Link, NavLink } from 'react-router'
import Avatar from '@/components/atoms/Avatar'
import Icon, { type IconName } from '@/components/atoms/Icon'
import SearchBar from '@/components/molecules/SearchBar'
import type { NavbarProps } from './Navbar.Types'

const links: { to: string; label: string; icon: IconName }[] = [
  { to: '/', label: 'Home', icon: 'home' },
  { to: '/friends', label: 'Friends', icon: 'friends' },
  { to: '/chat', label: 'Chat', icon: 'chat' },
  { to: '/notifications', label: 'Notifications', icon: 'bell' },
]

export default function Navbar({ user, actions }: NavbarProps) {
  return (
    <header className="sticky top-0 z-10 border-b border-muted bg-surface">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-card px-card py-element">
        <Link to="/" className="text-2xl font-bold text-primary">
          Nioface
        </Link>

        <div className="hidden w-64 lg:block">
          <SearchBar />
        </div>

        <nav
          aria-label="Main"
          className="fixed inset-x-0 bottom-0 flex h-nav items-center justify-around border-t border-muted bg-surface md:static md:h-auto md:justify-center md:gap-element md:border-t-0"
        >
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              aria-label={link.label}
              title={link.label}
              className="rounded-lg px-card py-element text-text-muted hover:bg-muted aria-[current=page]:text-primary"
            >
              <Icon name={link.icon} />
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-element">
          {actions}
          <Link to="/profile" aria-label="Your profile" className="rounded-full">
            <Avatar name={user.name} src={user.avatarUrl} size={36} priority />
          </Link>
        </div>
      </div>
    </header>
  )
}
