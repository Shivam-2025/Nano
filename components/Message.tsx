import React, { useState, useEffect, useRef } from 'react';
import type { ChatMessage, DecisionResponse, PolicyRecommendation, CapabilitiesResponse, Attachment, DeepExtractionResponse, ClauseDetail } from '../types';
import { UserIcon, SparklesIcon, CheckCircleIcon, XCircleIcon, InformationCircleIcon, CalculatorIcon } from './icons';
import { RecommendationCard } from './RecommendationCard';
import { CapabilitiesList } from './CapabilitiesList';
import { WelcomeComponent } from './WelcomeComponent';
import { DeepExtractionResult } from './DeepExtractionResult';


interface MessageProps {
  message: ChatMessage;
  onSend: (text: string, attachments: Attachment[]) => void;
  isLastMessage: boolean;
  isAtBottom: boolean;
  setShowScrollToBottom: (show: boolean) => void;
}

const getDecisionStyles = (decision: DecisionResponse['decision']) => {
  switch (decision) {
    case 'approved':
    case 'covered':
    case 'partially_covered':
      return { icon: <CheckCircleIcon className="w-6 h-6 text-green-500 dark:text-green-400" />, bgColor: 'bg-green-50 dark:bg-green-500/10', textColor: 'text-green-600 dark:text-green-300', title: 'Covered / Approved' };
    case 'denied':
    case 'not_covered':
      return { icon: <XCircleIcon className="w-6 h-6 text-red-500 dark:text-red-400" />, bgColor: 'bg-red-50 dark:bg-red-500/10', textColor: 'text-red-600 dark:text-red-300', title: 'Not Covered / Denied' };
    case 'more_info':
      return { icon: <InformationCircleIcon className="w-6 h-6 text-yellow-500 dark:text-yellow-400" />, bgColor: 'bg-yellow-50 dark:bg-yellow-500/10', textColor: 'text-yellow-600 dark:text-yellow-300', title: 'More Information Needed' };
    default:
      // Fallback for any unexpected decision values to prevent a crash.
      return { icon: <InformationCircleIcon className="w-6 h-6 text-gray-500 dark:text-gray-400" />, bgColor: 'bg-gray-50 dark:bg-slate-700/50', textColor: 'text-gray-600 dark:text-slate-300', title: 'Analysis Result' };
  }
};

const ClauseCard: React.FC<{ clause: ClauseDetail }> = ({ clause }) => (
    <div className="bg-gray-200/50 dark:bg-slate-700/50 p-4 rounded-lg text-sm">
        <div className="flex justify-between items-start gap-4">
            <p className="font-semibold text-gray-800 dark:text-slate-200">{clause.clauseName}</p>
            <div className="flex-shrink-0 flex items-center gap-4">
                {clause.clauseId && <span className="text-xs font-mono bg-slate-300 dark:bg-slate-600 px-2 py-0.5 rounded-full text-slate-600 dark:text-slate-300">ID: {clause.clauseId}</span>}
                {clause.pageNumber && <span className="text-xs font-mono bg-slate-300 dark:bg-slate-600 px-2 py-0.5 rounded-full text-slate-600 dark:text-slate-300">Page: {clause.pageNumber}</span>}
            </div>
        </div>
        <p className="text-gray-600 dark:text-slate-400 mt-2">{clause.details}</p>
    </div>
);


