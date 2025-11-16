import React, { useState, useEffect } from "react";

const RoomsModal = ({
  rooms,
  onClose,
  onJoinRoom,
  onCreateRoom,
  refreshRooms,
}) => {
  const [newRoom, setNewRoom] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);

  const safeRooms = Array.isArray(rooms) ? rooms : [];

  useEffect(() => {
    refreshRooms?.();
  }, []);

  const handleRefresh = () => {
    if (isRefreshing) return;

    setIsRefreshing(true);
    refreshRooms?.();
    setTimeout(() => setIsRefreshing(false), 400);
  };

  return (
    <div className="modal fade show d-block" tabIndex="-1" role="dialog" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
      <div className="modal-dialog modal-lg" role="document">
        <div className="modal-content">

          <div className="modal-header">
            <h5 className="modal-title">Salas de Chat</h5>
          
          </div>

          <div className="modal-body">
            <h6>Salas activas ({safeRooms.length})</h6>

    
            <div className="list-group mb-3">
              {safeRooms.length > 0 ? (
                safeRooms.map((room) => (
                  <div
                    className="list-group-item d-flex justify-content-between align-items-center"
                    key={room.name}
                  >
                    <div>
                      <strong>🏠 {room.name}</strong>
                      <div className="text-muted small">
                        {room.users} usuarios
                      </div>
                    </div>

                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => onJoinRoom(room.name)}
                    >
                      Unirse
                    </button>
                  </div>
                ))
              ) : (
                <p className="text-muted">No hay salas activas.</p>
              )}
            </div>

          
            <h6>Crear nueva sala</h6>

            <div className="input-group">
              <input
                value={newRoom}
                onChange={(e) => setNewRoom(e.target.value)}
                className="form-control"
                placeholder="Nombre nueva sala..."
              />
              <button
                className="btn btn-success"
                onClick={() => newRoom.trim() && onCreateRoom(newRoom.trim())}
              >
                Crear
              </button>
            </div>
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

export default RoomsModal;