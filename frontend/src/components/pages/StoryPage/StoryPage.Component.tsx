import { useParams } from 'react-router'
import StoryViewer from '@/components/organisms/StoryViewer'

/** Stories take the whole screen, without the menu. */
export default function StoryPage() {
  const { id = '' } = useParams()

  return (
    <main className="flex h-dvh flex-col bg-background p-card">
      {/* The key starts the next person from their own first story. */}
      <StoryViewer key={id} id={id} />
    </main>
  )
}
