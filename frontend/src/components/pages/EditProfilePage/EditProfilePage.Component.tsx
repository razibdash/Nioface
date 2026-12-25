import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import Button from '@/components/atoms/Button'
import Card from '@/components/atoms/Card'
import FileInput from '@/components/atoms/FileInput'
import Label from '@/components/atoms/Label'
import PageLoader from '@/components/atoms/PageLoader'
import TextArea from '@/components/atoms/TextArea'
import BackHeader from '@/components/molecules/BackHeader'
import FormField from '@/components/molecules/FormField'
import CampusPass from '@/components/organisms/CampusPass'
import { useAppSelector } from '@/store'
import { useGetProfileDetailsQuery, useSaveProfileDetailsMutation } from '@/store/settingsApi'
import type { ProfileDetails } from '@/types/settings'
import { formatNumber } from '@/utils/formatNumber'

const BIO_MAX = 150
const PHOTO_MAX = 5 * 1024 * 1024

export default function EditProfilePage() {
  const { t } = useTranslation()
  const account = useAppSelector((state) => state.auth.account)
  const { data } = useGetProfileDetailsQuery()

  if (!data || !account) return <PageLoader label={t('loading')} />

  return <EditForm saved={data} accountName={account.name} accountType={account.accountType} verified={account.campusVerified} />
}

type EditFormProps = {
  saved: ProfileDetails
  accountName: string
  accountType: 'STUDENT' | 'GENERAL' | 'BUSINESS'
  verified: boolean
}

function EditForm({ saved, accountName, accountType, verified }: EditFormProps) {
  const { t, i18n } = useTranslation()
  const [save, saving] = useSaveProfileDetailsMutation()
  const [form, setForm] = useState({ ...saved, name: saved.name ?? accountName })
  const [photoError, setPhotoError] = useState(false)
  const [done, setDone] = useState(false)

  const name = form.name.trim()
  const nameOk = name.length >= 2 && name.length <= 60
  const changed = JSON.stringify(form) !== JSON.stringify({ ...saved, name: saved.name ?? accountName })
  const student = accountType === 'STUDENT'
  const number = (value: number) => formatNumber(value, i18n.language)

  const set = (changes: Partial<typeof form>) => {
    setForm({ ...form, ...changes })
    setDone(false)
  }

  function choosePhoto([file]: File[]) {
    if (!file) return
    const ok = file.type.startsWith('image/') && file.size <= PHOTO_MAX
    setPhotoError(!ok)
    if (!ok) return
    const reader = new FileReader()
    reader.onload = () => {
      setForm((current) => ({ ...current, photo: String(reader.result) }))
      setDone(false)
    }
    reader.readAsDataURL(file)
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    const reply = await save({
      name,
      bio: form.bio.trim(),
      campus: form.campus.trim(),
      department: form.department.trim(),
      city: form.city.trim(),
      photo: form.photo,
    })
    if (!reply.error) setDone(true)
  }

  const text = (key: 'campus' | 'department' | 'city') => (
    <FormField
      label={t(`editProfile.${key}`)}
      value={form[key]}
      maxLength={80}
      onChange={(event) => set({ [key]: event.target.value })}
    />
  )

  return (
    <>
      <BackHeader to="/profile" title={t('profile.edit')} backLabel={t('challenge.back')} />

      {/* The pass changes while typing, so the result is seen before saving. */}
      <CampusPass
        nameAs="p"
        name={name || accountName}
        verifiedLabel={verified ? t('profile.verified') : undefined}
        avatarUrl={form.photo ?? undefined}
        details={[t(`auth.types.${accountType}`), [form.department, form.campus, form.city].map((part) => part.trim()).filter(Boolean).join(', ')].filter(Boolean)}
        bio={form.bio.trim()}
      />

      <form className="flex flex-col gap-card" onSubmit={submit}>
        <Card>
          <h2 className="text-lg font-bold">{t('editProfile.photo')}</h2>
          <div className="flex flex-wrap gap-element">
            <FileInput label={t(form.photo ? 'challenge.changePhoto' : 'challenge.choosePhoto')} onSelect={choosePhoto} />
            {form.photo && (
              <Button variant="ghost" onClick={() => set({ photo: null })}>
                {t('editProfile.removePhoto')}
              </Button>
            )}
          </div>
          {photoError && (
            <p role="alert" className="text-sm text-danger">
              {t('editProfile.photoRule')}
            </p>
          )}
        </Card>

        <Card>
          <FormField
            label={t('auth.name')}
            value={form.name}
            maxLength={60}
            error={nameOk ? undefined : t('editProfile.nameRule')}
            onChange={(event) => set({ name: event.target.value })}
          />
          <div className="flex flex-col gap-tight">
            <Label htmlFor="bio">{t('editProfile.bio')}</Label>
            <TextArea
              id="bio"
              value={form.bio}
              maxLength={BIO_MAX}
              placeholder={t('editProfile.bioHint')}
              onChange={(event) => set({ bio: event.target.value })}
            />
            <span className="self-end text-sm text-text-muted">
              {number(form.bio.length)}/{number(BIO_MAX)}
            </span>
          </div>
          {student && text('campus')}
          {student && text('department')}
          {text('city')}
        </Card>

        <Button type="submit" variant="action" fullWidth disabled={!changed || !nameOk || saving.isLoading}>
          {t('editProfile.save')}
        </Button>
        {done && (
          <p role="status" className="text-center text-success">
            {t('editProfile.saved')}
          </p>
        )}
        <p className="text-center text-sm text-text-muted">{t('settings.demoNote')}</p>
      </form>
    </>
  )
}
