import React, { useState, useRef, useCallback, useEffect } from 'react';
import { SendIcon, PaperclipIcon, ImageIcon, MicrophoneIcon } from './icons';
import { Tooltip } from './Tooltip';

interface ChatInputProps {
  onSend: (text: string, files: File[]) => void;
  isLoading: boolean;
}

export const ChatInput: React.FC<ChatInputProps> = ({ onSend, isLoading }) => {
  const [text, setText] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [placeholderText, setPlaceholderText] = useState('Ask about the policy or use the microphone...');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const docInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const speechRecognitionRef = useRef<any>(null);

  const autoResizeTextarea = useCallback(() => {
    if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
        textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, []);

  useEffect(() => {
    autoResizeTextarea();
  }, [text, autoResizeTextarea]);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.warn("Speech Recognition not supported in this browser.");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = navigator.language || 'en-US';
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setText(prev => (prev ? prev + ' ' + transcript : transcript).trim());
    };
    recognition.onend = () => setIsListening(false);
    recognition.onerror = (event: any) => {
      console.error("Speech recognition error:", event.error);
      let errorMessage = "Microphone error.";
      if (event.error === 'no-speech') errorMessage = "I didn't catch that.";
      else if (event.error === 'not-allowed') errorMessage = "Microphone access denied.";
      setPlaceholderText(errorMessage);
      setTimeout(() => setPlaceholderText('Ask about the policy or use the microphone...'), 4000);
      setIsListening(false);
    };
    speechRecognitionRef.current = recognition;
    return () => speechRecognitionRef.current?.abort();
  }, []);

  const handleToggleListen = () => {
    if (!speechRecognitionRef.current) return;
    if (isListening) speechRecognitionRef.current.stop();
    else {
      speechRecognitionRef.current.start();
      setIsListening(true);
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = event.target.files;
    if (!selectedFiles) return;
    setFiles(prev => [...prev, ...Array.from(selectedFiles)]);
    event.target.value = '';
  };

  const handleSend = () => {
    if (isLoading || (!text.trim() && files.length === 0)) return;
    onSend(text, files);
    setText('');
    setFiles([]);
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const triggerFileInput = (ref: React.RefObject<HTMLInputElement>) => ref.current?.click();

  const removeAttachment = (index: number) => setFiles(prev => prev.filter((_, i) => i !== index));

  return (
    <div className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl p-2 shadow-2xl">
      {files.length > 0 && (
        <div className="p-2 mb-2 border-b border-gray-200 dark:border-slate-700">
          <ul className="flex flex-wrap gap-2">
            {files.map((file, index) => (
              <li key={index} className="flex items-center gap-2 bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-slate-300 rounded-full px-3 py-1 text-sm">
                <span>{file.name}</span>
                <button onClick={() => removeAttachment(index)} className="text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white">&times;</button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="flex items-end gap-2">
        <input type="file" ref={docInputRef} onChange={handleFileChange} className="hidden" multiple accept=".txt,.pdf,.md" />
        <input type="file" ref={imageInputRef} onChange={handleFileChange} className="hidden" multiple accept="image/*" />
        <Tooltip text="Attach Documents"><button onClick={() => triggerFileInput(docInputRef)} className="p-2 text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white transition-colors rounded-full hover:bg-gray-100 dark:hover:bg-slate-700" aria-label="Attach documents"><PaperclipIcon className="w-6 h-6" /></button></Tooltip>
        <Tooltip text="Attach Image"><button onClick={() => triggerFileInput(imageInputRef)} className="p-2 text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white transition-colors rounded-full hover:bg-gray-100 dark:hover:bg-slate-700" aria-label="Attach image"><ImageIcon className="w-6 h-6" /></button></Tooltip>
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholderText}
          className="flex-1 bg-transparent resize-none outline-none p-2 max-h-48 custom-scrollbar text-gray-900 dark:text-slate-100 placeholder:text-gray-500 dark:placeholder:text-slate-400"
          rows={1}
          disabled={isLoading}
        />
        <Tooltip text={isListening ? 'Stop Listening' : 'Use Microphone'}><button onClick={handleToggleListen} disabled={isLoading} className={`p-2 transition-colors rounded-full ${isListening ? 'text-red-500 bg-red-500/20 animate-pulse' : 'text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-700'}`} aria-label={isListening ? 'Stop listening' : 'Start listening'}><MicrophoneIcon className="w-6 h-6" /></button></Tooltip>
        <Tooltip text="Send Message"><button onClick={handleSend} disabled={isLoading || (!text.trim() && files.length === 0)} className="p-3 bg-blue-600 text-white rounded-lg disabled:bg-gray-400 dark:disabled:bg-slate-600 disabled:cursor-not-allowed hover:bg-blue-500 transition-all duration-200" aria-label="Send message">{isLoading ? (<div className="w-5 h-5 border-2 border-t-transparent border-white rounded-full animate-spin"></div>) : (<SendIcon className="w-5 h-5" />)}</button></Tooltip>
      </div>
    </div>
  );
};
