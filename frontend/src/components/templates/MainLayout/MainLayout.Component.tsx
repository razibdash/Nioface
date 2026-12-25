import type { MainLayoutProps } from './MainLayout.Types'

export default function MainLayout({ navbar, children, wide = false, skipLabel }: MainLayoutProps) {
  return (
    <div className="min-h-screen pb-nav md:pb-0 md:pl-rail">
      {skipLabel && (
        <button
          type="button"
          className="sr-only focus:not-sr-only focus:fixed focus:top-element focus:left-element focus:z-50 focus:rounded-lg focus:bg-primary focus:px-card focus:py-element focus:text-on-primary"
          onClick={() => document.getElementById('main')?.focus()}
        >
          {skipLabel}
        </button>
      )}
      {navbar}
      <main id="main" tabIndex={-1} className={`mx-auto flex flex-col gap-card p-card outline-none ${wide ? 'max-w-5xl' : 'max-w-160'}`}>{children}</main>
    </div>
  )
}
