import CryptoJS from "crypto-js";

export const createCommandHandlers = ({
  ws,
  log,
  currentRoom,
  currentUser,
  clearMessages,
}) => {
  const getSecretKey = () => {
    return "clave-secreta-256bits"; 
  };

  const encryptText = (text) => {
    const secretKey = getSecretKey();
    try {
      const cipher = CryptoJS.AES.encrypt(text, secretKey).toString();
      return `ENC:${cipher}`;
    } catch (e) {
      log("[Error] Encriptación fallida");
      return text;
    }
  };

  const sendRaw = (obj) => {
    if (!ws.current || ws.current.readyState !== WebSocket.OPEN) {
      log("[Error] No hay conexión disponible");
      return false;
    }
    ws.current.send(JSON.stringify(obj));
    return true;
  };

  
  //mensaje privado
  const sendPrivateMessage = (command) => {
    const parts = command.split(" ");
    if (parts.length < 3) {
      log("[Error] Uso: /msg <usuario> <mensaje>");
      return false;
    }

    const to = parts[1];
    const body = parts.slice(2).join(" ");
    const enc = encryptText(body);
    const msgHash = CryptoJS.SHA256(body).toString(CryptoJS.enc.Hex);

    sendRaw({ type: "private", to, body: enc, messageHash: msgHash });
    log(`[Privado a ${to}]: ${body}`);
    return true;
  };

  //comando general
  const sendCommand = (command) => {
    
    if (typeof command === "string") {
      if (command.startsWith("/msg ")) return sendPrivateMessage(command);
      return sendRaw({ type: "command", command });
    }

    if (
      command &&
      typeof command === "object" &&
      typeof command.command === "string"
    ) {
      if (command.command.startsWith("/msg "))
        return sendPrivateMessage(command.command);
      return sendRaw({ type: "command", command: command.command });
    }

    log("[Error] Comando inválido");
    return false;
  };

  //mensaje normal
  const sendMessage = (textOrObj) => {
    
    if (textOrObj && typeof textOrObj === "object") {
      const body = textOrObj.body;

      if (typeof body !== "string") {
        log("[Error] Mensaje inválido");
        return false;
      }

      
      if (body.startsWith("/")) return sendCommand(body);

      if (!currentRoom) {
        log("[Error] No estás en ninguna sala. Usa /join <sala>");
        return false;
      }

      const bodyToSend = textOrObj.encrypted ? body : encryptText(body);
      const msgHash =
        textOrObj.hash ||
        (textOrObj.plain
          ? CryptoJS.SHA256(textOrObj.plain).toString(CryptoJS.enc.Hex)
          : null);

      
      const payload = { type: "message", body: bodyToSend };
      if (msgHash) payload.messageHash = msgHash;

      sendRaw(payload);

     
      const uiText = textOrObj.plain || body;
      log(`[${currentUser}@${currentRoom}]: ${uiText}`);
      return true;
    }

    
    if (typeof textOrObj === "string") {
      const text = textOrObj;
      if (text.startsWith("/")) return sendCommand(text);

      if (!currentRoom) {
        log("[Error] No estás en ninguna sala. Usa /join <sala>");
        return false;
      }

      const enc = encryptText(text);

      const msgHash = CryptoJS.SHA256(text).toString(CryptoJS.enc.Hex);
      sendRaw({ type: "message", body: enc, messageHash: msgHash });

      log(`[${currentUser}@${currentRoom}]: ${text}`);
      return true;
    }

    log("[Error] Mensaje inválido");
    return false;
  };

  return { sendCommand, sendMessage };
};
