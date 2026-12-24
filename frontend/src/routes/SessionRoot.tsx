import { Suspense, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Outlet } from 'react-router'
import PageLoader from '@/components/atoms/PageLoader'
import { getMe } from '@/services/authService'
import { useAppDispatch, useAppSelector } from '@/store'
import { signedIn, signedOut } from '@/store/slices/authSlice'

/** Asks the API once who is signed in, before any page is shown. */
export default function SessionRoot() {
  const { t } = useTranslation()
  const dispatch = useAppDispatch()
  const checked = useAppSelector((state) => state.auth.checked)

  useEffect(() => {
    getMe().then(
      (account) => dispatch(signedIn(account)),
      () => dispatch(signedOut()),
    )
  }, [dispatch])

  if (!checked) return <PageLoader label={t('loading')} />

  return (
    <Suspense fallback={<PageLoader label={t('loading')} />}>
      <Outlet />
    </Suspense>
  )
}
