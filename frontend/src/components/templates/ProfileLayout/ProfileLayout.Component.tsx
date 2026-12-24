import type { ProfileLayoutProps } from './ProfileLayout.Types'

export default function ProfileLayout({ aside, children }: ProfileLayoutProps) {
  return (
    <div className="flex flex-col gap-section md:flex-row md:items-start">
      <aside className="flex flex-col gap-card md:sticky md:top-20 md:w-2/5">{aside}</aside>
      <div className="flex min-w-0 flex-1 flex-col gap-section">{children}</div>
    </div>
  )
}
