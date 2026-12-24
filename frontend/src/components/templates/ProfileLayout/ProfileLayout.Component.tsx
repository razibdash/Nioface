import type { ProfileLayoutProps } from './ProfileLayout.Types'

export default function ProfileLayout({ header, sidebar, children }: ProfileLayoutProps) {
  return (
    <div className="flex flex-col gap-card">
      {header}
      <div className="flex flex-col gap-card md:flex-row md:items-start">
        {sidebar && <aside className="flex flex-col gap-card md:w-2/5">{sidebar}</aside>}
        <section className="flex min-w-0 flex-1 flex-col gap-card">{children}</section>
      </div>
    </div>
  )
}
