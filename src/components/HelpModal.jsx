import React from "react";
import "bootstrap/dist/css/bootstrap.min.css";

const HelpModal = ({ onClose }) => {
  return (
    <div
      className="modal fade show"
      style={{ display: "block", backgroundColor: "rgba(0,0,0,0.5)" }}
      onClick={onClose}
    >
      <div
        className="modal-dialog modal-dialog-centered"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-content">
          {/* HEADER */}
          <div className="modal-header">
            <h5 className="modal-title">Comandos disponibles</h5>
            <button
              type="button"
              className="btn-close"
              onClick={onClose}
            ></button>
          </div>

          {/* BODY */}
          <div className="modal-body">
            {/* Lista de comandos */}
            <div className="list-group mb-3">
              <div className="list-group-item">
                <strong>/nick &lt;nombre&gt;</strong> → Cambiar tu apodo
              </div>
              <div className="list-group-item">
                <strong>/join &lt;sala&gt;</strong> → Unirse o crear una sala
              </div>
              <div className="list-group-item">
                <strong>/salas</strong> → Ver salas disponibles
              </div>
              <div classname="list-group-item">
                <strong>/leave</strong> → Salir de la sala actual
              </div>
              <div className="list-group-item">
                <strong>/msg &lt;usuario&gt; &lt;mensaje&gt;</strong> → Mensaje
                privado
              </div>
              <div className="list-group-item">
                <strong>/lista</strong> → Ver usuarios conectados
              </div>
              <div className="list-group-item">
                <strong>/quit</strong> → Salir del chat
              </div>
            </div>

            {/* Usuarios de prueba */}
            <div className="alert alert-secondary">
              <strong>Usuarios de prueba:</strong>
              <br /> admin / admin123
              <br /> usuario1 / pass123
              <br /> test / test
            </div>
          </div>

          {/* FOOTER */}
          <div className="modal-footer">
            <button className="btn btn-primary" onClick={onClose}>
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HelpModal;
