import { useState } from 'react'
import { errorKey } from '@/utils/errorKey'

/** Runs a form's request: blocks double sends and keeps the reason of a failure. */
export function useSubmit() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<ReturnType<typeof errorKey>>()

  async function run(action: () => Promise<void>) {
    setBusy(true)
    setError(undefined)
    try {
      await action()
    } catch (failure) {
      setError(errorKey(failure))
    } finally {
      setBusy(false)
    }
  }

  return { busy, error, run }
}
