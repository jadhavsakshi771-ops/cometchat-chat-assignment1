import ChatScreen from './components/ChatScreen'
import LoginScreen from './components/LoginScreen'
import { useCometChat } from './providers/CometChatProvider'
import './App.css'

function App() {
  const { isReady, user } = useCometChat()

  if (!isReady) {
    return (
      <div className="screen loading-screen">
        <p>Connecting to CometChat…</p>
      </div>
    )
  }

  return user ? <ChatScreen /> : <LoginScreen />
}

export default App
