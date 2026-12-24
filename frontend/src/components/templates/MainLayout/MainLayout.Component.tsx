import type { MainLayoutProps } from './MainLayout.Types'

export default function MainLayout({ navbar, children, wide = false }: MainLayoutProps) {
  return (
    <div className="min-h-screen pb-nav md:pb-0 md:pl-rail">
      {navbar}
      <main className={`mx-auto flex flex-col gap-card p-card ${wide ? 'max-w-5xl' : 'max-w-160'}`}>{children}</main>
    </div>
  )
}
