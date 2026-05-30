import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { CometChat } from '@cometchat/chat-sdk-javascript'
import { CometChatUIKit, UIKitSettingsBuilder } from '@cometchat/chat-uikit-react'
import { COMETCHAT_CONFIG, hasCometChatCredentials } from '../cometchat/config'
import { formatError } from '../cometchat/formatError'
import { ensurePublicGroup } from '../cometchat/group'

const CometChatContext = createContext(null)

let initialized = false
let loginInFlight = null

function isMissingUidError(err) {
  const message = formatError(err).toLowerCase()
  return message.includes('uid') && message.includes('does not exist')
}

async function loginOrCreateUser(uid, displayName) {
  try {
    return await CometChatUIKit.login(uid)
  } catch (err) {
    if (!isMissingUidError(err)) throw err

    const newUser = new CometChat.User(uid)
    newUser.setName(displayName || uid)
    try {
      await CometChatUIKit.createUser(newUser)
    } catch (createErr) {
      const createMessage = formatError(createErr).toLowerCase()
      if (!createMessage.includes('already')) throw createErr
    }
    return CometChatUIKit.login(uid)
  }
}

async function ensureLoggedIn(uid, displayName) {
  const existing = await CometChatUIKit.getLoggedinUser()
  if (existing?.getUid() === uid) return existing

  if (existing && existing.getUid() !== uid) {
    await CometChatUIKit.logout()
  }

  if (loginInFlight) {
    await loginInFlight
    return CometChatUIKit.getLoggedinUser()
  }

  loginInFlight = loginOrCreateUser(uid, displayName)
  try {
    return await loginInFlight
  } finally {
    loginInFlight = null
  }
}

export function CometChatProvider({ children }) {
  const [isReady, setIsReady] = useState(false)
  const [error, setError] = useState(null)
  const [user, setUser] = useState(null)
  const [group, setGroup] = useState(null)
  const [isJoining, setIsJoining] = useState(false)

  useEffect(() => {
    async function setup() {
      if (!hasCometChatCredentials()) {
        setError(
          'Missing CometChat credentials. Copy .env.example to .env and add your App ID, Region, and Auth Key.',
        )
        return
      }

      try {
        if (!initialized) {
          initialized = true
          const settings = new UIKitSettingsBuilder()
            .setAppId(COMETCHAT_CONFIG.APP_ID)
            .setRegion(COMETCHAT_CONFIG.REGION)
            .setAuthKey(COMETCHAT_CONFIG.AUTH_KEY)
            .subscribePresenceForAllUsers()
            .build()

          await CometChatUIKit.init(settings)
        }

        const existingUser = await CometChatUIKit.getLoggedinUser()
        if (existingUser) {
          const publicGroup = await ensurePublicGroup()
          setUser(existingUser)
          setGroup(publicGroup)
        }

        setIsReady(true)
      } catch (err) {
        setError(formatError(err))
      }
    }

    setup()
  }, [])

  const joinChat = useCallback(async (displayName) => {
    const trimmedName = displayName.trim()
    const uid = trimmedName
      .toLowerCase()
      .replace(/\s+/g, '_')
      .replace(/[^a-z0-9_-]/g, '')
      .slice(0, 50)

    if (!uid) {
      throw new Error('Please enter a valid username (letters and numbers).')
    }

    setIsJoining(true)
    setError(null)

    try {
      const loggedInUser = await ensureLoggedIn(uid, trimmedName)

      try {
        const profile = new CometChat.User(loggedInUser.getUid())
        profile.setName(trimmedName)
        await CometChat.updateCurrentUserDetails(profile)
      } catch (profileErr) {
        console.warn('Display name update failed:', formatError(profileErr))
      }

      const publicGroup = await ensurePublicGroup()
      setUser(loggedInUser)
      setGroup(publicGroup)
      setError(null)
      return loggedInUser
    } catch (err) {
      setError(formatError(err))
      throw err
    } finally {
      setIsJoining(false)
    }
  }, [])

  const leaveChat = useCallback(async () => {
    await CometChatUIKit.logout()
    setUser(null)
    setGroup(null)
  }, [])

  const value = useMemo(
    () => ({
      isReady,
      error,
      user,
      group,
      isJoining,
      joinChat,
      leaveChat,
      setError,
    }),
    [isReady, error, user, group, isJoining, joinChat, leaveChat],
  )

  return (
    <CometChatContext.Provider value={value}>{children}</CometChatContext.Provider>
  )
}

export function useCometChat() {
  const context = useContext(CometChatContext)
  if (!context) {
    throw new Error('useCometChat must be used inside CometChatProvider')
  }
  return context
}
