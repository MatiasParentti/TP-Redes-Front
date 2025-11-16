import React, { useState } from 'react'
import './App.css'
import LoginForm from './components/LoginForm'
import ChatInterface from './components/ChatInterface'
import { useWebSocket } from './hooks/useWebSocket'

function App() {
  const [token, setToken] = useState(localStorage.getItem('chatToken') || null)
  const [myUser, setMyUser] = useState(localStorage.getItem('chatUser') || null)
  
  const {
    messages,
    isConnected,
    status,
    users,
    rooms,
    currentUser,
    currentRoom,
    log,
    refreshRooms, // ← CORREGIDO: quitamos el ={refreshRooms}
    sendCommand,
    sendMessage,
    clearMessages
  } = useWebSocket(token, myUser)

  const handleLogin = (userData) => {
    setToken(userData.token)
    setMyUser(userData.user)
    localStorage.setItem('chatToken', userData.token)
    localStorage.setItem('chatUser', userData.user)
  }

  const handleLogout = () => {
    setToken(null)
    setMyUser(null)
    localStorage.removeItem('chatToken')
    localStorage.removeItem('chatUser')
  }

  return (
    <div className="app">
      <h2>Chat WebSocket (React)</h2>

      {!token ? (
        <LoginForm onLogin={handleLogin} />
      ) : (
        <ChatInterface
          myUser={currentUser}
          currentRoom={currentRoom}
          messages={messages}
          isConnected={isConnected}
          status={status}
          users={users}
          rooms={rooms}
          onSendMessage={sendMessage}
          onSendCommand={sendCommand}
          onLogout={handleLogout}
          onClearMessages={clearMessages}
          refreshRooms={refreshRooms} // ← AGREGAR ESTA LÍNEA
          log={log}
        />
      )}
    </div>
  )
}

export default App