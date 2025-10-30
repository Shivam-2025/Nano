import React from 'react';
import type { ChatMessage, Attachment } from '../types';
import { Message } from './Message';
import { SparklesIcon } from './icons';

interface ChatMessageListProps {
  messages: ChatMessage[];
  isLoading: boolean;
  loadingMessage: string | null;
  onSend: (text: string, attachments: Attachment[]) => void;
  isAtBottom: boolean;
  setIsAtBottom: (isAtBottom: boolean) => void;
  setShowScrollToBottom: (show: boolean) => void;
}

const TypingIndicator: React.FC<{ message: string | null }> = ({ message }) => (
    <div className="flex items-center space-x-2">
        <div className="flex items-center justify-start space-x-1.5">
            <div className="w-2 h-2 bg-gray-400 dark:bg-slate-500 rounded-full animate-bounce delay-0"></div>
            <div className="w-2 h-2 bg-gray-400 dark:bg-slate-500 rounded-full animate-bounce delay-150"></div>
            <div className="w-2 h-2 bg-gray-400 dark:bg-slate-500 rounded-full animate-bounce delay-300"></div>
        </div>
        {message && <span className="text-sm text-gray-500 dark:text-slate-400">{message}</span>}
    </div>
);

export const ChatMessageList: React.FC<ChatMessageListProps> = ({ messages, isLoading, loadingMessage, onSend, isAtBottom, setIsAtBottom, setShowScrollToBottom }) => {
  const bottomRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const scrollContainer = document.querySelector('main.custom-scrollbar');
    if (!bottomRef.current || !scrollContainer) return;

    const observer = new IntersectionObserver(
        ([entry]) => {
            const atBottomNow = entry.isIntersecting;
            setIsAtBottom(atBottomNow);
            if (atBottomNow) {
                setShowScrollToBottom(false);
            }
        },
        {
            root: scrollContainer,
            rootMargin: "60px", // Trigger slightly before reaching the absolute bottom
            threshold: 1.0,
        }
    );

    observer.observe(bottomRef.current);
    return () => observer.disconnect();
  }, [setIsAtBottom, setShowScrollToBottom]);

  return (
    <div className="space-y-6">
      {messages.map((msg, index) => (
        <Message 
          key={index} 
          message={msg} 
          onSend={onSend} 
          isLastMessage={index === messages.length - 1}
          isAtBottom={isAtBottom}
          setShowScrollToBottom={setShowScrollToBottom}
        />
      ))}
      {isLoading && (
        <div className="flex items-start gap-4 justify-start">
            <div className="w-8 h-8 flex-shrink-0 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center shadow-lg">
                <SparklesIcon className="w-5 h-5 text-white" />
            </div>
            <div className="max-w-xl w-full">
                <div className="px-4 py-3 rounded-lg rounded-bl-none">
                    <TypingIndicator message={loadingMessage} />
                </div>
            </div>
        </div>
      )}
      <div ref={bottomRef} style={{ height: '1px' }} />
    </div>
  );
};