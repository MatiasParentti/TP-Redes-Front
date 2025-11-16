import React, { useEffect, useRef } from 'react'

const MessagesList = ({ messages }) => {
  const messagesEndRef = useRef(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  return (
    <div className="messages">
      {messages.map(message => (
        <div key={message.id} className="message">
          {message.text}
        </div>
      ))}
      <div ref={messagesEndRef} />
    </div>
  )
}

export default MessagesList