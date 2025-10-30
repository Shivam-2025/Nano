import React from 'react';
import {
    RobotIcon,
    DocumentMagnifyingGlassIcon,
    DocumentDuplicateIcon,
    ShieldCheckIcon,
    ArrowDownTrayIcon
} from './icons';
import type { Attachment } from '../types';

interface WelcomeComponentProps {
    onFeatureClick: (prompt: string, attachments: Attachment[]) => void;
}

const features = [
    {
        title: "Policy Analysis & Calculation",
        description: "Check claim coverage & payable amount based on your policy",
        icon: DocumentMagnifyingGlassIcon,
        prompt: "Analyze a policy for me"
    },
    {
        title: "Compare Policies",
        description: "Create feature tables and pros-and-cons comparisons",
        icon: DocumentDuplicateIcon,
        prompt: "Compare policies for me"
    },
    {
        title: "Recommend Plans",
        description: "Find personalized insurance plans tailored to your needs",
        icon: ShieldCheckIcon,
        prompt: "Can you recommend an insurance plan?"
    },
    {
        title: "Downloadable Summaries",
        description: "Get a concise summary of our conversation",
        icon: ArrowDownTrayIcon,
        prompt: "Tell me about downloadable summaries"
    }
];

export const WelcomeComponent: React.FC<WelcomeComponentProps> = ({ onFeatureClick }) => {
    return (
        <div className="text-gray-900 dark:text-white mb-6">
            <div className="p-8 rounded-2xl bg-gradient-to-br from-gray-50 to-blue-100/50 dark:from-slate-900 dark:to-indigo-900/50 border border-gray-200 dark:border-slate-700/50 flex items-center gap-8">
                <div className="flex-shrink-0 w-24 h-24 bg-blue-100 dark:bg-blue-500/20 rounded-2xl flex items-center justify-center border border-blue-200 dark:border-blue-500/30">
                     <RobotIcon className="w-16 h-16 text-blue-500 dark:text-blue-300" />
                </div>
                <div>
                    <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Welcome to INSURION AI</h2>
                    <p className="text-lg text-blue-600 dark:text-blue-300 mt-1">Your AI Policy Advisor</p>
                    <p className="text-gray-600 dark:text-slate-400 mt-2 max-w-lg">
                        I help you analyze policies, compare documents, and find the best insurance plan.
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
                {features.map((feature, index) => (
                    <button
                        key={index}
                        onClick={() => onFeatureClick(feature.prompt, [])}
                        className="bg-white dark:bg-slate-800/80 border border-gray-200 dark:border-slate-700/80 rounded-xl p-4 text-left hover:bg-gray-50 dark:hover:bg-slate-700/50 hover:border-gray-300 dark:hover:border-slate-600 transition-all duration-200"
                    >
                        <feature.icon className="w-7 h-7 text-blue-600 dark:text-blue-400 mb-3" />
                        <h3 className="font-semibold text-gray-800 dark:text-slate-100">{feature.title}</h3>
                        <p className="text-sm text-gray-600 dark:text-slate-400 mt-1">{feature.description}</p>
                    </button>
                ))}
            </div>
        </div>
    );
};