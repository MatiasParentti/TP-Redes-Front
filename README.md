# TP-Redes-Front

Frontend React + Vite para el chat multiusuario.

## Run (development)

```powershell
npm install
npm run dev
```

El frontend usa `vite` y proxys definidos en `vite.config.js` para `/login`, `/token/verify` y `/ws` hacia `http://localhost:4000`.

## Encriptación de mensajes (nota)

- El frontend cifra los mensajes de chat antes de enviarlos al servidor usando AES (CryptoJS). Los bodies cifrados llevan el prefijo `ENC:` y la passphrase por defecto es `localStorage.chatToken` (si existe) o `clave-secreta-256bits`.
- El login ya realiza cifrado AES de las credenciales (`encryptedUser`, `encryptedPassword`) con la clave `clave-secreta-256bits` para interoperar con el backend.
 - El frontend cifra los mensajes de chat antes de enviarlos al servidor usando AES (CryptoJS). Los bodies cifrados llevan el prefijo `ENC:` y la passphrase por defecto es `localStorage.chatToken` (si existe) o `clave-secreta-256bits`.
 - Cuando se envía un mensaje, el frontend ahora incluye en el payload:
	 - `body`: el ciphertext (prefijado `ENC:`)
	 - `messageHash`: SHA-256 hex del texto en claro (para que el backend lo guarde para comparaciones)
	 - `plain`: (solo local) el texto en claro se envía en el objeto que el hook usa para actualizar la UI; la UI mostrará siempre el texto en claro.

## Logs y debugging

- El backend escribe logs estructurados en `TP-Redes-back/server/logs/` (JSON) y la UI muestra el historial en la interfaz de chat.
- Para depurar frames WebSocket usa DevTools -> Network -> WS frames o añade `console.log` temporalmente en `src/hooks/useWebSocket/wsConnection.js`.

## Notas

- Mensajes y textos de sistema están en español; mantener los literales que parsea el frontend (`Usuarios:`, `Unido a sala`, `Apodo cambiado a:`) si haces cambios en el servidor.

*** End of README
