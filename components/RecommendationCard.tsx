import React from 'react';
import type { PolicyRecommendation } from '../types';
import { CheckCircleIcon, ShieldCheckIcon } from './icons';

interface RecommendationCardProps {
  recommendation: PolicyRecommendation;
}

const planStyles = {
    Basic: {
        border: 'border-cyan-200 dark:border-cyan-500/30',
        bg: 'bg-cyan-50 dark:bg-cyan-500/10',
        text: 'text-cyan-700 dark:text-cyan-400',
        button: 'bg-cyan-600 hover:bg-cyan-500 text-white',
    },
    Standard: {
        border: 'border-blue-200 dark:border-blue-500/30',
        bg: 'bg-blue-50 dark:bg-blue-500/10',
        text: 'text-blue-700 dark:text-blue-400',
        button: 'bg-blue-600 hover:bg-blue-500 text-white',
    },
    Premium: {
        border: 'border-purple-200 dark:border-purple-500/30',
        bg: 'bg-purple-50 dark:bg-purple-500/10',
        text: 'text-purple-700 dark:text-purple-400',
        button: 'bg-purple-600 hover:bg-purple-500 text-white',
    },
};

export const RecommendationCard: React.FC<RecommendationCardProps> = ({ recommendation }) => {
    const styles = planStyles[recommendation.planType] || planStyles.Standard;

    const renderFeature = (feature: any) => {
        if (typeof feature === 'object' && feature !== null) {
            const title = feature.name || feature.point;
            const body = feature.details || feature.description;
            if (title && body) {
                return <span><strong>{title}:</strong> {body}</span>;
            }
            return JSON.stringify(feature);
        }
        return feature;
    };

    return (
        <div className={`border ${styles.border} ${styles.bg} rounded-xl p-6`}>
            <div className="flex justify-between items-start">
                <div>
                    <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-semibold bg-white/50 dark:bg-black/10 border ${styles.border} ${styles.text}`}>
                        <ShieldCheckIcon className="w-4 h-4" />
                        <span>{recommendation.planType}</span>
                    </div>
                    <h4 className="text-xl font-bold text-gray-900 dark:text-slate-100 mt-3">{recommendation.planName}</h4>
                </div>
                <div className="text-right">
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{recommendation.monthlyPremium}</p>
                    <p className="text-sm text-gray-500 dark:text-slate-400">/month</p>
                </div>
            </div>
            <p className="text-gray-600 dark:text-slate-400 mt-4 mb-6">{recommendation.description}</p>
            
            <div className="space-y-3">
                {Array.isArray(recommendation.keyFeatures) && recommendation.keyFeatures.map((feature, index) => (
                    <div key={index} className="flex items-center gap-3">
                        <CheckCircleIcon className="w-5 h-5 text-green-500 dark:text-green-400 flex-shrink-0" />
                        <span className="text-gray-700 dark:text-slate-300">{renderFeature(feature)}</span>
                    </div>
                ))}
            </div>

            <button className={`w-full mt-6 py-2.5 rounded-lg font-bold transition-colors ${styles.button}`}>
                Select Plan
            </button>
        </div>
    );
};