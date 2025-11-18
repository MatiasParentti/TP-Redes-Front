import React, { useState } from "react";
import CryptoJS from "crypto-js";

const secretKey = "clave-secreta-256bits"; 

const encrypt = (text) => {
  const cipher = CryptoJS.AES.encrypt(text, secretKey).toString();
  return `ENC:${cipher}`; 
};
const hash = (text) => CryptoJS.SHA256(text).toString(CryptoJS.enc.Hex);

const ChatControls = ({
  onSendMessage,
  onShowUsers,
  onShowRooms,
  onShowHelp,
  onChangeNick,
  onLeaveRoom,
  onQuit,
  onClearMessages,
  currentRoom,
}) => {
  const [inputMsg, setInputMsg] = useState("");

  const handleSend = () => {
    const msg = inputMsg.trim();
    if (!msg) return;

    const encryptedMsg = encrypt(msg);
    const msgHash = hash(msg);

    onSendMessage({
      type: "message",
      encrypted: true,
      body: encryptedMsg,
      plain: msg,
      hash: msgHash,
    });

    setInputMsg("");
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") handleSend();
  };

  return (
    <div className="p-3 border rounded bg-light">
      <div className="input-group mb-3">
        <input
          type="text"
          value={inputMsg}
          onChange={(e) => setInputMsg(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Escribe tu mensaje o comando..."
          className="form-control"
        />
        <button className="btn btn-primary" onClick={handleSend}>
          Enviar
        </button>
      </div>

      <div className="d-flex flex-wrap gap-2">
        <button className="btn btn-outline-secondary" onClick={onShowUsers}>
          Usuarios
        </button>

        <button className="btn btn-outline-secondary" onClick={onShowRooms}>
          Salas
        </button>

        <button className="btn btn-outline-info" onClick={onShowHelp}>
          Ayuda
        </button>

        <button className="btn btn-outline-warning" onClick={onChangeNick}>
          Apodo
        </button>

        <button className="btn btn-outline-dark" onClick={onClearMessages}>
          Limpiar
        </button>

        {currentRoom && (
          <button className="btn btn-outline-danger" onClick={onLeaveRoom}>
            Salir Sala
          </button>
        )}

        <button className="btn btn-danger" onClick={onQuit}>
          Salir
        </button>
      </div>
    </div>
  );
};

export default ChatControls;