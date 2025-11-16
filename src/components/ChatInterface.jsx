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
  refreshRooms,
}) => {
  const [showUsers, setShowUsers] = useState(false);
  const [showRooms, setShowRooms] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showNickModal, setShowNickModal] = useState(false);
  const [newNick, setNewNick] = useState("");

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
      <div className="d-flex justify-content-between align-items-center mb-3 p-3 bg-light border rounded">
        <div>
          <strong>{myUser}</strong>
          {currentRoom && (
            <span className="badge bg-secondary ms-2">@{currentRoom}</span>
          )}
        </div>

        <div
          className={`badge ${
            isConnected ? "bg-success" : "bg-danger"
          } text-uppercase`}
        >
          {status}
        </div>
      </div>

      <div className="mb-4">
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

      {showNickModal && (
        <div
          className="modal fade show d-block"
          tabIndex="-1"
          role="dialog"
          onClick={() => setShowNickModal(false)}
        >
          <div
            className="modal-dialog"
            role="document"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Cambiar Apodo</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowNickModal(false)}
                ></button>
              </div>

              <div className="modal-body">
                <input
                  type="text"
                  className="form-control"
                  value={newNick}
                  onChange={(e) => setNewNick(e.target.value)}
                  placeholder="Nuevo apodo"
                  onKeyPress={(e) => e.key === "Enter" && handleChangeNick()}
                  autoFocus
                />
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowNickModal(false)}
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleChangeNick}
                >
                  Cambiar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ChatInterface;
