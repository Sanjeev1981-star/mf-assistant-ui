import { useState, useRef, useEffect } from 'react';
import './App.css';

interface Message {
  id: string;
  type: 'user' | 'bot';
  content: string;
  sourceUrl?: string;
  timestamp: Date;
}

interface BotResponse {
  answer?: string;
  sourceUrl?: string;
  source?: string;
  error?: string;
  disclaimer?: string;
}

function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [apiUrl] = useState('http://localhost:3000');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: input,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch(`${apiUrl}/query`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ query: input })
      });

      const data: BotResponse = await response.json();

      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'bot',
        content: data.answer || data.error || 'Unable to process your query',
        sourceUrl: data.sourceUrl,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'bot',
        content: '⚠️ Error connecting to chatbot API. Make sure the backend is running on port 3000.',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <div className="container">
        <header className="header">
          <div className="header-content">
            <h1>💰 MF Assistant</h1>
            <p className="subtitle">Facts-Only Mutual Fund Information</p>
            <p className="disclaimer">⚠️ Factual information only • No investment advice</p>
          </div>
        </header>

        <div className="chat-container">
          <div className="messages">
            {messages.length === 0 ? (
              <div className="welcome">
                <h2>Welcome to MF Assistant</h2>
                <p>Ask any factual questions about mutual funds!</p>
                <div className="example-questions">
                  <p className="example-label">Example questions:</p>
                  <ul>
                    <li>"What is an expense ratio?"</li>
                    <li>"What is SIP?"</li>
                    <li>"What does ELSS stand for?"</li>
                    <li>"What is NAV in mutual funds?"</li>
                    <li>"What is a riskometer?"</li>
                  </ul>
                </div>
              </div>
            ) : (
              messages.map(msg => (
                <div key={msg.id} className={`message ${msg.type}`}>
                  <div className="message-content">
                    {msg.type === 'bot' && <span className="bot-icon">🤖</span>}
                    {msg.type === 'user' && <span className="user-icon">👤</span>}
                    <div className="message-text">
                      <p>{msg.content}</p>
                      {msg.sourceUrl && (
                        <p className="source-link">
                          📎 <a href={msg.sourceUrl} target="_blank" rel="noopener noreferrer">
                            View Source
                          </a>
                        </p>
                      )}
                    </div>
                  </div>
                  <span className="timestamp">
                    {msg.timestamp.toLocaleTimeString()}
                  </span>
                </div>
              ))
            )}
            {loading && (
              <div className="message bot loading">
                <div className="message-content">
                  <span className="bot-icon">🤖</span>
                  <div className="typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        <form onSubmit={handleSendMessage} className="input-form">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about mutual funds... (e.g., What is an expense ratio?)"
            disabled={loading}
            className="message-input"
          />
          <button type="submit" disabled={loading || !input.trim()} className="send-button">
            {loading ? '⏳' : '📤'}
          </button>
        </form>

        <footer className="footer">
          <p>Backend running on: <code>{apiUrl}</code></p>
          <p>20 factual MF topics • Citation-backed responses • PII detection enabled</p>
        </footer>
      </div>
    </div>
  );
}

export default App;
