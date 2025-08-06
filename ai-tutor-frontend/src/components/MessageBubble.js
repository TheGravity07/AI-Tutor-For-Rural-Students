// src/components/MessageBubble.js
import React from 'react';
import '../styles/MessageBubble.css';

const MessageBubble = ({ message }) => {
  const formatTime = (timestamp) => {
    return timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className={`message-wrapper ${message.sender}`}>
      <div className="message-bubble">
        <div className="message-content">
          {message.sender === 'ai' && (
            <div className="message-avatar">
              <span className="avatar-icon">🤖</span>
            </div>
          )}
          <div className="message-text">
            <p>{message.text}</p>
            <span className="message-time">{formatTime(message.timestamp)}</span>
          </div>
          {message.sender === 'user' && (
            <div className="message-avatar">
              <span className="avatar-icon">👤</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;
