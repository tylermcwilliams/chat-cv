'use client';

import { useState, useEffect, useRef } from 'react';

export default function Home() {
  const [messages, setMessages] = useState([
    { role: 'bot', content: "Hey! I'm Tyler's AI assistant. Ask me anything about projects, skills, or experience." },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;

    const userMessage = input;
    
    // Add user message
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setInput('');
    setIsTyping(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMessage }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessages(prev => [...prev, { 
          role: 'bot', 
          content: data.message 
        }]);
      } else {
        setMessages(prev => [...prev, { 
          role: 'bot', 
          content: 'Sorry, something went wrong. Please try again.' 
        }]);
      }
    } catch (error) {
      setMessages(prev => [...prev, { 
        role: 'bot', 
        content: 'Connection error. Please check your internet and try again.' 
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex flex-col h-screen max-w-[600px] mx-auto px-6 sm:px-12">
      {/* Header */}
      <header className="h-12 flex items-center justify-center border-b border-gray-200 dark:border-gray-800">
        <h1 className="text-lg font-semibold">Tyler Ellis McWilliams</h1>
      </header>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto py-6 space-y-3">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] text-[15px] ${
                msg.role === 'user'
                  ? 'bg-[var(--user-bubble)] text-[var(--user-text)] px-4 py-2 rounded-lg'
                  : 'py-2'
              }`}
            >
              {msg.content}
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-[var(--bot-bubble)] px-4 py-3 rounded-lg">
              <div className="flex gap-1">
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <form onSubmit={handleSubmit} className="h-16 flex items-center gap-2 border-t border-gray-200 dark:border-gray-800">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={isTyping}
          placeholder="Type a message..."
          className="flex-1 px-4 py-2 text-[15px] bg-transparent border border-gray-200 dark:border-gray-800 rounded-lg focus:outline-none focus:border-[var(--accent)] disabled:opacity-50 disabled:cursor-not-allowed"
        />
        <button 
          type="submit"
          disabled={isTyping}
          className="px-4 py-2 text-[15px] font-medium text-[var(--accent)] hover:opacity-70 transition-opacity disabled:opacity-30 disabled:cursor-not-allowed"
        >
          →
        </button>
      </form>
    </div>
  );
}
