import React, { useState } from "react";
import MessagesList from "./MessagesList";
import ChatControls from "./ChatControls";
import UsersModal from "./UsersModal";
import RoomsModal from "./RoomsModal";
import HelpModal from "./HelpModal";

const ChatInterface = ({
  myUser,
  currentRoom,
  messages,
  isConnected,
  status,
  users,
  rooms,
  onSendMessage,
  onSendCommand,
  onLogout,
  onClearMessages,
  refreshRooms, // ← FALTABA ESTA PROP
  log,
}) => {
  const [showUsers, setShowUsers] = useState(false);
  const [showRooms, setShowRooms] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showNickModal, setShowNickModal] = useState(false);
  const [newNick, setNewNick] = useState("");

  const handleSendMessage = (text) => {
    onSendMessage(text);
  };

  const handleShowUsers = () => {
    setShowUsers(true);
    onSendCommand("/lista");
  };

  const handleShowRooms = () => {
    setShowRooms(true);
    onSendCommand("/salas");
  };

  const handleChangeNick = () => {
    if (newNick.trim()) {
      onSendCommand(`/nick ${newNick.trim()}`);
      setNewNick("");
      setShowNickModal(false);
    }
  };

  const handleLeaveRoom = () => {
    onSendCommand("/leave");
  };

  const handleQuit = () => {
    onSendCommand("/quit");
    onLogout();
  };

  const handleClearMessages = () => {
    onClearMessages();
  };

  return (
    <>
      <div className="chat-header">
        <div className="user-info">
          <strong>{myUser}</strong>
          {currentRoom && <span className="room-badge">@{currentRoom}</span>}
        </div>
        <div className={`status ${isConnected ? "connected" : "disconnected"}`}>
          {status}
        </div>
      </div>
      <div className="chat-container">
        <MessagesList messages={messages} />

        <ChatControls
          onSendMessage={handleSendMessage}
          onShowUsers={handleShowUsers}
          onShowRooms={handleShowRooms}
          onShowHelp={() => setShowHelp(true)}
          onChangeNick={() => setShowNickModal(true)}
          onLeaveRoom={handleLeaveRoom}
          onQuit={handleQuit}
          onClearMessages={handleClearMessages}
          currentRoom={currentRoom}
        />
      </div>
      {showUsers && (
        <UsersModal
          users={users}
          myUser={myUser}
          onClose={() => setShowUsers(false)}
          onSendPrivateMessage={(user, message) => {
            onSendCommand(`/msg ${user} ${message}`);
            setShowUsers(false);
          }}
        />
      )}
      
      {showRooms && (
        <RoomsModal
          rooms={rooms}
          onClose={() => setShowRooms(false)}
          onJoinRoom={(room) => {
            onSendCommand(`/join ${room}`);
            setShowRooms(false);
          }}
          onCreateRoom={(room) => {
            onSendCommand(`/join ${room}`);
            setShowRooms(false);
          }}
          refreshRooms={refreshRooms} // ← Ahora esta prop existe
        />
      )}
      {showHelp && <HelpModal onClose={() => setShowHelp(false)} />}
      {showNickModal && (
        <div className="modal-overlay" onClick={() => setShowNickModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Cambiar Apodo</h3>
              <button
                className="close-btn"
                onClick={() => setShowNickModal(false)}
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <input
                type="text"
                value={newNick}
                onChange={(e) => setNewNick(e.target.value)}
                placeholder="Nuevo apodo"
                onKeyPress={(e) => e.key === "Enter" && handleChangeNick()}
                autoFocus
              />
            </div>
            <div className="modal-footer">
              <button onClick={() => setShowNickModal(false)}>Cancelar</button>
              <button onClick={handleChangeNick} className="primary">
                Cambiar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ChatInterface;