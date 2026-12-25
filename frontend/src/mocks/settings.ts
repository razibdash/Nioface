import type { ProfileDetails, Settings } from '@/types/settings'

// Demo data kept in memory: a reload brings the first values back.
const startDetails: ProfileDetails = { name: null, bio: '', campus: '', department: '', city: '', photo: null }

const startSettings: Settings = {
  messagesFrom: 'everyone',
  followingSeenBy: 'everyone',
  suggested: true,
  searchable: true,
  notify: { likes: true, comments: true, shares: true, follows: true, challenges: true },
}

let details = startDetails
let settings = startSettings

export const profileDetails = () => details
export const saveDetails = (next: ProfileDetails) => {
  details = next
}

export const userSettings = () => settings
export const saveSettings = (next: Settings) => {
  settings = next
}

export function resetSettings() {
  details = startDetails
  settings = startSettings
}
