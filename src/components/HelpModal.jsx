import React from 'react'

const HelpModal = ({ onClose }) => {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Comandos disponibles</h3>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        
        <div className="commands-list">
          <div className="command-item">
            <strong>/nick &lt;nombre&gt;</strong> → Cambiar tu apodo
          </div>
          <div className="command-item">
            <strong>/join &lt;sala&gt;</strong> → Unirse o crear una sala
          </div>
          <div className="command-item">
            <strong>/salas</strong> → Ver salas disponibles
          </div>
          <div className="command-item">
            <strong>/leave</strong> → Salir de la sala actual
          </div>
          <div className="command-item">
            <strong>/msg &lt;usuario&gt; &lt;mensaje&gt;</strong> → Mensaje privado
          </div>
          <div className="command-item">
            <strong>/lista</strong> → Ver usuarios conectados
          </div>
          <div className="command-item">
            <strong>/quit</strong> → Salir del chat
          </div>
        </div>
        
        <div className="test-users">
          <strong>Usuarios de prueba:</strong><br />
          admin / admin123<br />
          usuario1 / pass123<br />
          test / test
        </div>
        
        <div className="modal-footer">
          <button onClick={onClose} className="close-modal-btn">
            Cerrar
          </button>
        </div>
      </div>
    </div>
  )
}

export default HelpModal