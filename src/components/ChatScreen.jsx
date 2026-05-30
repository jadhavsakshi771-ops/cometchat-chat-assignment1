import {
  CometChatMessageComposer,
  CometChatMessageHeader,
  CometChatMessageList,
} from '@cometchat/chat-uikit-react'
import { useCometChat } from '../providers/CometChatProvider'

export default function ChatScreen() {
  const { user, group, leaveChat } = useCometChat()

  if (!user || !group) {
    return null
  }

  return (
    <div className="screen chat-screen">
      <header className="chat-top-bar">
        <div>
          <h1>Public Chat</h1>
          <p className="subtitle">Signed in as {user.getName() || user.getUid()}</p>
        </div>
        <button type="button" className="secondary-button" onClick={leaveChat}>
          Leave
        </button>
      </header>

      <div className="chat-panel">
        <div className="chat-panel__header">
          <CometChatMessageHeader group={group} />
        </div>
        <div className="chat-panel__messages">
          <CometChatMessageList group={group} />
        </div>
        <div className="chat-panel__composer">
          <CometChatMessageComposer group={group} />
        </div>
      </div>
    </div>
  )
}
