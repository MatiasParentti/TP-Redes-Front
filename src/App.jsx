import React, { useState } from "react";
import LoginForm from "./components/LoginForm";
import ChatInterface from "./components/ChatInterface";

// Hook WebSocket
import { useWebSocket } from "./hooks/useWebSocket/useWebSocket";

function App() {
  // Persistencia de token y usuario
  const [token, setToken] = useState(localStorage.getItem("chatToken") || null);
  const [myUser, setMyUser] = useState(
    localStorage.getItem("chatUser") || null
  );

  // Datos provenientes del WebSocket
  const {
    messages,
    isConnected,
    status,
    users,
    rooms,
    currentUser,
    currentRoom,
    log,
    refreshRooms,
    sendCommand,
    sendMessage,
    clearMessages,
  } = useWebSocket(token, myUser);

  // Login
  const handleLogin = (userData) => {
    setToken(userData.token);
    setMyUser(userData.user);

    localStorage.setItem("chatToken", userData.token);
    localStorage.setItem("chatUser", userData.user);
  };

  // Logout
  const handleLogout = () => {
    setToken(null);
    setMyUser(null);

    localStorage.removeItem("chatToken");
    localStorage.removeItem("chatUser");
  };

  return (
    <div className="container py-4">
      <h2 className="text-center mb-4">Chat WebSocket (React)</h2>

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
          refreshRooms={refreshRooms}
          log={log}
        />
      )}
    </div>
  );
}

export default App;
