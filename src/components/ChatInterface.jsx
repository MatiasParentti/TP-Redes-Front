import React, { useState } from "react";
import MessagesList from "./MessagesList";
import ChatControls from "./ChatControls";
import UsersModal from "./UsersModal";
import RoomsModal from "./RoomsModal";
import HelpModal from "./HelpModal";

/**
 * ChatInterface
 * UI principal del chat:
 * - Muestra mensajes
 * - Controles inferiores
 * - Modales (usuarios, salas, ayuda, nick)
 */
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
  refreshRooms,
}) => {
  // Estado de modales
  const [showUsers, setShowUsers] = useState(false);
  const [showRooms, setShowRooms] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showNickModal, setShowNickModal] = useState(false);

  // Cambio de nick
  const [newNick, setNewNick] = useState("");

  /** --- Handlers de UI --- */

  const handleShowUsers = () => {
    setShowUsers(true);
    onSendCommand("/lista");
  };

  const handleShowRooms = () => {
    setShowRooms(true);
    onSendCommand("/salas");
  };

  const handleChangeNick = () => {
    const nick = newNick.trim();
    if (!nick) return;

    onSendCommand(`/nick ${nick}`);
    setNewNick("");
    setShowNickModal(false);
  };

  const handleLeaveRoom = () => onSendCommand("/leave");

  const handleQuit = () => {
    onSendCommand("/quit");
    onLogout();
  };

  return (
    <>
      {/* --- Encabezado: usuario + estado conexión --- */}
      <div className="chat-header">
        <div className="user-info">
          <strong>{myUser}</strong>
          {currentRoom && <span className="room-badge">@{currentRoom}</span>}
        </div>

        <div className={`status ${isConnected ? "connected" : "disconnected"}`}>
          {status}
        </div>
      </div>

      {/* --- Cuerpo del chat --- */}
      <div className="chat-container">
        <MessagesList messages={messages} />

        <ChatControls
          currentRoom={currentRoom}
          onSendMessage={onSendMessage}
          onShowUsers={handleShowUsers}
          onShowRooms={handleShowRooms}
          onShowHelp={() => setShowHelp(true)}
          onChangeNick={() => setShowNickModal(true)}
          onLeaveRoom={handleLeaveRoom}
          onQuit={handleQuit}
          onClearMessages={onClearMessages}
        />
      </div>

      {/* --- MODALES --- */}

      {showUsers && (
        <UsersModal
          users={users}
          myUser={myUser}
          onClose={() => setShowUsers(false)}
          onSendPrivateMessage={(user, msg) => {
            onSendCommand(`/msg ${user} ${msg}`);
            setShowUsers(false);
          }}
        />
      )}

      {showRooms && (
        <RoomsModal
          rooms={rooms}
          refreshRooms={refreshRooms}
          onClose={() => setShowRooms(false)}
          onJoinRoom={(room) => {
            onSendCommand(`/join ${room}`);
            setShowRooms(false);
          }}
          onCreateRoom={(room) => {
            onSendCommand(`/join ${room}`);
            setShowRooms(false);
          }}
        />
      )}

      {showHelp && <HelpModal onClose={() => setShowHelp(false)} />}

      {/* --- Cambio de Nick --- */}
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
              <button className="primary" onClick={handleChangeNick}>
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
