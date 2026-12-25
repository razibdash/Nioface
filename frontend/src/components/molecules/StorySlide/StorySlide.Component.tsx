import type { StorySlideProps } from './StorySlide.Types'

const tones = {
  ink: 'bg-pass text-on-pass',
  blue: 'bg-primary text-on-primary',
  gold: 'bg-gold text-on-gold',
  red: 'bg-ticket text-on-ticket',
}

/** What a story looks like: large words on a colour, or a photo with the words under it. */
export default function StorySlide({ text, tone, photo, photoLabel }: StorySlideProps) {
  return (
    <div className={`flex size-full min-h-0 flex-col items-center justify-center gap-card overflow-hidden rounded-xl p-section text-center ${tones[tone]}`}>
      {photo && <img src={photo} alt={photoLabel} className="min-h-0 flex-1 rounded-lg object-contain" />}
      {text && <p className={`font-heading font-bold wrap-break-word whitespace-pre-wrap ${photo ? 'text-xl' : 'text-3xl'}`}>{text}</p>}
    </div>
  )
}
