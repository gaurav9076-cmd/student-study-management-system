import React, { useState, useEffect, useRef } from 'react';
import aiChatService from '../services/aiChatService';

const AITutor = ({ user }) => {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const subjects = [
    'Mathematics', 'Physics', 'Chemistry', 'Biology', 
    'History', 'English', 'Computer Science', 'General'
  ];

  useEffect(() => {
    // Add welcome message
    setMessages([{
      id: 'welcome',
      type: 'ai',
      content: `Hello ${user?.name || 'there'}! 👋 I'm StudyMate AI, your personal tutor. I'm here to help you with your studies!

You can:
• Ask me any subject-related question
• Get explanations on complex topics
• Request study tips and strategies
• Practice problem-solving together

Select a subject above or just start asking questions!`,
      timestamp: new Date()
    }]);
    loadSuggestions();
  }, [user]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadSuggestions = async (subject = '') => {
    try {
      const response = await aiChatService.getSuggestions(subject);
      setSuggestions(response.suggestions || []);
    } catch (error) {
      console.error('Failed to load suggestions:', error);
    }
  };

  const handleSubjectChange = (subject) => {
    setSelectedSubject(subject);
    loadSuggestions(subject);
    setShowSuggestions(true);
  };

  const handleSendMessage = async (message = inputMessage) => {
    if (!message.trim() || isLoading) return;

    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: message,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);
    setShowSuggestions(false);

    try {
      const response = await aiChatService.sendMessage(message, selectedSubject);
      
      const aiMessage = {
        id: Date.now() + 1,
        type: 'ai',
        content: response.message,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      const errorMessage = {
        id: Date.now() + 1,
        type: 'error',
        content: error.error || 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleSuggestionClick = (suggestion) => {
    handleSendMessage(suggestion);
  };

  const handleClearChat = async () => {
    try {
      await aiChatService.clearHistory();
      setMessages([{
        id: 'cleared',
        type: 'ai',
        content: 'Chat history cleared! How can I help you today?',
        timestamp: new Date()
      }]);
      setShowSuggestions(true);
    } catch (error) {
      console.error('Failed to clear chat:', error);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatMessage = (content) => {
    // Simple markdown-like formatting
    return content
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/`(.*?)`/g, '<code>$1</code>')
      .replace(/\n/g, '<br/>');
  };

  return (
    <div className="container-fluid" style={{ height: 'calc(100vh - 70px)', padding: 0 }}>
      <style>{`
        .ai-tutor-container {
          display: flex;
          height: 100%;
          background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
        }
        .chat-sidebar {
          width: 280px;
          background: white;
          border-right: 1px solid #e5e7eb;
          padding: 1.5rem;
          display: flex;
          flex-direction: column;
        }
        .chat-main {
          flex: 1;
          display: flex;
          flex-direction: column;
          max-width: 900px;
          margin: 0 auto;
          padding: 1rem;
        }
        .chat-header {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 1rem 1.5rem;
          border-radius: 1rem 1rem 0 0;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .chat-messages {
          flex: 1;
          overflow-y: auto;
          padding: 1.5rem;
          background: white;
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }
        .message {
          max-width: 80%;
          padding: 1rem 1.25rem;
          border-radius: 1rem;
          animation: fadeIn 0.3s ease;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .message.user {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          margin-left: auto;
          border-bottom-right-radius: 0.25rem;
        }
        .message.ai {
          background: #f3f4f6;
          color: #1f2937;
          margin-right: auto;
          border-bottom-left-radius: 0.25rem;
        }
        .message.error {
          background: #fee2e2;
          color: #dc2626;
          margin-right: auto;
          border: 1px solid #fca5a5;
        }
        .message code {
          background: rgba(0,0,0,0.1);
          padding: 0.125rem 0.375rem;
          border-radius: 0.25rem;
          font-family: monospace;
        }
        .chat-input-container {
          padding: 1rem 1.5rem;
          background: white;
          border-radius: 0 0 1rem 1rem;
          border-top: 1px solid #e5e7eb;
        }
        .chat-input-wrapper {
          display: flex;
          gap: 0.75rem;
          align-items: flex-end;
        }
        .chat-input {
          flex: 1;
          border: 2px solid #e5e7eb;
          border-radius: 1.5rem;
          padding: 0.75rem 1.25rem;
          font-size: 1rem;
          resize: none;
          outline: none;
          transition: border-color 0.2s;
          max-height: 120px;
        }
        .chat-input:focus {
          border-color: #667eea;
        }
        .send-btn {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border: none;
          border-radius: 50%;
          width: 48px;
          height: 48px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: transform 0.2s, box-shadow 0.2s;
        }
        .send-btn:hover:not(:disabled) {
          transform: scale(1.05);
          box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
        }
        .send-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        .subject-chip {
          display: inline-block;
          padding: 0.5rem 1rem;
          margin: 0.25rem;
          border-radius: 2rem;
          font-size: 0.875rem;
          cursor: pointer;
          transition: all 0.2s;
          border: 2px solid #e5e7eb;
          background: white;
        }
        .subject-chip:hover {
          border-color: #667eea;
          background: #f5f3ff;
        }
        .subject-chip.active {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border-color: transparent;
        }
        .suggestion-btn {
          display: block;
          width: 100%;
          text-align: left;
          padding: 0.75rem 1rem;
          margin-bottom: 0.5rem;
          background: #f9fafb;
          border: 1px solid #e5e7eb;
          border-radius: 0.75rem;
          cursor: pointer;
          transition: all 0.2s;
          font-size: 0.9rem;
          color: #374151;
        }
        .suggestion-btn:hover {
          background: #f3f4f6;
          border-color: #667eea;
          transform: translateX(4px);
        }
        .typing-indicator {
          display: flex;
          gap: 4px;
          padding: 1rem;
          background: #f3f4f6;
          border-radius: 1rem;
          width: fit-content;
        }
        .typing-dot {
          width: 8px;
          height: 8px;
          background: #9ca3af;
          border-radius: 50%;
          animation: bounce 1.4s infinite ease-in-out;
        }
        .typing-dot:nth-child(1) { animation-delay: -0.32s; }
        .typing-dot:nth-child(2) { animation-delay: -0.16s; }
        @keyframes bounce {
          0%, 80%, 100% { transform: scale(0); }
          40% { transform: scale(1); }
        }
        .ai-avatar {
          width: 40px;
          height: 40px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-size: 1.25rem;
          margin-right: 0.75rem;
        }
        .sidebar-section {
          margin-bottom: 1.5rem;
        }
        .sidebar-title {
          font-weight: 600;
          color: #374151;
          margin-bottom: 0.75rem;
          font-size: 0.875rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        @media (max-width: 768px) {
          .chat-sidebar {
            display: none;
          }
          .chat-main {
            padding: 0.5rem;
          }
          .message {
            max-width: 90%;
          }
        }
      `}</style>

      <div className="ai-tutor-container">
        {/* Sidebar */}
        <div className="chat-sidebar">
          <div className="sidebar-section">
            <div className="d-flex align-items-center mb-3">
              <div className="ai-avatar">🤖</div>
              <div>
                <h5 className="mb-0">StudyMate AI</h5>
                <small className="text-muted">Your AI Tutor</small>
              </div>
            </div>
          </div>

          <div className="sidebar-section">
            <div className="sidebar-title">Select Subject</div>
            <div className="d-flex flex-wrap">
              {subjects.map(subject => (
                <span
                  key={subject}
                  className={`subject-chip ${selectedSubject === subject ? 'active' : ''}`}
                  onClick={() => handleSubjectChange(subject)}
                >
                  {subject}
                </span>
              ))}
            </div>
          </div>

          {showSuggestions && suggestions.length > 0 && (
            <div className="sidebar-section">
              <div className="sidebar-title">Try asking</div>
              {suggestions.map((suggestion, idx) => (
                <button
                  key={idx}
                  className="suggestion-btn"
                  onClick={() => handleSuggestionClick(suggestion)}
                >
                  💡 {suggestion}
                </button>
              ))}
            </div>
          )}

          <div className="mt-auto">
            <button 
              className="btn btn-outline-secondary w-100"
              onClick={handleClearChat}
            >
              🗑️ Clear Chat
            </button>
          </div>
        </div>

        {/* Main Chat Area */}
        <div className="chat-main">
          <div className="chat-header">
            <div className="d-flex align-items-center">
              <span className="me-2" style={{ fontSize: '1.5rem' }}>🎓</span>
              <div>
                <h5 className="mb-0">AI Tutor</h5>
                <small style={{ opacity: 0.8 }}>
                  {selectedSubject ? `Helping with ${selectedSubject}` : 'Ask me anything!'}
                </small>
              </div>
            </div>
            <div className="d-flex align-items-center gap-2">
              <span className="badge bg-light text-dark">
                Powered by GPT
              </span>
            </div>
          </div>

          <div className="chat-messages">
            {messages.map(message => (
              <div key={message.id} className={`message ${message.type}`}>
                <div 
                  dangerouslySetInnerHTML={{ 
                    __html: formatMessage(message.content) 
                  }} 
                />
                <small style={{ 
                  opacity: 0.6, 
                  fontSize: '0.75rem',
                  display: 'block',
                  marginTop: '0.5rem'
                }}>
                  {message.timestamp.toLocaleTimeString([], { 
                    hour: '2-digit', 
                    minute: '2-digit' 
                  })}
                </small>
              </div>
            ))}
            
            {isLoading && (
              <div className="typing-indicator">
                <div className="typing-dot"></div>
                <div className="typing-dot"></div>
                <div className="typing-dot"></div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          <div className="chat-input-container">
            {/* Mobile subject selector */}
            <div className="d-md-none mb-2" style={{ overflowX: 'auto', whiteSpace: 'nowrap' }}>
              {subjects.map(subject => (
                <span
                  key={subject}
                  className={`subject-chip ${selectedSubject === subject ? 'active' : ''}`}
                  onClick={() => handleSubjectChange(subject)}
                  style={{ display: 'inline-block' }}
                >
                  {subject}
                </span>
              ))}
            </div>
            
            <div className="chat-input-wrapper">
              <textarea
                ref={inputRef}
                className="chat-input"
                placeholder="Ask me anything about your studies..."
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                rows={1}
                disabled={isLoading}
              />
              <button 
                className="send-btn"
                onClick={() => handleSendMessage()}
                disabled={!inputMessage.trim() || isLoading}
              >
                {isLoading ? (
                  <span className="spinner-border spinner-border-sm" />
                ) : (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M22 2L11 13M22 2L15 22L11 13M22 2L2 9L11 13" />
                  </svg>
                )}
              </button>
            </div>
            <small className="text-muted d-block mt-2 text-center">
              Press Enter to send • Shift + Enter for new line
            </small>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AITutor;
