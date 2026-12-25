import { useTranslation } from 'react-i18next'
import BackHeader from '@/components/molecules/BackHeader'
import AccentPicker from '@/components/organisms/AccentPicker'
import PremiumPlans from '@/components/organisms/PremiumPlans'

export default function PremiumPage() {
  const { t } = useTranslation()

  return (
    <>
      <BackHeader to="/profile" title={t('premium.title')} backLabel={t('challenge.back')} />
      <PremiumPlans />
      <AccentPicker />
      <p className="text-center text-sm text-text-muted">{t('premium.demo')}</p>
    </>
  )
}
