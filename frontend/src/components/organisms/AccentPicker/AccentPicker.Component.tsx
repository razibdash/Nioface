import { useTranslation } from 'react-i18next'
import Card from '@/components/atoms/Card'
import Chip from '@/components/atoms/Chip'
import { useGetMembershipQuery, useSetAccentMutation } from '@/store/premiumApi'
import { ACCENTS } from '@/types/premium'

/** The colour of the app, one of the things Premium opens. */
export default function AccentPicker() {
  const { t } = useTranslation()
  const { data } = useGetMembershipQuery()
  const [setAccent] = useSetAccentMutation()

  if (!data?.method) return null

  return (
    <Card>
      <h2 className="font-bold">{t('premium.colour')}</h2>
      <div role="group" aria-label={t('premium.colour')} className="flex flex-wrap gap-element">
        {ACCENTS.map((accent) => (
          <Chip key={accent} selected={data.accent === accent} onClick={() => setAccent(accent)}>
            {t(`premium.accents.${accent}`)}
          </Chip>
        ))}
      </div>
    </Card>
  )
}
