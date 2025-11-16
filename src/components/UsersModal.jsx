import React, { useState } from 'react'

const UsersModal = ({ users, myUser, onClose, onSendPrivateMessage }) => {
  const [selectedUser, setSelectedUser] = useState('')
  const [privateMessage, setPrivateMessage] = useState('')

  const handleSendPrivate = () => {
    if (selectedUser && 
        privateMessage.trim() && 
        selectedUser !== myUser &&
        !selectedUser.includes('Usuarios:') &&
        !selectedUser.includes('usuarios:')) {
      onSendPrivateMessage(selectedUser, privateMessage.trim())
      setPrivateMessage('')
      setSelectedUser('')
    }
  }

  // Filtrar usuarios excluyendo al usuario actual y objetos inválidos
  const otherUsers = users.filter(user => 
    user !== myUser && 
    !user.includes('Usuarios:') && 
    !user.includes('usuarios:') &&
    user.trim() !== ''
  )

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content large" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Usuarios Conectados</h3>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        
        <div className="modal-body">
          <div className="current-user-info">
            <strong>Tú: {myUser}</strong>
          </div>

          <div className="users-list">
            <h4>Otros usuarios ({otherUsers.length})</h4>
            {otherUsers.length > 0 ? (
              <div className="users-grid">
                {otherUsers.map((user, index) => (
                  <div 
                    key={index}
                    className={`user-item ${selectedUser === user ? 'selected' : ''}`}
                    onClick={() => setSelectedUser(user)}
                  >
                    👤 {user}
                  </div>
                ))}
              </div>
            ) : (
              <p>No hay otros usuarios conectados</p>
            )}
          </div>

          {selectedUser && selectedUser !== myUser && (
            <div className="private-message-section">
              <h4>Mensaje privado a: {selectedUser}</h4>
              <div className="message-input">
                <input
                  type="text"
                  value={privateMessage}
                  onChange={(e) => setPrivateMessage(e.target.value)}
                  placeholder="Escribe tu mensaje privado..."
                  onKeyPress={(e) => e.key === 'Enter' && handleSendPrivate()}
                />
                <button onClick={handleSendPrivate}>Enviar</button>
              </div>
            </div>
          )}
        </div>
        
        <div className="modal-footer">
          <button onClick={onClose}>Cerrar</button>
        </div>
      </div>
    </div>
  )
}

export default UsersModal