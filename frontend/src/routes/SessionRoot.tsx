import { Suspense, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Outlet } from 'react-router'
import PageLoader from '@/components/atoms/PageLoader'
import ErrorPage from '@/components/pages/ErrorPage'
import { ApiError } from '@/services/apiClient'
import { getMe } from '@/services/authService'
import { useAppDispatch, useAppSelector } from '@/store'
import { signedIn, signedOut } from '@/store/slices/authSlice'

/** Asks the API once who is signed in, before any page is shown. */
export default function SessionRoot() {
  const { t } = useTranslation()
  const dispatch = useAppDispatch()
  const checked = useAppSelector((state) => state.auth.checked)

  const [failed, setFailed] = useState(false)

  useEffect(() => {
    getMe().then(
      (account) => dispatch(signedIn(account)),
      // A server that is down or busy says nothing about who is signed in.
      (error) => (error instanceof ApiError && error.status === 401 ? dispatch(signedOut()) : setFailed(true)),
    )
  }, [dispatch])

  if (failed) return <ErrorPage />

  if (!checked) return <PageLoader label={t('loading')} />

  return (
    <Suspense fallback={<PageLoader label={t('loading')} />}>
      <Outlet />
    </Suspense>
  )
}
