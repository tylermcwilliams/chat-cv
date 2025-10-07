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

  // Landing page (no messages yet)
  if (messages.length === 0) {
    return (
      <div className="bg-background flex flex-col h-screen">
        {/* Header */}
        <header className="h-14 flex items-center justify-center border-b border-border bg-muted/30 backdrop-blur-sm">
          <h1 className="text-lg font-semibold text-foreground">Tyler Ellis McWilliams</h1>
        </header>

        {/* Centered Landing Content */}
        <div className="flex-1 flex items-center justify-center px-6">
          <div className="w-full max-w-2xl space-y-6">
            {/* Greeting */}
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-semibold text-foreground">
                Hey! I&apos;m Tyler&apos;s AI assistant
              </h2>
              <p className="text-[15px] text-muted-foreground">
                Ask me anything about projects, skills, or experience.
              </p>
            </div>

            {/* Centered Input */}
            <form onSubmit={handleSubmit} className="flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={isLoading}
                placeholder="Type a message..."
                className="flex-1 px-4 py-3 text-[15px] text-foreground placeholder:text-muted-foreground bg-transparent border border-input rounded-[var(--radius-lg)] focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50 disabled:cursor-not-allowed"
                autoFocus
              />
              <button 
                type="submit"
                disabled={isLoading || !input.trim()}
                className="px-4 py-3 text-[15px] font-medium bg-primary text-primary-foreground rounded-[var(--radius-md)] hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                ↑
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // Active chat (has messages)
  return (
    <div className="bg-background flex flex-col h-screen max-w-[600px] mx-auto px-6 sm:px-12">
      {/* Header */}
      <header className="h-14 flex items-center justify-center border-b border-border bg-muted/30 backdrop-blur-sm">
        <h1 className="text-lg font-semibold text-foreground">Tyler Ellis McWilliams</h1>
      </header>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto py-6 space-y-3">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`min-w-[100px] max-w-[80%] text-[15px] ${
                msg.role === 'user'
                  ? 'bg-primary text-primary-foreground px-4 py-2 rounded-[var(--radius-lg)]'
                  : 'py-2 text-foreground'
              }`}
            >
              {msg.content}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="flex gap-1 py-2">
              <span className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <form onSubmit={handleSubmit} className="h-16 flex items-center gap-2 border-t border-border">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={isLoading}
          placeholder="Type a message..."
          className="flex-1 px-4 py-2 text-[15px] text-foreground placeholder:text-muted-foreground bg-transparent border border-input rounded-[var(--radius-lg)] focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50 disabled:cursor-not-allowed"
        />
        <button 
          type="submit"
          disabled={isLoading || !input.trim()}
          className="px-4 py-2 text-[15px] font-medium bg-primary text-primary-foreground rounded-[var(--radius-md)] hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          ↑
        </button>
      </form>
    </div>
  );
}
