import React, { useState, useCallback, useRef, useEffect } from 'react';
import type { ChatMessage, Attachment, AIResponse } from './types';
import { processQuery } from './services/geminiService';
import { ChatInput } from './components/ChatInput';
import { ChatMessageList } from './components/ChatMessageList';
import { LogoIcon, ArrowDownTrayIcon, SunIcon, MoonIcon, PlusIcon, MinusIcon, HistoryIcon, ChevronDownIcon } from './components/icons';
import { Tooltip } from './components/Tooltip';
import { HistoryPanel } from './components/HistoryPanel';

const App: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingMessage, setLoadingMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isAtBottom, setIsAtBottom] = useState(true);
  const [showScrollToBottom, setShowScrollToBottom] = useState(false);
  
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
        const storedTheme = window.localStorage.getItem('theme') as 'light' | 'dark';
        if (storedTheme) return storedTheme;
        if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
            return 'dark';
        }
    }
    return 'light';
  });

  const chatContainerRef = useRef<HTMLDivElement>(null);
  const zoomStateRef = useRef(zoom);

  useEffect(() => {
    zoomStateRef.current = zoom;
  }, [zoom]);

  const setZoomLevel = useCallback((newZoom: number) => {
    setZoom(Math.max(0.5, Math.min(2.0, newZoom)));
  }, []);

  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  useEffect(() => {
    const targetElement = document.body;
    // ... (zoom logic remains the same)
  }, [setZoomLevel]);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    if (isAtBottom && chatContainerRef.current) {
        chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages, isLoading, isAtBottom]);

  useEffect(() => {
    setMessages([
        {
            role: 'model',
            content: '',
            isWelcome: true,
            attachments: [],
        },
        {
            role: 'model',
            content: "Ask 'what can you do' to see all my features. How can I help?",
            attachments: [],
        }
    ]);
  }, []);

  const handleSendMessage = useCallback(async (text: string, files: File[]) => {
    if (!text.trim() && files.length === 0) return;

    setError(null);

    const attachmentsForDisplay: Attachment[] = files.map(file => ({ name: file.name, type: file.type, content: '' }));
    const newUserMessage: ChatMessage = { role: 'user', content: text, attachments: attachmentsForDisplay };
    
    const currentMessages = messages.filter(m => !m.isWelcome);
    setMessages([...currentMessages, newUserMessage]);
    setIsLoading(true);
    setLoadingMessage("Thinking...");

    try {
      const history = messages.filter(m => !m.isWelcome).slice(-10); // Keep last 5 turns
      
      const result: AIResponse = await processQuery({
        history,
        currentUserMessage: { ...newUserMessage, attachments: [] }, // Send message without heavy attachment content
        files,
        onStatusChange: setLoadingMessage,
      });

      const newModelMessage: ChatMessage = {
        role: 'model',
        content: result.data,
        attachments: [],
        groundingMetadata: result.groundingMetadata,
      };
      setMessages(prev => [...prev, newModelMessage]);

    } catch (e: unknown) {
      const errorMessage = e instanceof Error ? e.message : "An unexpected error occurred.";
      setError(errorMessage);
      const errorModelMessage: ChatMessage = {
        role: 'model',
        content: `Error: ${errorMessage}`,
        isError: true,
        attachments: [],
      };
      setMessages(prev => [...prev, errorModelMessage]);
    } finally {
      setIsLoading(false);
      setLoadingMessage(null);
    }
  }, [messages]);

  const handleDownloadChat = useCallback(async () => {
    setError("Download functionality is temporarily disabled.");
  }, []);

  const handleScrollToBottom = () => {
    chatContainerRef.current?.scrollTo({
        top: chatContainerRef.current.scrollHeight,
        behavior: 'smooth'
    });
  };

  return (
    <div className="h-screen w-screen bg-white dark:bg-slate-900 overflow-hidden flex flex-col relative">
       {isHistoryOpen && <div onClick={() => setIsHistoryOpen(false)} className="absolute inset-0 bg-black/30 z-20 backdrop-blur-sm"></div>}
       <HistoryPanel isOpen={isHistoryOpen} onClose={() => setIsHistoryOpen(false)} />
       
       <header className="flex-shrink-0 flex items-center justify-between p-4 border-b border-gray-200 dark:border-slate-700/50 bg-white/70 dark:bg-slate-900/70 backdrop-blur-sm z-10">
            <div className="flex items-center gap-3">
                <LogoIcon className="w-8 h-8 text-blue-600 dark:text-white" />
                <h1 className="text-xl font-bold text-gray-900 dark:text-slate-100 tracking-wider">INSURION AI</h1>
            </div>
            <div className="flex items-center gap-4">
                <Tooltip text={<>View<br />History</>} position="bottom">
                    <button onClick={() => setIsHistoryOpen(true)} className="p-2 text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white transition-colors rounded-full hover:bg-gray-200 dark:hover:bg-slate-800" aria-label="View History">
                        <HistoryIcon className="w-6 h-6"/>
                    </button>
                </Tooltip>

                <div className="flex items-center gap-1 bg-gray-100 dark:bg-slate-800 p-1 rounded-full border border-gray-200 dark:border-slate-700">
                    <Tooltip text="Zoom Out" position="bottom">
                        <button onClick={() => setZoomLevel(zoom - 0.1)} className="p-1 text-gray-500 dark:text-slate-400 hover:bg-gray-200 dark:hover:bg-slate-700 rounded-full transition-colors" aria-label="Zoom Out">
                            <MinusIcon className="w-5 h-5"/>
                        </button>
                    </Tooltip>
                    <Tooltip text="Reset Zoom" position="bottom">
                        <button onClick={() => setZoomLevel(1)} className="text-xs font-semibold text-gray-600 dark:text-slate-300 w-12 text-center hover:bg-gray-200 dark:hover:bg-slate-700 rounded-md py-0.5" aria-label="Reset Zoom">
                            {Math.round(zoom * 100)}%
                        </button>
                    </Tooltip>
                    <Tooltip text="Zoom In" position="bottom">
                        <button onClick={() => setZoomLevel(zoom + 0.1)} className="p-1 text-gray-500 dark:text-slate-400 hover:bg-gray-200 dark:hover:bg-slate-700 rounded-full transition-colors" aria-label="Zoom In">
                            <PlusIcon className="w-5 h-5"/>
                        </button>
                    </Tooltip>
                </div>

                <div className="flex items-center gap-2">
                    <Tooltip text={theme === 'light' ? 'Dark Mode' : 'Light Mode'} position="bottom">
                        <button onClick={toggleTheme} className="p-2 text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white transition-colors rounded-full hover:bg-gray-200 dark:hover:bg-slate-800" aria-label="Toggle Theme">
                            {theme === 'light' ? <MoonIcon className="w-6 h-6"/> : <SunIcon className="w-6 h-6"/>}
                        </button>
                    </Tooltip>
                    <Tooltip text={<>Download<br />Summary</>} position="bottom">
                        <button onClick={handleDownloadChat} disabled={isLoading} className="p-2 text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white transition-colors rounded-full hover:bg-gray-200 dark:hover:bg-slate-800" aria-label="Download Summary">
                            <ArrowDownTrayIcon className="w-6 h-6"/>
                        </button>
                    </Tooltip>
                </div>
            </div>
        </header>
        <div className="flex-1 min-h-0 relative">
            <div
                style={{
                    transform: `scale(${zoom})`,
                    transformOrigin: 'top left',
                    width: `${100 / zoom}%`,
                    height: `${100 / zoom}%`,
                }}
                className="transition-transform duration-100 ease-linear h-full w-full flex flex-col"
            >
                <main ref={chatContainerRef} className="flex-1 overflow-y-auto custom-scrollbar p-4 md:p-6">
                    <ChatMessageList 
                      messages={messages} 
                      isLoading={isLoading} 
                      loadingMessage={loadingMessage} 
                      onSend={(text, attachments) => handleSendMessage(text, attachments as unknown as File[])}
                      isAtBottom={isAtBottom}
                      setIsAtBottom={setIsAtBottom}
                      setShowScrollToBottom={setShowScrollToBottom}
                    />
                </main>

                <footer className="flex-shrink-0 p-4 md:px-6 md:pb-6 bg-white dark:bg-slate-900">
                    {error && (
                        <div className="mb-2 p-3 bg-red-100 dark:bg-red-500/20 border border-red-300 dark:border-red-500/50 text-red-700 dark:text-red-300 rounded-lg text-sm max-w-7xl mx-auto">
                            <strong>Error:</strong> {error}
                        </div>
                    )}
                    <div className="max-w-7xl mx-auto">
                        <ChatInput onSend={handleSendMessage} isLoading={isLoading} />
                    </div>
                    <div className="text-center mt-4 text-xs text-gray-400 dark:text-slate-600">
                        Made by <a href="#" className="font-bold text-gray-500 dark:text-slate-500 hover:underline">The Lazy Coders</a>
                    </div>
                </footer>
            </div>
            {showScrollToBottom && (
                <div className="absolute bottom-28 md:bottom-32 left-1/2 -translate-x-1/2 z-10">
                    <button
                        onClick={handleScrollToBottom}
                        className="bg-blue-600 text-white font-semibold py-2 px-4 rounded-full shadow-lg flex items-center gap-2 hover:bg-blue-500 transition-all duration-300 animate-fade-in-up"
                        aria-label="Scroll to new message"
                    >
                        <ChevronDownIcon className="w-5 h-5" />
                        New Message
                    </button>
                </div>
            )}
        </div>
    </div>
  );
};

export default App;
