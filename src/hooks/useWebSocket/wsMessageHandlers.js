// src/hooks/useWebSocket/wsMessageHandlers.js

export const createMessageHandlers = ({
  log,
  setUsers,
  setRooms,
  setCurrentRoom,
  setCurrentUser,
  setStatus,
  refreshRooms,
  currentUser
}) => {

  /**
   * Procesa mensajes del tipo "system"
   */
  const handleSystemMessage = (msg) => {
    log(`[Sistema] ${msg.body}`);

    // --- Usuarios ---
    if (msg.body.startsWith("Usuarios:")) {
      const usersText = msg.body.replace("Usuarios: ", "");
      const usersList = usersText
        .split(", ")
        .filter((u) => u.trim() && u !== "anon" && !u.includes("Usuarios:"));
      setUsers(usersList);
    }

    // --- Salas ---
    else if (
      !msg.body.includes("Usuarios:") &&
      (msg.body.includes("(") || msg.body.includes("No hay salas"))
    ) {
      if (msg.body.includes("No hay salas")) {
        setRooms([]);
        return;
      }

      const lines = msg.body.split("\n").filter(Boolean);
      const roomsList = lines
        .map((line) => {
          const match = line.match(/(.+)\s+\((\d+)\)/);
          if (!match) return null;

          const name = match[1].trim();
          const users = parseInt(match[2]);

          if (users === 0) return null;
          return { name, users };
        })
        .filter(Boolean);

      setRooms(roomsList);
    }

    // --- Unión a sala ---
    else if (msg.body.startsWith("Unido a sala")) {
      const roomName = msg.body.split("Unido a sala ")[1];
      setCurrentRoom(roomName);
      log(`[Sistema] Te uniste a la sala: ${roomName}`);

      setTimeout(() => refreshRooms(), 100);
    }

    // --- Salida de sala ---
    else if (msg.body.startsWith("Saliste de la sala")) {
      setCurrentRoom(null);
      log("[Sistema] Saliste de la sala");
      setTimeout(() => refreshRooms(), 100);
    }

    // --- Otro usuario salió de sala ---
    else if (
      msg.body.includes("salió de la sala") &&
      !msg.body.includes("Saliste")
    ) {
      setTimeout(() => refreshRooms(), 500);
    }

    // --- Otro usuario entró a una sala ---
    else if (
      msg.body.includes("se unió a la sala") &&
      !msg.body.includes("Unido a sala")
    ) {
      setTimeout(() => refreshRooms(), 500);
    }

    // --- Cambio de apodo ---
    else if (msg.body.includes("Apodo cambiado a:")) {
      const newNick = msg.body.split("Apodo cambiado a: ")[1];
      setCurrentUser(newNick);
      setStatus(`Conectado como ${newNick}`);
      log(`[Sistema] Apodo cambiado a: ${newNick}`);
    }
  };

  /**
   * Procesa mensajes de sala
   */
  const handleRoomMessage = (msg) => {
    log(`[${msg.from}@${msg.room}]: ${msg.body}`);
  };

  /**
   * Procesa mensajes privados
   */
  const handlePrivateMessage = (msg) => {
    log(`[Privado de ${msg.from}]: ${msg.body}`);
  };

  /**
   * Procesa mensajes de error
   */
  const handleErrorMessage = (msg) => {
    log(`[Error] ${msg.body}`);
  };

  /**
   * Router principal según tipo
   */
  const handleIncomingMessage = (msg) => {
    switch (msg.type) {
      case "system":
        handleSystemMessage(msg);
        break;
      case "message":
        handleRoomMessage(msg);
        break;
      case "private":
        handlePrivateMessage(msg);
        break;
      case "error":
        handleErrorMessage(msg);
        break;
      default:
        log(`[Tipo desconocido: ${msg.type}]`);
    }
  };

  return handleIncomingMessage;
};
