import Logo from '@/components/atoms/Logo'
import type { AuthLayoutProps } from './AuthLayout.Types'

export default function AuthLayout({ toolbar, aside, children }: AuthLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      {aside && (
        <aside className="hidden flex-1 flex-col justify-center gap-section bg-muted p-page lg:flex">
          <div className="mx-auto flex w-full max-w-md flex-col gap-section">{aside}</div>
        </aside>
      )}
      <div className="flex flex-1 flex-col p-card">
        <header className="flex items-center justify-between gap-element">
          <Logo withName />
          <div className="flex items-center gap-element">{toolbar}</div>
        </header>
        <main className="m-auto flex w-full max-w-md flex-col gap-card py-section">{children}</main>
      </div>
    </div>
  )
}
