import React, { useEffect, useRef } from "react";

/**
 * MessagesList
 * Muestra la lista de mensajes + autoscroll automático
 */
const MessagesList = ({ messages }) => {
  const bottomRef = useRef(null);

  // Autoscroll cuando llegan mensajes nuevos
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="messages-container">
      {messages.map((msg, idx) => (
        <div key={idx} className={`message-item ${msg.type || ""}`}>
          {msg.user && <strong>{msg.user}: </strong>}
          <span>{msg.text}</span>
        </div>
      ))}

      <div ref={bottomRef} />
    </div>
  );
};

export default MessagesList;
