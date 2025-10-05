'use client';

import { useState, useEffect, useRef } from 'react';

export default function Home() {
  const [messages, setMessages] = useState([
    { role: 'bot', content: "Hey! I'm Tyler's AI assistant. Ask me anything about projects, skills, or experience." },
  ]);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    // Add user message
    setMessages(prev => [...prev, { role: 'user', content: input }]);
    setInput('');

    // Mock bot response after a delay
    setTimeout(() => {
      setMessages(prev => [...prev, { 
        role: 'bot', 
        content: "I can share details about various web applications, tools, and other development work. What would you like to know more about?" 
      }]);
    }, 1000);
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
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <form onSubmit={handleSubmit} className="h-16 flex items-center gap-2 border-t border-gray-200 dark:border-gray-800">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a message..."
          className="flex-1 px-4 py-2 text-[15px] bg-transparent border border-gray-200 dark:border-gray-800 rounded-lg focus:outline-none focus:border-[var(--accent)]"
        />
        <button 
          type="submit"
          className="px-4 py-2 text-[15px] font-medium text-[var(--accent)] hover:opacity-70 transition-opacity"
        >
          →
        </button>
      </form>
    </div>
  );
}
