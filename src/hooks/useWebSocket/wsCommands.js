// src/hooks/useWebSocket/wsCommands.js

export const createCommandHandlers = ({
  ws,
  log,
  currentRoom,
  currentUser,
  clearMessages
}) => {

  const sendRaw = (obj) => {
    if (!ws.current || ws.current.readyState !== WebSocket.OPEN) {
      log("[Error] No hay conexión disponible");
      return false;
    }
    ws.current.send(JSON.stringify(obj));
    return true;
  };

  /**
   * Enviar comando /msg usuario texto
   */
  const sendPrivateMessage = (command) => {
    const parts = command.split(" ");
    if (parts.length < 3) {
      log("[Error] Uso: /msg <usuario> <mensaje>");
      return false;
    }

    const to = parts[1];
    const body = parts.slice(2).join(" ");

    sendRaw({ type: "private", to, body });
    log(`[Privado a ${to}]: ${body}`);
    return true;
  };

  /**
   * Enviar comando general
   */
  const sendCommand = (command) => {
    if (command.startsWith("/msg ")) return sendPrivateMessage(command);

    return sendRaw({ type: "command", command });
  };

  /**
   * Enviar mensaje normal
   */
  const sendMessage = (text) => {
    if (text.startsWith("/")) return sendCommand(text);

    if (!currentRoom) {
      log("[Error] No estás en ninguna sala. Usa /join <sala>");
      return false;
    }

    sendRaw({ type: "message", body: text });

    log(`[${currentUser}@${currentRoom}]: ${text}`);
    return true;
  };

  return { sendCommand, sendMessage };
};