const DecisionResult: React.FC<{ result: DecisionResponse; isMulti?: boolean }> = ({ result, isMulti }) => {
    const styles = getDecisionStyles(result.decision);
    const hasCalculation = result.claimAmount && result.coveredAmount;

    const renderTextItem = (item: any) => {
        if (typeof item === 'object' && item !== null) {
            const title = item.name || item.point;
            const body = item.details || item.description;
            if (title && body) {
                return <span><strong>{title}:</strong> {body}</span>;
            }
            return JSON.stringify(item);
        }
        return item;
    };

    return (
        <div className={`mt-4 border border-gray-200 dark:border-slate-600/50 rounded-lg overflow-hidden ${styles.bgColor}`}>
            {(result.policyName || result.insurerName) && (
                <div className="p-4 bg-gray-100 dark:bg-slate-800/50 border-b border-gray-200 dark:border-slate-600/50">
                    <h3 className="font-bold text-gray-900 dark:text-slate-100">{result.policyName || 'Policy Analysis'}</h3>
                    {result.insurerName && <p className="text-sm text-gray-500 dark:text-slate-400">{result.insurerName}</p>}
                </div>
            )}
             <div className={`flex items-center gap-3 p-4`}>
                {styles.icon}
                <h3 className={`text-lg font-bold ${styles.textColor}`}>{styles.title}</h3>
            </div>
            <div className="p-4 space-y-4">
                {hasCalculation && (
                    <div className="bg-gray-100 dark:bg-slate-800/50 p-4 rounded-lg border border-gray-200 dark:border-slate-700">
                        <h4 className="flex items-center gap-2 font-semibold text-gray-800 dark:text-slate-300 mb-3">
                            <CalculatorIcon className="w-5 h-5 text-blue-500 dark:text-blue-400" />
                            Reimbursement Breakdown
                        </h4>
                        {result.calculationExplanation ? (
                            <pre className="font-mono text-sm text-gray-700 dark:text-slate-300 whitespace-pre-wrap p-3 bg-gray-200/50 dark:bg-slate-900/50 rounded-md overflow-x-auto custom-scrollbar">
                                {result.calculationExplanation.replace(/\\n/g, '\n')}
                            </pre>
                        ) : (
                            <>
                                <div className="flex justify-between items-center text-sm mb-2">
                                    <span className="text-gray-600 dark:text-slate-400">Total Claimed Amount:</span>
                                    <span className="font-mono text-gray-800 dark:text-slate-200">{result.claimAmount}</span>
                                </div>
                                <div className="flex justify-between items-center text-md font-semibold">
                                    <span className={styles.textColor}>Amount Covered:</span>
                                    <span className={`font-mono ${styles.textColor}`}>{result.coveredAmount}</span>
                                </div>
                            </>
                        )}
                    </div>
                )}
                 <div>
                    <h4 className="font-semibold text-gray-800 dark:text-slate-300 mb-1 text-lg">Justification</h4>
                    <p className="text-gray-600 dark:text-slate-400 text-lg">{result.justification}</p>
                </div>
                {Array.isArray(result.clauses) && result.clauses.length > 0 && (
                     <div>
                        <h4 className="font-semibold text-gray-800 dark:text-slate-300 mb-2 text-lg">Relevant Clauses</h4>
                        <div className="space-y-2">
                            {result.clauses.map((clause, i) => (
                               <ClauseCard key={i} clause={clause} />
                            ))}
                        </div>
                    </div>
                )}
                 {Array.isArray(result.suggestions) && result.suggestions.length > 0 && (
                    <div>
                        <h4 className="font-semibold text-gray-800 dark:text-slate-300 mb-2 text-lg">Suggestions</h4>
                        <ul className="space-y-1">
                            {result.suggestions.map((suggestion, i) => (
                                <li key={i} className="text-lg text-gray-600 dark:text-slate-400 list-disc list-inside">
                                    {renderTextItem(suggestion)}
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>
        </div>
    );
};

const GroundingSources: React.FC<{ sources: any[] }> = ({ sources }) => {
    if (!sources || sources.length === 0) return null;
    return (
        <div className="mt-4 pt-3 border-t border-gray-200 dark:border-slate-700/50">
            <h4 className="text-xs font-semibold text-gray-500 dark:text-slate-500 mb-2">Sources:</h4>
            <ul className="flex flex-wrap gap-2">
                {sources.map((source, index) => (
                    source.web && (
                        <li key={index}>
                            <a
                                href={source.web.uri}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-xs bg-gray-200 dark:bg-slate-700 text-blue-600 dark:text-blue-300 hover:bg-gray-300 dark:hover:bg-slate-600 px-2 py-1 rounded-full transition-colors"
                            >
                                {source.web.title}
                            </a>
                        </li>
                    )
                ))}
            </ul>
        </div>
    );
};

const toRoman = (num: number): string => {
    const map: { [key: string]: number } = { M: 1000, CM: 900, D: 500, CD: 400, C: 100, XC: 90, L: 50, XL: 40, X: 10, IX: 9, V: 5, IV: 4, I: 1 };
    let result = '';
    for (const key in map) {
        result += key.repeat(Math.floor(num / map[key]));
        num %= map[key];
    }
    return result;
};

const toLetter = (num: number): string => String.fromCharCode(96 + num);

const TableRenderer: React.FC<{ headers: string[], rows: string[][] }> = ({ headers, rows }) => (
    <div className="overflow-x-auto custom-scrollbar border border-gray-200 dark:border-slate-700 rounded-lg">
        <table className="w-full text-lg text-left text-gray-700 dark:text-slate-300">
            <thead className="text-sm text-gray-500 dark:text-slate-400 uppercase bg-gray-50 dark:bg-slate-800">
                <tr>
                    {headers.map((header, i) => (
                        <th key={i} scope="col" className="px-6 py-3">{header}</th>
                    ))}
                </tr>
            </thead>
            <tbody>
                {rows.map((row, i) => (
                    <tr key={i} className="bg-white dark:bg-slate-800/50 border-b border-gray-200 dark:border-slate-700 last:border-b-0">
                        {row.map((cell, j) => (
                             <td key={j} className="px-6 py-4" dangerouslySetInnerHTML={{ __html: cell.replace(/-\s/g, '• ').replace(/\n/g, '<br />') }}></td>
                        ))}
                    </tr>
                ))}
            </tbody>
        </table>
    </div>
);


const MarkdownRenderer: React.FC<{ content: string; shouldAnimate: boolean; isAtBottom: boolean; setShowScrollToBottom: (show: boolean) => void; }> = ({ content, shouldAnimate, isAtBottom, setShowScrollToBottom }) => {
    const [displayedContent, setDisplayedContent] = useState(shouldAnimate ? '' : content);
    
    // This ref acts as a "latch". Once the user scrolls up, we stop auto-scrolling for the current message animation.
    const userHasScrolledAwayRef = useRef(!isAtBottom);
    
    // Track the previous value of isAtBottom to detect when the user *initiates* a scroll away from the bottom.
    const prevIsAtBottomRef = useRef(isAtBottom);

    useEffect(() => {
        // If the user was at the bottom and now they are not, it means they have manually scrolled up.
        // We latch this state for the duration of the current animation to prevent fighting the user's scroll.
        if (prevIsAtBottomRef.current && !isAtBottom) {
            userHasScrolledAwayRef.current = true;
        }

        // If the user returns to the bottom (e.g., by clicking the 'New Message' button),
        // we can reset our latch to allow auto-scrolling to resume if the animation is still running.
        if (isAtBottom) {
            userHasScrolledAwayRef.current = false;
        }
        
        prevIsAtBottomRef.current = isAtBottom;
    }, [isAtBottom]);

    useEffect(() => {
        if (!shouldAnimate) {
            setDisplayedContent(content);
            return;
        }

        // Reset the displayed content for the new animation.
        // The `userHasScrolledAwayRef` is managed by the `isAtBottom` effect, so it's already in the correct state.
        setDisplayedContent('');

        let i = 0;
        const intervalId = setInterval(() => {
            i++;
            setDisplayedContent(content.substring(0, i));

            const chatContainer = document.querySelector('main.custom-scrollbar');
            
            // Only auto-scroll if the user hasn't scrolled away. This gives them full control once they scroll up.
            if (!userHasScrolledAwayRef.current && chatContainer) {
                chatContainer.scrollTop = chatContainer.scrollHeight;
            } else if (i < content.length) { 
                // Show the button if the user has scrolled away and the animation is not yet complete.
                setShowScrollToBottom(true);
            }
            
            if (i >= content.length) {
                clearInterval(intervalId);
            }
        }, 10); // Typing speed in ms

        return () => clearInterval(intervalId);
    }, [content, shouldAnimate, setShowScrollToBottom]);
    
    const renderBold = (text: string) => {
        const parts = text.split(/(\*\*.*?\*\*)/g);
        return parts.map((part, index) => {
            if (part.startsWith('**') && part.endsWith('**')) {
                return <strong key={index} className="font-semibold text-gray-900 dark:text-slate-100">{part.slice(2, -2)}</strong>;
            }
            return part;
        });
    };

    const lines = displayedContent.split('\n');
    if (lines.length === 0) return null;

    const contentBlocks: { type: 'h1' | 'h2' | 'h3' | 'p' | 'ul' | 'table'; content: any }[] = [];
    let currentList: string[] = [];
    let tableHeaders: string[] = [];
    let tableRows: string[][] = [];
    let isTable = false;

    const flushList = () => {
        if (currentList.length > 0) {
            contentBlocks.push({ type: 'ul', content: currentList });
            currentList = [];
        }
    };
     const flushTable = () => {
        if (tableHeaders.length > 0 && tableRows.length > 0) {
            contentBlocks.push({ type: 'table', content: { headers: tableHeaders, rows: tableRows } });
            tableHeaders = [];
            tableRows = [];
        }
        isTable = false;
    };


    const numberingRegex = /^([IVXLCDMivxlcdm]+|[a-zA-Z]|[0-9]+)\.\s*/;

    for (const line of lines) {
        const trimmedLine = line.trim();
        
        if (trimmedLine.startsWith('|') && trimmedLine.endsWith('|')) {
            isTable = true;
            flushList();
            const cells = trimmedLine.split('|').slice(1, -1).map(cell => cell.trim());
            if (tableHeaders.length === 0) {
                tableHeaders = cells;
            } else if (!trimmedLine.includes('---')) {
                 tableRows.push(cells);
            }
        } else {
             if (isTable) flushTable();

             if (trimmedLine.startsWith('# ')) {
                flushList();
                contentBlocks.push({ type: 'h1', content: trimmedLine.substring(2).replace(numberingRegex, '') });
            } else if (trimmedLine.startsWith('## ')) {
                flushList();
                contentBlocks.push({ type: 'h2', content: trimmedLine.substring(3).replace(numberingRegex, '') });
            } else if (trimmedLine.startsWith('### ')) {
                flushList();
                contentBlocks.push({ type: 'h3', content: trimmedLine.substring(4) });
            } else if (trimmedLine.startsWith('- ') || trimmedLine.startsWith('* ')) {
                currentList.push(trimmedLine);
            } else if (trimmedLine) {
                flushList();
                contentBlocks.push({ type: 'p', content: line });
            }
        }
    }
    flushList();
    flushTable();

    const renderWithCounters = () => {
        let h1Counter = 0;
        let h2Counter = 0;

        return contentBlocks.map((block, index) => {
            if (block.type === 'h1') {
                h1Counter++;
                h2Counter = 0;
                const romanNumeral = toRoman(h1Counter);
                return (
                    <div key={index} className="flex items-baseline gap-4">
                        <span className="w-12 text-gray-400 dark:text-slate-400 text-right font-bold text-7xl">{romanNumeral}.</span>
                        <h3 className="flex-1 text-7xl font-bold text-gray-900 dark:text-slate-100">{renderBold(block.content as string)}</h3>
                    </div>
                );
            }
            if (block.type === 'h2') {
                h2Counter++;
                const letter = toLetter(h2Counter);
                return (
                    <div key={index} className="pl-6 flex items-baseline gap-3">
                         <span className="text-gray-500 dark:text-slate-400 font-semibold">{letter}.</span>
                         <h4 className="flex-1 font-semibold text-gray-800 dark:text-slate-200 text-2xl">{renderBold(block.content as string)}</h4>
                    </div>
                );
            }
            if (block.type === 'h3') {
                return <h3 key={index} className="text-xl font-bold text-gray-900 dark:text-slate-100">{block.content}</h3>
            }
            if (block.type === 'p') {
                return <p key={index} className="text-gray-700 dark:text-slate-300 leading-relaxed pl-12 text-lg">{renderBold(block.content as string)}</p>;
            }
            if (block.type === 'ul') {
                return (
                    <ul key={index} className="space-y-2.5 pl-12">
                        {(block.content as string[]).map((item, itemIndex) => (
                            <li key={itemIndex} className="flex items-start gap-3">
                                <span className="text-blue-500 dark:text-blue-400 mt-1.5 flex-shrink-0">&#9679;</span>
                                <span className="flex-1 text-gray-700 dark:text-slate-300 leading-relaxed text-lg">{renderBold(item.substring(2))}</span>
                            </li>
                        ))}
                    </ul>
                );
            }
             if (block.type === 'table') {
                return <TableRenderer key={index} headers={block.content.headers} rows={block.content.rows} />;
            }
            return null;
        });
    };

    return (
        <div className="space-y-4">
            {renderWithCounters()}
        </div>
    );
};


export const Message: React.FC<MessageProps> = ({ message, onSend, isLastMessage, isAtBottom, setShowScrollToBottom }) => {
  if (message.isWelcome) {
    return <WelcomeComponent onFeatureClick={(prompt) => onSend(prompt, [])} />;
  }
  
  const isUser = message.role === 'user';
  const isModel = message.role === 'model';
  const shouldAnimate = isModel && isLastMessage;
  
  const hasTextContent = typeof message.content === 'string' && message.content.trim().length > 0;
  const hasAttachments = message.attachments && message.attachments.length > 0;

  const isSingleDecision = typeof message.content === 'object' && message.content !== null && !Array.isArray(message.content) && 'decision' in message.content;
  const isMultiDecision = Array.isArray(message.content) && message.content.length > 0 && typeof message.content[0] === 'object' && message.content[0] !== null && 'decision' in message.content[0];
  const isRecommendation = Array.isArray(message.content) && !isMultiDecision;
  const isCapabilities = typeof message.content === 'object' && message.content !== null && 'capabilities' in message.content;
  const isDeepExtraction = typeof message.content === 'object' && message.content !== null && 'policyDetails' in message.content;

  const hasBubble = isUser || isSingleDecision || isMultiDecision || isRecommendation || isCapabilities || isDeepExtraction;

  return (
    <div className={`flex items-start gap-4 ${isUser ? 'justify-end' : 'justify-start'}`}>
      {isModel && (
        <div className="w-8 h-8 flex-shrink-0 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center shadow-lg">
          <SparklesIcon className="w-5 h-5 text-white" />
        </div>
      )}
      <div className={`max-w-7xl w-full ${isUser ? 'order-1' : 'order-2'}`}>
        <div className={`rounded-lg ${hasBubble ? `px-4 py-3 ${isUser ? 'bg-blue-600 rounded-br-none text-white' : 'bg-gray-100 dark:bg-slate-800 rounded-bl-none'}` : ''}`}>
          {!message.isError && hasTextContent && typeof message.content === 'string' && (
             <MarkdownRenderer 
                content={message.content} 
                shouldAnimate={shouldAnimate} 
                isAtBottom={isAtBottom}
                setShowScrollToBottom={setShowScrollToBottom}
              />
          )}
          {hasAttachments && (
              <div className={`mt-3 pt-3 ${isUser ? 'border-t border-blue-500' : 'border-t border-gray-200 dark:border-slate-700'}`}>
                  <h4 className={`text-xs font-semibold ${isUser ? 'text-blue-100' : 'text-gray-500 dark:text-slate-400'} mb-2`}>Attachments:</h4>
                  <ul className="space-y-1">
                      {message.attachments.map((file, index) => (
                          <li key={index} className={`text-sm ${isUser ? 'text-white' : 'text-blue-600 dark:text-blue-300'} ${isUser ? 'bg-blue-500/50' : 'bg-gray-200 dark:bg-slate-700/50'} px-2 py-1 rounded`}>
                              {file.name}
                          </li>
                      ))}
                  </ul>
              </div>
          )}
          {isSingleDecision && <DecisionResult result={message.content as DecisionResponse} />}
          {isMultiDecision && (
            <div className="space-y-6">
                {(message.content as DecisionResponse[]).map((res, i) => <DecisionResult key={i} result={res} isMulti={true} />)}
            </div>
          )}
          {isRecommendation && (
            <div className="space-y-4">
              <h3 className="font-bold text-lg text-gray-900 dark:text-slate-100">Here are some personalized recommendations:</h3>
              {(message.content as PolicyRecommendation[]).map((rec, i) => <RecommendationCard key={i} recommendation={rec} />)}
            </div>
          )}
          
          {isCapabilities && <CapabilitiesList result={message.content as CapabilitiesResponse} />}
          {isDeepExtraction && <DeepExtractionResult result={message.content as DeepExtractionResponse} />}
          
          {message.isError && typeof message.content === 'string' && (
              <div className="text-red-600 dark:text-red-300">{message.content}</div>
          )}

          {message.groundingMetadata && <GroundingSources sources={message.groundingMetadata} />}

        </div>
      </div>
       {isUser && (
        <div className="w-8 h-8 flex-shrink-0 bg-gray-200 dark:bg-slate-700 rounded-full flex items-center justify-center order-2">
          <UserIcon className="w-5 h-5 text-gray-600 dark:text-slate-300" />
        </div>
      )}
    </div>
  );
};