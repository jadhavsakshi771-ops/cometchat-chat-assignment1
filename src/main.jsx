import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@cometchat/chat-uikit-react/css-variables.css'
import App from './App.jsx'
import './index.css'
import { CometChatProvider } from './providers/CometChatProvider.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <CometChatProvider>
      <App />
    </CometChatProvider>
  </StrictMode>,
)
