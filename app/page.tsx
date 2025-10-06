'use client';

import { useState, useEffect, useRef } from 'react';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    const assistantMessageId = (Date.now() + 1).toString();
    let assistantContent = '';

    try {
      const apiMessages = [...messages, userMessage].map(msg => ({
        role: msg.role,
        parts: [{ type: 'text', text: msg.content }]
      }));

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: apiMessages }),
      });

      if (!response.ok) {
        // Handle rate limiting
        if (response.status === 429) {
          const data = await response.json();
          throw new Error(data.message || 'Too many messages. Please try again later.');
        }
        throw new Error('Failed to get response');
      }

      if (!response.body) {
        throw new Error('Failed to get response');
      }

      setMessages(prev => [...prev, {
        id: assistantMessageId,
        role: 'assistant',
        content: '',
      }]);

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        assistantContent += chunk;

        setMessages(prev => prev.map(msg =>
          msg.id === assistantMessageId
            ? { ...msg, content: assistantContent }
            : msg
        ));
      }
    } catch (error) {
      console.error('Error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Something went wrong';
      setMessages(prev => [...prev, {
        id: assistantMessageId,
        role: 'assistant',
        content: errorMessage,
      }]);
    } finally {
      setIsLoading(false);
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
        {/* Initial greeting */}
        {messages.length === 0 && (
          <div className="flex justify-start">
            <div className="py-2 text-[15px]">
              Hey! I&apos;m Tyler&apos;s AI assistant. Ask me anything about projects, skills, or experience.
            </div>
          </div>
        )}
        
        {messages.map((msg) => (
          <div
            key={msg.id}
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
        {isLoading && (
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
          disabled={isLoading}
          placeholder="Type a message..."
          className="flex-1 px-4 py-2 text-[15px] bg-transparent border border-gray-200 dark:border-gray-800 rounded-lg focus:outline-none focus:border-[var(--accent)] disabled:opacity-50 disabled:cursor-not-allowed"
        />
        <button 
          type="submit"
          disabled={isLoading || !input.trim()}
          className="px-4 py-2 text-[15px] font-medium text-[var(--accent)] hover:opacity-70 transition-opacity disabled:opacity-30 disabled:cursor-not-allowed"
        >
          →
        </button>
      </form>
    </div>
  );
}
