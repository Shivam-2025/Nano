import React from 'react';
import type { CapabilitiesResponse } from '../types';
import * as Icons from './icons';

// A mapping from string identifiers to actual icon components
const iconMap: { [key: string]: React.FC<React.SVGProps<SVGSVGElement>> } = {
  DocumentMagnifyingGlassIcon: Icons.DocumentMagnifyingGlassIcon,
  DocumentDuplicateIcon: Icons.DocumentDuplicateIcon,
  ShieldCheckIcon: Icons.ShieldCheckIcon,
  ArrowDownTrayIcon: Icons.ArrowDownTrayIcon,
  LanguageIcon: Icons.LanguageIcon,
  MicrophoneIcon: Icons.MicrophoneIcon,
};

export const CapabilitiesList: React.FC<{ result: CapabilitiesResponse }> = ({ result }) => {
  // Defensive check to prevent crash if capabilities is not a valid array
  if (!result || !Array.isArray(result.capabilities)) {
    return <p className="text-gray-600 dark:text-slate-400">Could not display capabilities. The AI response might be malformed.</p>;
  }

  return (
    <div className="space-y-4">
      <h3 className="font-bold text-lg text-gray-900 dark:text-slate-100">Here's what I can do:</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {result.capabilities.map((capability, index) => {
          const IconComponent = iconMap[capability.icon];
          return (
            <div key={index} className="bg-white/50 dark:bg-slate-800/50 border border-gray-200 dark:border-slate-700/80 rounded-lg p-4 flex items-start gap-4 hover:bg-gray-100/50 dark:hover:bg-slate-700/50 transition-colors duration-200">
              {IconComponent && (
                <div className="flex-shrink-0 w-10 h-10 bg-gray-100 dark:bg-slate-700 rounded-lg flex items-center justify-center">
                  <IconComponent className="w-6 h-6 text-blue-500 dark:text-blue-400" />
                </div>
              )}
              <div>
                <h4 className="font-semibold text-gray-900 dark:text-slate-100">{capability.title}</h4>
                <p className="text-sm text-gray-600 dark:text-slate-400">{capability.description}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};