import React, { useEffect, useRef } from "react";

const MessagesList = ({ messages }) => {
  const bottomRef = useRef(null);

  // Autoscroll mensajes nuevos
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div
      className="border rounded p-3 mb-3 bg-white"
      style={{ height: "300px", overflowY: "auto" }}
    >
      {messages.map((msg, idx) => (
        <div key={idx} className={`mb-2 ${msg.type || ""}`}>
          {msg.user && <strong>{msg.user}: </strong>}
          <span>{msg.text}</span>
        </div>
      ))}

      <div ref={bottomRef} />
    </div>
  );
};

export default MessagesList;
