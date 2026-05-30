import { CometChat } from '@cometchat/chat-sdk-javascript'
import { PUBLIC_GROUP_GUID } from './config'

/**
 * Ensures the shared group exists and the logged-in user is a member.
 */
export async function ensurePublicGroup() {
  let group

  try {
    group = await CometChat.getGroup(PUBLIC_GROUP_GUID)
  } catch {
    const newGroup = new CometChat.Group(
      PUBLIC_GROUP_GUID,
      'Public Chat',
      CometChat.GROUP_TYPE.PUBLIC,
    )
    group = await CometChat.createGroup(newGroup)
  }

  try {
    await CometChat.joinGroup(PUBLIC_GROUP_GUID, CometChat.GROUP_TYPE.PUBLIC)
  } catch {
    // Already a member — safe to ignore.
  }

  return group
}
