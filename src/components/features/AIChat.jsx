import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, Send, Sparkles, Trash2 } from 'lucide-react';
import useAIAssistant from '../../hooks/useAIAssistant';
import BottomSheet from '../ui/BottomSheet';
import Button from '../ui/Button';

export default function AIChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [inputText, setInputText] = useState('');
  const { messages, isTyping, sendMessage, clearHistory } = useAIAssistant();
  const chatEndRef = useRef(null);

  // Auto scroll to bottom when messages list grows
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping]);

  const handleSend = () => {
    if (!inputText.trim()) return;
    sendMessage(inputText);
    setInputText('');
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  const handleChipClick = (text) => {
    sendMessage(text);
  };

  const chips = [
    'Tell me about Metformin',
    'Tips for lower BP?',
    'What side effects does Atorvastatin have?',
    'Fasting sugar level range?',
  ];

  return (
    <>
      {/* Floating Action Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-20 right-4 z-40 bg-[var(--color-accent)] text-white hover:bg-[var(--color-accent-light)] p-4 rounded-full shadow-[var(--shadow-lg)] transition-all duration-300 hover:scale-105 active:scale-95 touch-target flex items-center justify-center animate-bounce-dot border-2 border-white/20"
        aria-label="Open AI Assistant"
      >
        <Sparkles className="w-6 h-6 animate-pulse" />
      </button>

      {/* Expandable Chat Sheets */}
      <BottomSheet
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title={
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-[var(--color-accent)] animate-ping" />
            <span className="font-display font-bold">MediCare Health Copilot</span>
          </div>
        }
        maxHeight="85vh"
      >
        <div className="flex flex-col h-[60vh]">
          {/* Header Action Tools */}
          <div className="flex justify-end mb-2">
            <button
              onClick={clearHistory}
              className="text-xs text-[var(--color-muted)] hover:text-[var(--color-danger)] font-bold flex items-center gap-1 transition-colors"
              title="Clear chat history"
            >
              <Trash2 className="w-3.5 h-3.5" /> Clear History
            </button>
          </div>

          {/* Messages Panel */}
          <div className="flex-1 overflow-y-auto space-y-4 pr-1 mb-4 flex flex-col hide-scrollbar">
            {messages.map((msg) => {
              const isAI = msg.sender === 'ai';
              return (
                <div
                  key={msg.id}
                  className={`flex ${isAI ? 'justify-start' : 'justify-end'}`}
                >
                  <div
                    className={`max-w-[85%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                      isAI
                        ? 'bg-[var(--color-surface)] text-[var(--color-text)] rounded-tl-xs border border-[var(--color-border)]'
                        : 'bg-[var(--color-primary)] text-white rounded-tr-xs'
                    }`}
                  >
                    {/* Render basic markdown bolding if present */}
                    <div className="whitespace-pre-line">
                      {msg.text.split('**').map((text, idx) => 
                        idx % 2 === 1 ? <strong key={idx}>{text}</strong> : text
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-[var(--color-surface)] text-[var(--color-text)] px-4 py-3 rounded-2xl rounded-tl-xs border border-[var(--color-border)] flex items-center gap-1">
                  <span className="typing-dot" />
                  <span className="typing-dot" />
                  <span className="typing-dot" />
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Quick chips container */}
          {messages.length === 1 && !isTyping && (
            <div className="mb-4">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-muted)] block mb-2">
                Frequently Asked
              </span>
              <div className="flex flex-wrap gap-2">
                {chips.map((chip, index) => (
                  <button
                    key={index}
                    onClick={() => handleChipClick(chip)}
                    className="px-3 py-1.5 bg-[var(--color-surface)] hover:bg-[var(--color-border)] border border-[var(--color-border)] text-xs font-semibold text-[var(--color-text-secondary)] rounded-full transition-colors"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Chat text input box */}
          <div className="flex gap-2 items-center border-t border-[var(--color-border)] pt-3 mt-auto">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="Ask about doses, symptoms, health tips..."
              className="flex-1 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-full px-4 py-3 text-sm text-[var(--color-text)] focus:outline-none focus:border-[var(--color-primary)] placeholder-[var(--color-muted)] font-medium"
            />
            <button
              onClick={handleSend}
              disabled={!inputText.trim()}
              className="p-3 bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-dark)] disabled:opacity-50 rounded-full transition-colors touch-target flex items-center justify-center"
              aria-label="Send message"
            >
              <Send className="w-4.5 h-4.5" />
            </button>
          </div>
        </div>
      </BottomSheet>
    </>
  );
}
