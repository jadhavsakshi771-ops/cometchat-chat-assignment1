import { useState } from 'react'
import { useCometChat } from '../providers/CometChatProvider'

export default function LoginScreen() {
  const { joinChat, isJoining, error, setError } = useCometChat()
  const [username, setUsername] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    setError(null)

    try {
      await joinChat(username)
    } catch {
      // Error message is stored in context.
    }
  }

  return (
    <div className="screen login-screen">
      <div className="card">
        <h1>Welcome</h1>
        <p className="subtitle">Enter a username to join the public chat room.</p>

        <form onSubmit={handleSubmit} className="login-form">
          <label htmlFor="username">Username</label>
          <input
            id="username"
            type="text"
            placeholder="e.g. alex"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            autoComplete="username"
            maxLength={50}
            disabled={isJoining}
          />

          {error ? <p className="error-text">{error}</p> : null}

          <button type="submit" disabled={isJoining || !username.trim()}>
            {isJoining ? 'Joining…' : 'Join chat'}
          </button>
        </form>

        <p className="hint">
          Open this app in another browser tab with a different username to test
          real-time messaging.
        </p>
      </div>
    </div>
  )
}
