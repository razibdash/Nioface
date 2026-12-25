import { useEffect, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Navigate, useNavigate, useParams } from 'react-router'
import Button from '@/components/atoms/Button'
import Checkbox from '@/components/atoms/Checkbox'
import FileInput from '@/components/atoms/FileInput'
import PageLoader from '@/components/atoms/PageLoader'
import TextArea from '@/components/atoms/TextArea'
import BackHeader from '@/components/molecules/BackHeader'
import { useAppSelector } from '@/store'
import { useEnterChallengeMutation, useGetChallengeQuery } from '@/store/challengesApi'
import { daysLeft } from '@/utils/challengeDates'

export default function ChallengeJoinPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { id = '' } = useParams()
  const verified = useAppSelector((state) => state.auth.account?.campusVerified ?? false)
  const { data: challenge, isLoading } = useGetChallengeQuery(id)
  const [enter, sending] = useEnterChallengeMutation()
  const [text, setText] = useState('')
  const [photo, setPhoto] = useState<File>()
  const [preview, setPreview] = useState('')
  const [agreed, setAgreed] = useState(false)

  // The browser keeps a preview in memory until it is released.
  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview])

  function choose([file]: File[]) {
    if (!file) return
    setPhoto(file)
    setPreview(URL.createObjectURL(file))
  }

  if (isLoading) return <PageLoader label={t('loading')} />
  // The address can be typed by hand, so the same rules as the button apply here.
  if (!challenge || !verified || challenge.myRank !== null || daysLeft(challenge.endsAt) === 0) {
    return <Navigate to={challenge ? `/challenges/${id}` : '/challenges'} replace />
  }

  const ready = agreed && (challenge.needsPhoto ? Boolean(photo) : Boolean(text.trim()))

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!ready) return
    await enter({ challengeId: id, text: text.trim(), photo }).unwrap()
    navigate(`/challenges/${id}`, { replace: true })
  }

  return (
    <>
      <BackHeader to={`/challenges/${id}`} title={t('challenge.join')} backLabel={t('challenge.back')} />
      <p className="rounded-xl border border-muted bg-surface p-card">
        <strong className="block">{challenge.title}</strong>
        <span className="text-sm text-text-muted">{t('challenge.onceOnly')}</span>
      </p>
      <form className="flex flex-col gap-card" onSubmit={submit}>
        {challenge.needsPhoto && (
          <div className="flex flex-col items-center gap-element rounded-xl border-2 border-dashed border-stub-line bg-surface p-card">
            {preview && <img src={preview} alt={t('challenge.yourPhoto')} className="max-h-80 w-full rounded-lg object-contain" />}
            <FileInput label={t(preview ? 'challenge.changePhoto' : 'challenge.choosePhoto')} onSelect={choose} />
          </div>
        )}
        <label className="flex flex-col gap-tight font-semibold">
          {t(challenge.needsPhoto ? 'challenge.photoStory' : 'challenge.yourWriting')}
          <TextArea rows={challenge.needsPhoto ? 3 : 8} maxLength={2000} value={text} onChange={(event) => setText(event.target.value)} />
        </label>
        <label className="flex items-start gap-element text-sm">
          <Checkbox checked={agreed} onChange={(event) => setAgreed(event.target.checked)} />
          {t('challenge.consent')}
        </label>
        <Button type="submit" variant="action" fullWidth disabled={!ready || sending.isLoading}>
          {t('challenge.submit')}
        </Button>
      </form>
    </>
  )
}
