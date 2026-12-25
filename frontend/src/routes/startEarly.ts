import { askWhoAmI } from '@/services/authService'
import { store } from '@/store'
import { api } from '@/store/api'

/**
 * Asks for what the first screen needs while the app is still starting, instead of one thing after another.
 * A visitor who is not signed in gets a refusal, and the page asks again after login.
 */
export function startEarly(path: string, search: string) {
  askWhoAmI()
  if (path !== '/' || search) return
  // The same request the home page makes, so it finds the answer waiting or already on its way.
  store.dispatch(api.endpoints.getFeed.initiate({})).unsubscribe()
  // A failed download is reported when the router asks for the page itself.
  import('@/components/pages/FeedPage').catch(() => {})
}
