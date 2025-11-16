import { useState, useEffect, useRef, useCallback } from "react";
import { createWebSocketConnection } from "./wsConnection";
import { createMessageHandlers } from "./wsMessageHandlers";
import { createCommandHandlers } from "./wsCommands";

export const useWebSocket = (token, myUser) => {
  const [messages, setMessages] = useState([]);
  const [isConnected, setIsConnected] = useState(false);
  const [status, setStatus] = useState("Desconectado");
  const [users, setUsers] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [currentUser, setCurrentUser] = useState(myUser);
  const [currentRoom, setCurrentRoom] = useState(null);

  const ws = useRef(null);
  const reconnectTimeout = useRef(null);
  const isManualDisconnect = useRef(false);
  const messageIdCounter = useRef(0);

  //mensaje historial
  const log = useCallback((text) => {
    const newMsg = {
      id: messageIdCounter.current++,
      text,
      timestamp: Date.now(),
    };
    setMessages((prev) => [...prev, newMsg]);
  }, []);

  const clearMessages = useCallback(() => setMessages([]), []);

  //refrescar sala
  const refreshRooms = useCallback(() => {
    if (ws.current?.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify({ type: "command", command: "/salas" }));
      return true;
    }
    return false;
  }, []);

  //reconexion automatica
  const scheduleReconnect = useCallback(() => {
    if (reconnectTimeout.current || isManualDisconnect.current) return;

    log("[Sistema] Reconectando en 3 segundos...");
    setStatus("Reconectando...");

    reconnectTimeout.current = setTimeout(() => {
      reconnectTimeout.current = null;
      log("[Sistema] Intentando reconectar...");
      connectWS();
    }, 3000);
  }, [log]);

  //manejador de mensajes
  const handleIncomingMessage = createMessageHandlers({
    log,
    setUsers,
    setRooms,
    setCurrentRoom,
    setCurrentUser,
    setStatus,
    refreshRooms,
    currentUser,
  });

  //logica de comandos
  const { sendCommand, sendMessage } = createCommandHandlers({
    ws,
    log,
    currentRoom,
    currentUser,
    clearMessages,
  });

  //funcion de conexion
  const connectWS = useCallback(
    createWebSocketConnection({
      ws,
      token,
      log,
      setStatus,
      setIsConnected,
      setCurrentRoom,
      scheduleReconnect,
      handleIncomingMessage,
      isManualDisconnect,
      reconnectTimeout,
    }),
    [token]
  );

  //sincronizar usuario
  useEffect(() => {
    if (myUser) setCurrentUser(myUser);
  }, [myUser]);

  //conectar webSocket
  useEffect(() => {
    if (token && myUser) connectWS();

    return () => {
      if (ws.current) {
        isManualDisconnect.current = true;
        ws.current.close();
      }
      if (reconnectTimeout.current) clearTimeout(reconnectTimeout.current);
    };
  }, [token, myUser, connectWS]);

  return {
    messages,
    isConnected,
    status,
    users,
    rooms,
    currentUser,
    currentRoom,
    log,
    sendCommand,
    sendMessage,
    clearMessages,
    refreshRooms,
  };
};
