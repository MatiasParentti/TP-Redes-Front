import CryptoJS from "crypto-js";

export const createMessageHandlers = ({
  log,
  setUsers,
  setRooms,
  setCurrentRoom,
  setCurrentUser,
  setStatus,
  refreshRooms,
  currentUser,
}) => {

  const getPassphrase = () => {
    try {
      const token = localStorage.getItem("chatToken");
      return token || "clave-secreta-256bits";
    } catch (e) {
      return "clave-secreta-256bits";
    }
  };

  const tryDecrypt = (body) => {
    if (!body || typeof body !== "string") return body;
    // Accept both prefixed ciphertext (`ENC:<base64>`) and raw CryptoJS ciphertext
    const cipher = body.startsWith("ENC:") ? body.slice(4) : body;
    try {
      const bytes = CryptoJS.AES.decrypt(cipher, getPassphrase());
      const decrypted = bytes.toString(CryptoJS.enc.Utf8);
      // CryptoJS returns empty string on failed decrypt; only return if non-empty
      return decrypted && decrypted.length > 0 ? decrypted : body;
    } catch (e) {
      return body;
    }
  };

  //mensajes de tipo Sistema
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

 //mensajes de sala
  const handleRoomMessage = (msg) => {
    const decrypted = tryDecrypt(msg.body);

    // If decryption didn't change the body and it looks encrypted, avoid showing ciphertext or hash
    let display = decrypted;
    if (typeof decrypted === "string" && decrypted === msg.body && msg.body && msg.body.startsWith("ENC:")) {
      // Prefer any plaintext provided by the client (unlikely), otherwise show a placeholder
      display = msg.plain || "[Mensaje cifrado]";
    }

    log(`[${msg.from}@${msg.room}]: ${display}`);
  };

  //mensajes privados
  const handlePrivateMessage = (msg) => {
    const decrypted = tryDecrypt(msg.body);

    let display = decrypted;
    if (typeof decrypted === "string" && decrypted === msg.body && msg.body && msg.body.startsWith("ENC:")) {
      display = msg.plain || "[Mensaje cifrado]";
    }

    log(`[Privado de ${msg.from}]: ${display}`);
  };

 //mensajes de error
  const handleErrorMessage = (msg) => {
    log(`[Error] ${msg.body}`);
  };

  //rutear segun tipo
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
