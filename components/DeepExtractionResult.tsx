import React, { useState } from 'react';
import type { DeepExtractionResponse, DetailItem } from '../types';
import { ChevronDownIcon } from './icons';

interface DeepExtractionResultProps {
  result: DeepExtractionResponse;
}

const formatTitle = (key: string) => {
    return key
        .replace(/([A-Z])/g, ' $1') // insert a space before all caps
        .replace(/^./, (str) => str.toUpperCase()); // capitalize the first letter
};

const CollapsibleSection: React.FC<{ title: string, children: React.ReactNode }> = ({ title, children }) => {
    const [isOpen, setIsOpen] = useState(true);

    return (
        <div className="border-b border-gray-200 dark:border-slate-700/50 last:border-b-0">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex justify-between items-center py-4 text-left font-semibold text-lg text-gray-800 dark:text-slate-200"
            >
                <span>{title}</span>
                <ChevronDownIcon className={`w-5 h-5 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            {isOpen && (
                <div className="pb-4 space-y-3">
                    {children}
                </div>
            )}
        </div>
    );
}

const DetailItemView: React.FC<{ item: DetailItem }> = ({ item }) => (
    <div className="p-3 bg-white/50 dark:bg-slate-800/50 rounded-md border border-gray-200 dark:border-slate-700">
        <h4 className="font-semibold text-gray-800 dark:text-slate-300">{item.name}</h4>
        <p className="text-sm text-gray-600 dark:text-slate-400 mt-1">{item.details}</p>
        {item.limit && (
            <p className="text-xs text-blue-600 dark:text-blue-400 font-mono mt-2 bg-blue-50 dark:bg-blue-500/10 px-2 py-1 rounded inline-block">Limit: {item.limit}</p>
        )}
    </div>
);

const StringListItemView: React.FC<{ item: string }> = ({ item }) => (
     <div className="p-3 bg-white/50 dark:bg-slate-800/50 rounded-md border border-gray-200 dark:border-slate-700">
        <p className="text-sm text-gray-700 dark:text-slate-300">{item}</p>
    </div>
);


export const DeepExtractionResult: React.FC<DeepExtractionResultProps> = ({ result }) => {
    const { policyDetails } = result;

    if (!policyDetails) {
        return <p className="text-gray-600 dark:text-slate-400">Could not extract policy details.</p>;
    }

    const simpleDetails = Object.entries(policyDetails).filter(
        (entry): entry is [string, string] => typeof entry[1] === 'string' && !!entry[1]
    );
    const complexDetails = Object.entries(policyDetails).filter(
        (entry): entry is [string, DetailItem[] | string[]] => Array.isArray(entry[1]) && entry[1].length > 0
    );

    // Type guard to differentiate items within an array
    const isDetailItem = (item: string | DetailItem): item is DetailItem => {
        return typeof item === 'object' && item !== null && 'name' in item;
    };

    return (
        <div className="space-y-2">
            <h3 className="text-xl font-bold text-gray-900 dark:text-slate-100 mb-4">Extracted Policy Details</h3>
            
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
                {simpleDetails.map(([key, value]) => (
                    <div key={key} className="bg-gray-50 dark:bg-slate-800/50 p-3 rounded-lg border border-gray-200 dark:border-slate-700/80">
                        <p className="text-xs text-gray-500 dark:text-slate-400">{formatTitle(key)}</p>
                        <p className="font-semibold text-gray-800 dark:text-slate-200">{value}</p>
                    </div>
                ))}
            </div>

            <div className="border-t border-gray-200 dark:border-slate-700/50">
                {complexDetails.map(([key, value]) => (
                    <CollapsibleSection key={key} title={formatTitle(key)}>
                        {(value as (string | DetailItem)[]).map((item, index) => {
                            if (isDetailItem(item)) {
                                return <DetailItemView key={index} item={item} />;
                            }
                            return <StringListItemView key={index} item={item as string} />;
                        })}
                    </CollapsibleSection>
                ))}
            </div>
        </div>
    );
};