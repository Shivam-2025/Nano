import React from 'react';
import type { ChatHistoryItem } from '../types';
import { HistoryIcon, XCircleIcon } from './icons';

interface HistoryPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const dummyHistory: ChatHistoryItem[] = [
    { id: 1, title: 'Knee Surgery Claim (INR 2 Lakh)', date: '2024-07-28' },
    { id: 2, title: 'Policy Comparison: A vs B', date: '2024-07-27' },
    { id: 3, title: 'Recommendation for Family Plan', date: '2024-07-26' },
    { id: 4, title: 'General Advice on Exclusions', date: '2024-07-24' },
];

export const HistoryPanel: React.FC<HistoryPanelProps> = ({ isOpen, onClose }) => {
  return (
    <aside 
      className={`absolute top-0 left-0 h-full w-72 bg-white/95 dark:bg-slate-800/95 backdrop-blur-md border-r border-gray-200 dark:border-slate-700 z-30 transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
    >
        <div className="flex flex-col h-full">
            <header className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-slate-700">
                <div className="flex items-center gap-3">
                    <HistoryIcon className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                    <h2 className="text-lg font-bold text-gray-900 dark:text-slate-100">Chat History</h2>
                </div>
                <button onClick={onClose} className="p-1 text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white transition-colors rounded-full hover:bg-gray-100 dark:hover:bg-slate-700">
                    <XCircleIcon className="w-6 h-6"/>
                </button>
            </header>
            <div className="flex-1 overflow-y-auto custom-scrollbar p-2">
                <ul className="space-y-1">
                    {dummyHistory.map(item => (
                        <li key={item.id}>
                            <a href="#" className="block p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700/50 transition-colors">
                                <h3 className="text-sm font-semibold text-gray-800 dark:text-slate-200 truncate">{item.title}</h3>
                                <p className="text-xs text-gray-500 dark:text-slate-500">{item.date}</p>
                            </a>
                        </li>
                    ))}
                </ul>
            </div>
            <footer className="p-4 border-t border-gray-200 dark:border-slate-700">
                <button className="w-full py-2 bg-blue-600 text-white font-bold text-sm rounded-lg hover:bg-blue-500 transition-colors">
                    Start New Chat
                </button>
            </footer>
        </div>
    </aside>
  );
};