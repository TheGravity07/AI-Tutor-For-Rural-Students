// src/components/LoadingIndicator.js
import React from 'react';

const LoadingIndicator = () => {
  return (
    <div className="message-wrapper ai">
      <div className="message-bubble loading">
        <div className="message-content">
          <div className="message-avatar">
            <span className="avatar-icon">🤖</span>
          </div>
          <div className="message-text">
            <div className="typing-indicator">
              <div className="typing-dots">
                <span></span>
                <span></span>
                <span></span>
              </div>
              <span className="typing-text">AI is thinking...</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoadingIndicator;
