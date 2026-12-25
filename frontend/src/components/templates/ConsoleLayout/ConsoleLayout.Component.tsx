import { Link } from 'react-router'
import Button from '@/components/atoms/Button'
import Logo from '@/components/atoms/Logo'
import type { ConsoleLayoutProps } from './ConsoleLayout.Types'

export default function ConsoleLayout({ navLabel, items, current, title, account, logoutLabel, onLogout, toolbar, children }: ConsoleLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <aside className="flex flex-col gap-card border-b border-muted bg-surface p-card lg:sticky lg:top-0 lg:h-screen lg:w-60 lg:border-r lg:border-b-0">
        <Logo withName />
        <nav aria-label={navLabel} className="flex gap-element overflow-x-auto lg:flex-col">
          {items.map((item) => (
            <Link
              key={item.id}
              to={`?view=${item.id}`}
              aria-current={item.id === current ? 'page' : undefined}
              className={`shrink-0 rounded-lg px-card py-element ${item.id === current ? 'bg-primary font-bold text-on-primary' : 'text-text-muted hover:bg-muted'}`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center justify-between gap-element lg:mt-auto lg:flex-col lg:items-stretch">
          <span className="truncate text-sm text-text-muted">{account}</span>
          <Button variant="muted" size="sm" onClick={onLogout}>
            {logoutLabel}
          </Button>
        </div>
      </aside>
      <main className="min-w-0 flex-1 p-card lg:p-page">
        <header className="flex items-center justify-between gap-element">
          <h1 className="text-2xl font-bold">{title}</h1>
          {toolbar}
        </header>
        <div className="mt-section">{children}</div>
      </main>
    </div>
  )
}
