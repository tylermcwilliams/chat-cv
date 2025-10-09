'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import cvData from '@/config/cv.json';
import { SiGithub, SiX, SiTelegram } from '@icons-pack/react-simple-icons';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

// Custom LinkedIn icon
// Source: simple-icons/simple-icons (before removal due to Microsoft legal requirements)
// https://github.com/simple-icons/simple-icons/commit/a9693e7
// Used under fair use for personal profile attribution
const LinkedInIcon = ({ className }: { className?: string }) => (
  <svg role="img" viewBox="0 0 24 24" className={className} fill="currentColor" xmlns="http://www.w3.org/2000/svg">
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
  </svg>
);

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [viewportHeight, setViewportHeight] = useState<number>(0);
  const [viewportOffsetTop, setViewportOffsetTop] = useState<number>(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const githubUrl = cvData.basics.profiles.find(p => p.network === 'GitHub')?.url || '#';
  const linkedinUrl = cvData.basics.profiles.find(p => p.network === 'LinkedIn')?.url || '#';
  const twitterUrl = cvData.basics.profiles.find(p => p.network === 'Twitter')?.url || '#';
  const telegramUrl = cvData.basics.profiles.find(p => p.network === 'Telegram')?.url || '#';

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Scroll when viewport height changes
  useEffect(() => {
    if (viewportHeight > 0) {
      setTimeout(scrollToBottom, 100); // Time buffer to avoid instant scroll
    }
  }, [viewportHeight]);

  // Track visual viewport height AND offset (changes when keyboard opens/closes)
  useEffect(() => {
    const updateViewportHeight = () => {
      if (window.visualViewport) {
        setViewportHeight(window.visualViewport.height);
        setViewportOffsetTop(window.visualViewport.offsetTop);
      }
    };
    
    updateViewportHeight();
    window.visualViewport?.addEventListener('resize', updateViewportHeight);
    window.visualViewport?.addEventListener('scroll', updateViewportHeight);
    
    return () => {
      window.visualViewport?.removeEventListener('resize', updateViewportHeight);
      window.visualViewport?.removeEventListener('scroll', updateViewportHeight);
    };
  }, []);

  // Focus text input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Refocus to text input after bot reply
  useEffect(() => {
    if (!isLoading && messages.length > 0) {
      inputRef.current?.focus();
    }
  }, [isLoading, messages.length]);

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
      <div 
        className="bg-background flex flex-col overflow-hidden fixed inset-x-0 overscroll-none"
        style={{ 
          height: viewportHeight ? `${viewportHeight}px` : '100vh',
          top: `${viewportOffsetTop}px`
        }}
      >
        {/* Centered Landing Content */}
        <div className="flex-1 flex items-center justify-center px-6">
          <div className="w-full max-w-2xl space-y-8">
            {/* Profile Section */}
            <div className="flex flex-col items-center gap-4">
              <Image
                src="/headshot.jpeg"
                alt="Tyler Ellis McWilliams"
                width={120}
                height={120}
                className="rounded-full object-cover aspect-square"
              />
              <div className="flex items-center gap-4">
                <a
                  href={githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                  aria-label="GitHub"
                >
                  <SiGithub className="w-5 h-5" />
                </a>
                <a
                  href={linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                  aria-label="LinkedIn"
                >
                  <LinkedInIcon className="w-5 h-5" />
                </a>
                {twitterUrl !== '#' && (
                  <a
                    href={twitterUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-muted-foreground hover:text-foreground transition-colors"
                    aria-label="X (formerly Twitter)"
                  >
                    <SiX className="w-5 h-5" />
                  </a>
                )}
                {telegramUrl !== '#' && (
                  <a
                    href={telegramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-muted-foreground hover:text-foreground transition-colors"
                    aria-label="Telegram"
                  >
                    <SiTelegram className="w-5 h-5" />
                  </a>
                )}
              </div>
            </div>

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
                ref={inputRef}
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

            {/* Suggested Prompts */}
            <div className="grid grid-cols-3 gap-2">
              {[
                "What are his top projects?",
                "Tell me about his skills",
                "What's his experience?"
              ].map((suggestion, index) => (
                <button
                  key={index}
                  onClick={() => {
                    setInput(suggestion);
                    inputRef.current?.focus();
                  }}
                  className="px-3 py-2 text-sm text-center text-muted-foreground bg-muted/50 hover:bg-muted hover:text-foreground rounded-[var(--radius-lg)] transition-colors border border-transparent hover:border-input"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Active chat (has messages)
  return (
    <div 
      className="bg-background flex flex-col max-w-[600px] mx-auto px-6 sm:px-12 overflow-hidden fixed inset-x-0 overscroll-none"
      style={{ 
        height: viewportHeight ? `${viewportHeight}px` : '100vh',
        top: `${viewportOffsetTop}px`
      }}
    >
      {/* Header */}
      <header className="h-16 flex items-center justify-between border-b border-border">
        <div className="flex items-center gap-3">
          <Image
            src="/headshot.jpeg"
            alt="Tyler Ellis McWilliams"
            width={40}
            height={40}
            className="rounded-full object-cover aspect-square"
          />
          <h1 className="text-base font-semibold text-foreground">Tyler Ellis McWilliams</h1>
        </div>
        <div className="flex items-center gap-4">
          <a
            href={githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted-foreground hover:text-foreground transition-colors"
            aria-label="GitHub"
          >
            <SiGithub className="w-5 h-5" />
          </a>
          <a
            href={linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted-foreground hover:text-foreground transition-colors"
            aria-label="LinkedIn"
          >
            <LinkedInIcon className="w-5 h-5" />
          </a>
          {twitterUrl !== '#' && (
            <a
              href={twitterUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-foreground transition-colors"
              aria-label="X (formerly Twitter)"
            >
              <SiX className="w-5 h-5" />
            </a>
          )}
          {telegramUrl !== '#' && (
            <a
              href={telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-foreground transition-colors"
              aria-label="Telegram"
            >
              <SiTelegram className="w-5 h-5" />
            </a>
          )}
        </div>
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
              {msg.role === 'assistant' ? (
                <div className="prose prose-sm dark:prose-invert max-w-none">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {msg.content}
                  </ReactMarkdown>
                </div>
              ) : (
                msg.content
              )}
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
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={isLoading}
          placeholder="Type a message..."
          className="flex-1 px-4 py-2 text-[15px] text-foreground placeholder:text-muted-foreground bg-transparent border border-input rounded-[var(--radius-lg)] focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50 disabled:cursor-not-allowed"
          autoFocus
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
