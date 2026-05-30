/** CometChat credentials from your Vite `.env` file. */
export const COMETCHAT_CONFIG = {
  APP_ID: import.meta.env.VITE_COMETCHAT_APP_ID ?? '',
  REGION: import.meta.env.VITE_COMETCHAT_REGION ?? '',
  AUTH_KEY: import.meta.env.VITE_COMETCHAT_AUTH_KEY ?? '',
}

/** Shared public room — everyone in the app chats here. */
export const PUBLIC_GROUP_GUID = 'comet-chat-app-public'

export function hasCometChatCredentials() {
  return Boolean(
    COMETCHAT_CONFIG.APP_ID &&
      COMETCHAT_CONFIG.REGION &&
      COMETCHAT_CONFIG.AUTH_KEY,
  )
}
