import React, { useState } from 'react'

const ChatControls = ({
  onSendMessage,
  onShowUsers,
  onShowRooms,
  onShowHelp,
  onChangeNick,
  onLeaveRoom,
  onQuit,
  onClearMessages,
  currentRoom
}) => {
  const [inputMsg, setInputMsg] = useState('')

  const handleSend = () => {
    if (inputMsg.trim()) {
      onSendMessage(inputMsg.trim())
      setInputMsg('')
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSend()
    }
  }

  return (
    <div className="controls">
      <input 
        type="text"
        value={inputMsg}
        onChange={(e) => setInputMsg(e.target.value)}
        onKeyPress={handleKeyPress}
        placeholder="Escribe tu mensaje o comando..." 
      />
      <button onClick={handleSend}>Enviar</button>
      
      <div className="control-buttons">
        <button onClick={onShowUsers} className="btn-users">👥 Usuarios</button>
        <button onClick={onShowRooms} className="btn-rooms">🏠 Salas</button>
        <button onClick={onShowHelp} className="btn-help">❓ Ayuda</button>
        <button onClick={onChangeNick} className="btn-nick">✏️ Apodo</button>
        <button onClick={onClearMessages} className="btn-clear">🧹 Limpiar</button>
        {currentRoom && (
          <button onClick={onLeaveRoom} className="btn-leave">🚪 Salir Sala</button>
        )}
        <button onClick={onQuit} className="btn-quit">⏹️ Salir</button>
      </div>
    </div>
  )
}

export default ChatControls