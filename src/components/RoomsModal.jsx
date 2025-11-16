import React, { useState, useEffect } from "react";

const RoomsModal = ({ rooms, onClose, onJoinRoom, onCreateRoom, refreshRooms }) => {
  const [newRoomName, setNewRoomName] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);

  const safeRooms = Array.isArray(rooms) ? rooms : [];

  // Refrescar SOLO cuando se abre el modal
  useEffect(() => {
    refreshRooms?.();
  }, []); // ← NO depende de rooms ni refreshRooms

  const handleRefresh = () => {
    if (isRefreshing) return;
    setIsRefreshing(true);

    refreshRooms?.();

    setTimeout(() => setIsRefreshing(false), 400);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content large" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Salas de Chat</h3>

          <button className="btn-refresh" onClick={handleRefresh}>
            {isRefreshing ? "🔄 Actualizando..." : "🔄 Actualizar"}
          </button>

          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          <h4>Salas activas ({safeRooms.length})</h4>

          {safeRooms.length > 0 ? (
            <div className="rooms-grid">
              {safeRooms.map((room) => (
                <div key={room.name} className="room-item">
                  <strong>🏠 {room.name}</strong>
                  <span>{room.users} usuarios</span>
                  <button onClick={() => onJoinRoom(room.name)}>
                    Unirse
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p>No hay salas activas</p>
          )}

          <div className="create-room-section">
            <input
              value={newRoomName}
              onChange={(e) => setNewRoomName(e.target.value)}
              placeholder="Nombre nueva sala..."
            />
            <button onClick={() => newRoomName && onCreateRoom(newRoomName)}>
              Crear
            </button>
          </div>
        </div>

        <div className="modal-footer">
          <button onClick={onClose}>Cerrar</button>
        </div>
      </div>
    </div>
  );
};

export default RoomsModal;
