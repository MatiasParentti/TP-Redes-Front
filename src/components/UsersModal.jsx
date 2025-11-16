import React, { useState } from "react";

const UsersModal = ({ users, myUser, onClose, onSendPrivateMessage }) => {
  const [selectedUser, setSelectedUser] = useState("");
  const [privateMessage, setPrivateMessage] = useState("");

  const otherUsers = users.filter(
    (u) =>
      u !== myUser && u.trim() !== "" && !u.toLowerCase().includes("usuarios:")
  );

  const handleSendPrivate = () => {
    if (!selectedUser || !privateMessage.trim()) return;

    onSendPrivateMessage(selectedUser, privateMessage.trim());
    setPrivateMessage("");
  };

  return (
    <div
      className="modal fade show d-block"
      tabIndex="-1"
      role="dialog"
      style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
    >
      <div className="modal-dialog modal-lg" role="document">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">Usuarios Conectados</h5>
            <button className="btn-close" onClick={onClose}></button>
          </div>

          <div className="modal-body">
            <p className="mb-2">
              <strong>Tú:</strong> {myUser}
            </p>

            <h6>Otros usuarios ({otherUsers.length})</h6>

          
            {otherUsers.length > 0 ? (
              <div className="list-group mb-3">
                {otherUsers.map((user) => (
                  <button
                    key={user}
                    className={`list-group-item list-group-item-action ${
                      selectedUser === user ? "active" : ""
                    }`}
                    onClick={() => setSelectedUser(user)}
                  >
                    👤 {user}
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-muted">No hay otros usuarios conectados.</p>
            )}

            
            {selectedUser && (
              <>
                <h6>Mensaje privado a {selectedUser}</h6>

                <div className="input-group mt-2">
                  <input
                    type="text"
                    className="form-control"
                    value={privateMessage}
                    onChange={(e) => setPrivateMessage(e.target.value)}
                    placeholder="Escribe el mensaje..."
                  />
                  <button
                    className="btn btn-primary"
                    onClick={handleSendPrivate}
                  >
                    Enviar
                  </button>
                </div>
              </>
            )}
          </div>

          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={onClose}>
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UsersModal;
