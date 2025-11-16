import { useState, useEffect, useRef, useCallback } from "react";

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

  const log = useCallback((message) => {
    const newMessage = {
      id: messageIdCounter.current++,
      text: message,
      timestamp: Date.now(),
    };
    setMessages((prev) => [...prev, newMessage]);
  }, []);

  const clearMessages = useCallback(() => {
    setMessages([]);
  }, []);

  // Función para actualizar la lista de salas manualmente
  const refreshRooms = useCallback(() => {
    console.log("🔄 Solicitando actualización de salas...");
    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify({ type: "command", command: "/salas" }));
      return true;
    } else {
      console.log("❌ No se pudo actualizar: WebSocket no conectado");
      return false;
    }
  }, []);

  const scheduleReconnect = useCallback(() => {
    if (reconnectTimeout.current || isManualDisconnect.current) return;

    log("[Sistema] 🔄 Intentando reconectar en 3 segundos...");
    setStatus("Reconectando...");

    reconnectTimeout.current = setTimeout(() => {
      reconnectTimeout.current = null;
      log("[Sistema] 🔄 Intentando reconectar...");
      connectWS();
    }, 3000);
  }, [log]);

  const connectWS = useCallback(() => {
    if (!token) {
      log("[Error] No hay token para conectar");
      return;
    }

    if (reconnectTimeout.current) {
      clearTimeout(reconnectTimeout.current);
      reconnectTimeout.current = null;
    }

    if (ws.current && ws.current.readyState !== WebSocket.CLOSED) {
      ws.current.close();
    }

    const url = "ws://localhost:4000";

    try {
      ws.current = new WebSocket(url);
      setupWebSocketEvents();
    } catch (error) {
      console.error("Error creando WebSocket:", error);
      log("[Error] No se pudo conectar: " + error.message);
      scheduleReconnect();
    }
  }, [token, log, scheduleReconnect]);

  // Mover setupWebSocketEvents fuera para evitar problemas de dependencias circulares
  const setupWebSocketEvents = useCallback(() => {
    if (!ws.current) return;

    ws.current.onopen = () => {
      console.log("WebSocket conectado exitosamente");
      log("[Sistema] Conectado al servidor WS");
      setStatus(`Conectado como ${currentUser}`);
      setIsConnected(true);
      isManualDisconnect.current = false;

      if (ws.current && ws.current.readyState === WebSocket.OPEN) {
        ws.current.send(JSON.stringify({ type: "auth", token }));
      }
    };

    ws.current.onmessage = (ev) => {
      try {
        const msg = JSON.parse(ev.data);
        console.log("Mensaje recibido del servidor:", msg);

        switch (msg.type) {
          case "system":
            log(`[Sistema] ${msg.body}`);

            // Procesar lista de usuarios - SOLO si es respuesta de /lista
            if (msg.body.startsWith("Usuarios:")) {
              const usersText = msg.body.replace("Usuarios: ", "");
              const usersList = usersText
                .split(", ")
                .filter(
                  (user) =>
                    user.trim() &&
                    user !== "anon" &&
                    !user.includes("Usuarios:")
                );
              setUsers(usersList);
              console.log("👥 Usuarios actualizados:", usersList);
            }

            // Procesar lista de salas - SOLO si es respuesta de /salas
            // Procesar lista de salas - respuesta de /salas
            else if (
              !msg.body.includes("Usuarios:") &&
              (msg.body.includes("(") || msg.body.includes("No hay salas"))
            ) {
              // Caso: no hay salas activas
              if (msg.body.includes("No hay salas")) {
                console.log("🏠 No hay salas activas (lista vacía)");
                setRooms([]);
                return;
              }

              // Caso: listado de salas normal
              const lines = msg.body.split("\n").filter((l) => l.trim());

              const roomsList = lines
                .map((line) => {
                  const match = line.match(/(.+)\s+\((\d+)\)/);
                  if (!match) return null;

                  const name = match[1].trim();
                  const users = parseInt(match[2]);

                  // 🔥 IMPORTANTE: salas vacías NO deben mostrarse
                  if (users === 0) return null;

                  return { name, users };
                })
                .filter(Boolean);

              console.log("🏠 Salas procesadas:", roomsList);
              setRooms(roomsList);
            }

            // Detectar cambio de sala
            else if (msg.body.startsWith("Unido a sala")) {
              const roomName = msg.body.split("Unido a sala ")[1];
              setCurrentRoom(roomName);
              log(`[Sistema] Te uniste a la sala: ${roomName}`);
              // Actualizar lista de salas después de unirse
              setTimeout(() => refreshRooms(), 100);
            } else if (msg.body.startsWith("Saliste de la sala")) {
              setCurrentRoom(null);
              log(`[Sistema] Saliste de la sala`);
              // Actualizar lista de salas después de salir
              setTimeout(() => refreshRooms(), 100);
            }

            // Detectar cuando un usuario sale de una sala - ACTUALIZACIÓN AUTOMÁTICA
            else if (
              msg.body.includes("salió de la sala") &&
              !msg.body.includes("Saliste")
            ) {
              console.log("👤 Usuario salió de sala, actualizando lista...");
              // Actualizar lista de salas después de un breve delay
              setTimeout(() => refreshRooms(), 500);
            }

            // Detectar cuando un usuario se une a una sala - ACTUALIZACIÓN AUTOMÁTICA
            else if (
              msg.body.includes("se unió a la sala") &&
              !msg.body.includes("Unido a sala")
            ) {
              console.log("👤 Usuario se unió a sala, actualizando lista...");
              // Actualizar lista de salas después de un breve delay
              setTimeout(() => refreshRooms(), 500);
            }

            // Detectar cambio de apodo exitoso
            else if (msg.body.includes("Apodo cambiado a:")) {
              const newNick = msg.body.split("Apodo cambiado a: ")[1];
              setCurrentUser(newNick);
              setStatus(`Conectado como ${newNick}`);
              log(`[Sistema] Apodo cambiado a: ${newNick}`);
            }
            break;

          case "message":
            // Mensaje de broadcast en sala
            log(`[${msg.from}@${msg.room}]: ${msg.body}`);
            break;

          case "private":
            // Mensaje privado recibido
            log(`[Privado de ${msg.from}]: ${msg.body}`);
            break;

          case "error":
            log(`[Error] ${msg.body}`);
            break;

          default:
            log(`[Tipo desconocido: ${msg.type}] ${ev.data}`);
        }
      } catch (error) {
        console.error("Error parseando mensaje:", error);
        log("[Raw] " + ev.data);
      }
    };

    ws.current.onclose = (event) => {
      let closeMessage = "[Sistema] Conexión cerrada";
      if (event.code === 1000) {
        closeMessage += " normalmente";
      } else if (event.code === 1006) {
        closeMessage += " abruptamente (error de conexión)";
      } else {
        closeMessage += ` (código: ${event.code})`;
      }

      log(closeMessage);
      setStatus("Desconectado");
      setIsConnected(false);
      setCurrentRoom(null);

      if (!isManualDisconnect.current && event.code !== 1000) {
        scheduleReconnect();
      }
    };

    ws.current.onerror = (error) => {
      console.error("WebSocket error:", error);
      log("[Sistema] Error en la conexión WS");
      setStatus("Error de conexión");
    };
  }, [token, currentUser, log, scheduleReconnect, refreshRooms]); // ← refreshRooms en dependencias

  const sendCommand = useCallback(
    (command) => {
      if (!ws.current || ws.current.readyState !== WebSocket.OPEN) {
        log("[Error] No hay conexión disponible");
        return false;
      }

      try {
        console.log("Enviando comando:", command);

        // Enviar mensajes privados con tipo "private"
        if (command.startsWith("/msg ")) {
          const parts = command.split(" ");
          if (parts.length >= 3) {
            const to = parts[1];
            const body = parts.slice(2).join(" ");

            // Validar que no sea el objeto "Usuarios:"
            if (to.includes("Usuarios:") || to.includes("usuarios:")) {
              log("[Error] Nombre de usuario inválido");
              return false;
            }

            ws.current.send(JSON.stringify({ type: "private", to, body }));
            log(`[Privado a ${to}]: ${body}`); // Mostrar localmente
            return true;
          } else {
            log("[Error] Uso: /msg <usuario> <mensaje>");
            return false;
          }
        }
        // Otros comandos se envían como tipo "command"
        else {
          ws.current.send(JSON.stringify({ type: "command", command }));
          return true;
        }
      } catch (error) {
        log("[Error] No se pudo enviar el comando");
        return false;
      }
    },
    [log]
  );

  const sendMessage = useCallback(
    (text) => {
      if (!ws.current || ws.current.readyState !== WebSocket.OPEN) {
        log("[Error] No hay conexión. Intentando reconectar...");
        return false;
      }

      // Procesar comandos especiales
      if (text.startsWith("/nick ")) {
        return sendCommand(text);
      }

      if (text.startsWith("/join ")) {
        return sendCommand(text);
      }

      if (text === "/leave") {
        return sendCommand(text);
      }

      if (text === "/salas") {
        return sendCommand(text);
      }

      if (text === "/lista") {
        return sendCommand(text);
      }

      if (text.startsWith("/msg ")) {
        return sendCommand(text);
      }

      if (text === "/quit") {
        return sendCommand(text);
      }

      if (text === "/clear") {
        clearMessages();
        return true;
      }

      // Mensaje normal - verificar que estamos en una sala
      if (!currentRoom) {
        log("[Error] No estás en ninguna sala. Usa /join <sala>");
        return false;
      }

      try {
        ws.current.send(JSON.stringify({ type: "message", body: text }));

        // Mostrar mensaje localmente con el usuario actual y sala REAL
        log(`[${currentUser}@${currentRoom}]: ${text}`);

        return true;
      } catch (error) {
        log("[Error] No se pudo enviar el mensaje");
        return false;
      }
    },
    [log, sendCommand, currentUser, currentRoom, clearMessages]
  );

  // Actualizar currentUser cuando myUser cambia (login)
  useEffect(() => {
    if (myUser) {
      setCurrentUser(myUser);
    }
  }, [myUser]);

  useEffect(() => {
    if (token && myUser) {
      connectWS();
    }

    return () => {
      if (ws.current) {
        isManualDisconnect.current = true;
        ws.current.close();
      }
      if (reconnectTimeout.current) {
        clearTimeout(reconnectTimeout.current);
      }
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
