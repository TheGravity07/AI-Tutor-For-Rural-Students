// src/components/ChatInterface.js
import React, { useState, useRef, useEffect } from 'react';
import MessageBubble from './MessageBubble';
import LoadingIndicator from './LoadingIndicator';
import '../styles/ChatInterface.css';

const ChatInterface = ({ darkMode }) => {
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "Hello! I'm your AI-powered tutor. Ask me anything you'd like to learn about!",
      sender: 'ai',
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Focus input after loading completes
  useEffect(() => {
    if (!isLoading && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isLoading]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!inputValue.trim() || isLoading) return;

    const userMessage = {
      id: Date.now(),
      text: inputValue,
      sender: 'user',
      timestamp: new Date()
    };

    // Add user message immediately
    setMessages(prev => [...prev, userMessage]);
    const currentQuestion = inputValue;
    setInputValue('');
    setIsLoading(true);

    try {
      // Make API call to backend
      const response = await fetch('http://localhost:5000/ask', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ question: currentQuestion })
      });
      
      const data = await response.json();
      
      if (response.ok && data.success) {
        // Success - add AI response
        const aiResponse = {
          id: Date.now() + 1,
          text: data.answer,
          sender: 'ai',
          timestamp: new Date()
        };
        setMessages(prev => [...prev, aiResponse]);
      } else {
        // Error response from server
        const errorResponse = {
          id: Date.now() + 1,
          text: `I apologize, but I encountered an issue: ${data.message || 'Unknown error occurred'}. Please try asking your question again.`,
          sender: 'ai',
          timestamp: new Date()
        };
        setMessages(prev => [...prev, errorResponse]);
      }
      
    } catch (error) {
      console.error('Network error:', error);
      
      // Network or connection error
      const errorResponse = {
        id: Date.now() + 1,
        text: "I'm having trouble connecting to my knowledge base right now. Please check your internet connection and try again. If the problem persists, the server might be temporarily unavailable.",
        sender: 'ai',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorResponse]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const resetConversation = async () => {
    try {
      const response = await fetch('http://localhost:5000/reset', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        }
      });

      if (response.ok) {
        setMessages([
          {
            id: Date.now(),
            text: "Hello! I'm your AI-powered tutor. Ask me anything you'd like to learn about!",
            sender: 'ai',
            timestamp: new Date()
          }
        ]);
      }
    } catch (error) {
      console.error('Error resetting conversation:', error);
    }
  };

  return (
    <div className="chat-interface">
      <div className="chat-header">
        <div className="chat-controls">
          <button 
            className="reset-button"
            onClick={resetConversation}
            title="Start a new conversation"
          >
            🔄 New Chat
          </button>
        </div>
      </div>

      <div className="messages-container">
        {messages.map((message) => (
          <MessageBubble key={message.id} message={message} />
        ))}
        {isLoading && <LoadingIndicator />}
        <div ref={messagesEndRef} />
      </div>
      
      <form className="input-form" onSubmit={handleSubmit}>
        <div className="input-container">
          <textarea
            ref={inputRef}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask me anything..."
            className="message-input"
            disabled={isLoading}
            rows="1"
            style={{
              resize: 'none',
              overflow: 'hidden',
              minHeight: '50px',
              maxHeight: '120px'
            }}
            onInput={(e) => {
              // Auto-resize textarea
              e.target.style.height = 'auto';
              e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px';
            }}
          />
          <button 
            type="submit" 
            className="send-button"
            disabled={!inputValue.trim() || isLoading}
            title="Send message (Enter)"
          >
            <span className="send-icon">➤</span>
          </button>
        </div>
        <div className="input-hint">
          Press Enter to send, Shift + Enter for new line
        </div>
      </form>
    </div>
  );
};

export default ChatInterface;
