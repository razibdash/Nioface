import type { MainLayoutProps } from './MainLayout.Types'

export default function MainLayout({ navbar, children }: MainLayoutProps) {
  return (
    <div className="min-h-screen pb-nav md:pb-0">
      {navbar}
      <main className="mx-auto flex max-w-160 flex-col gap-card p-card">{children}</main>
    </div>
  )
}
