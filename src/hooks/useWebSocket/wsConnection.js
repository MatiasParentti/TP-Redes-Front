// src/hooks/useWebSocket/wsConnection.js

export const createWebSocketConnection = ({
  ws,
  token,
  log,
  setStatus,
  setIsConnected,
  setCurrentRoom,
  scheduleReconnect,
  handleIncomingMessage,
  isManualDisconnect,
  reconnectTimeout
}) => {
  const connect = (url = "ws://localhost:4000") => {
    try {
      ws.current = new WebSocket(url);

      ws.current.onopen = () => {
        log("[Sistema] Conectado al servidor WS");
        setStatus("Conectado");
        setIsConnected(true);
        isManualDisconnect.current = false;

        ws.current.send(JSON.stringify({ type: "auth", token }));
      };

      ws.current.onmessage = (evt) => {
        try {
          const msg = JSON.parse(evt.data);
          handleIncomingMessage(msg);
        } catch (err) {
          console.error("Error parseando mensaje:", err);
          log("[Raw] " + evt.data);
        }
      };

      ws.current.onerror = () => {
        log("[Sistema] Error en la conexión WS");
        setStatus("Error de conexión");
      };

      ws.current.onclose = (event) => {
        let closeMessage = "[Sistema] Conexión cerrada";

        if (event.code === 1000) closeMessage += " normalmente";
        else if (event.code === 1006) closeMessage += " abruptamente";
        else closeMessage += ` (código: ${event.code})`;

        log(closeMessage);

        setStatus("Desconectado");
        setIsConnected(false);
        setCurrentRoom(null);

        if (!isManualDisconnect.current && event.code !== 1000) {
          scheduleReconnect();
        }
      };
    } catch (error) {
      console.error("Error creando WebSocket:", error);
      log("[Error] No se pudo conectar: " + error.message);
      scheduleReconnect();
    }
  };

  return connect;
};
