// src/components/GeneratorView.tsx

import React, { useState, useContext, useEffect } from 'react';
import { AppContext } from '../App';
import { MODELS } from '../constants';
import { generateContent, PlaygroundResponse, CleanPromptResponse } from '../services/apiService';
import { Button } from './Button';
import { Spinner } from './Spinner';
import { CopyIcon, CheckIcon, GeneratorIcon, CloseIcon } from './icons'; 
import { GeminiModel, GeneratedPrompt } from '../types';

/**
 * Props for the GeneratorView component.
 */
interface GeneratorViewProps {
  /** An optional initial prompt value (e.g., loaded from a template). */
  initialPrompt?: string;
  /** Callback function invoked after the initial prompt is used. */
  onPromptUsed?: () => void;
}

/**
 * Main view for generating content using the selected AI model.
 */
export const GeneratorView: React.FC<GeneratorViewProps> = ({ initialPrompt, onPromptUsed }) => {
  // --- Context and State ---
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('GeneratorView must be used within an AppProvider');
  }
  const { selectedModel, setSelectedModel, addToast } = context;

  const [prompt, setPrompt] = useState<string>('');
  
  // Update state to handle two different response types
  const [playgroundText, setPlaygroundText] = useState<string>('');
  const [cleanPrompts, setCleanPrompts] = useState<GeneratedPrompt[]>([]);

  const [isLoading, setIsLoading] = useState<boolean>(false);
  
  // Update copy state to track *which* card is copied
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const [isPlaygroundMode, setIsPlaygroundMode] = useState<boolean>(false);

  // --- Effects ---
  useEffect(() => {
    if (initialPrompt) {
      setPrompt(initialPrompt);
      // Clear both output states
      setPlaygroundText('');
      setCleanPrompts([]);
      onPromptUsed?.();
    }
  }, [initialPrompt, onPromptUsed]);

  // --- Handlers ---
  const handleGenerate = async () => {
    if (!prompt.trim() || isLoading) { 
      if (!prompt.trim()) {
        addToast('Please enter a prompt.', 'error');
      }
      return;
    }
    
    setIsLoading(true);
    // Clear both output states on a new generation
    setPlaygroundText(''); 
    setCleanPrompts([]);

    try {
      // Call the updated service
      const result = await generateContent(prompt, selectedModel, isPlaygroundMode);
      
      // Check the response type and set the correct state
      if ('prompts' in result) {
        // This is a CleanPromptResponse
        setCleanPrompts(result.prompts);
      } else {
        // This is a PlaygroundResponse
        setPlaygroundText(result.text);
      }

      addToast('Content generated successfully!', 'success');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
      addToast(`Generation failed: ${errorMessage}`, 'error');
      console.error("Generate content error:", error);
    } finally {
      setIsLoading(false);
    }
  };
  
  // Copy handler for the individual prompt cards
  const handleCopyIndividual = (textToCopy: string, index: number) => {
    if (!textToCopy) return;

    if (navigator.clipboard) {
      navigator.clipboard.writeText(textToCopy).then(() => {
        setCopiedIndex(index); // Set this specific card as "copied"
        addToast('Prompt copied to clipboard!', 'success');
        setTimeout(() => setCopiedIndex(null), 2000); // Reset after 2 seconds
      }).catch(err => {
        console.error('Failed to copy text: ', err);
        addToast('Failed to copy.', 'error');
      });
    } else {
      // Fallback
      try {
        const textArea = document.createElement('textarea');
        textArea.value = textToCopy;
        textArea.style.position = 'fixed';
        textArea.style.top = '-9999px';
        textArea.style.left = '-9999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        setCopiedIndex(index);
        addToast('Content copied to clipboard!', 'success');
        setTimeout(() => setCopiedIndex(null), 2000);
      } catch (err) {
        console.error('Failed to copy text with fallback: ', err);
        addToast('Failed to copy.', 'error');
      }
    }
  };

  // 9. The original handleCopy now specifically handles the Playground output
  const handleCopyPlayground = () => {
    if (!playgroundText) return;

    if (navigator.clipboard) {
      navigator.clipboard.writeText(playgroundText).then(() => {
        setCopiedIndex(0); // Use 0 or a general flag, since there's only one
        addToast('Content copied to clipboard!', 'success');
        setTimeout(() => setCopiedIndex(null), 2000);
      }).catch(err => {
        console.error('Failed to copy text: ', err);
        addToast('Failed to copy.', 'error');
      });
        } else {
      // Fallback
      try {
        const textArea = document.createElement('textarea');
        textArea.value = playgroundText;
        textArea.style.position = 'fixed';
        textArea.style.top = '-9999px';
        textArea.style.left = '-9999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        setCopiedIndex(0);
        addToast('Content copied to clipboard!', 'success');
        setTimeout(() => setCopiedIndex(null), 2000);
      } catch (err) {
        console.error('Failed to copy text with fallback: ', err);
        addToast('Failed to copy.', 'error');
      }
    }
  };
  
  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault(); 
      handleGenerate();     
    }
  };

  // --- Helper variables for rendering ---
  const hasPlaygroundOutput = isPlaygroundMode && playgroundText;
  const hasCleanPromptOutput = !isPlaygroundMode && cleanPrompts.length > 0;
  const hasAnyOutput = hasPlaygroundOutput || hasCleanPromptOutput;

  // --- Render ---
  return (
    <div className="p-4 md:p-8 h-full flex flex-col">
      <div className="flex-grow flex flex-col lg:flex-row gap-8 min-h-0 lg:overflow-y-hidden">
        
        {/* --- 1. INPUT COLUMN (No functional changes) --- */}
        <div className="lg:w-1/2 flex flex-col">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4 flex-shrink-0">Prompt Input</h2>

          <div className="relative flex flex-col flex-1 min-h-0 bg-white dark:bg-gray-800 rounded-lg shadow-md lg:overflow-y-auto">
            
            <div className="p-4 flex-grow flex flex-col">
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Enter your prompt here..."
                className="w-full flex-grow p-3 bg-transparent rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none text-base dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400"
                rows={15}
                disabled={isLoading}
              />
            </div>
            
            <div className="border-t border-gray-200 dark:border-gray-700 mt-auto p-4 flex flex-wrap items-center justify-between gap-4 flex-shrink-0">
              
              <div className="flex items-center gap-4 flex-grow sm:flex-grow-0">
                
                {/* Model Select */}
                <div className="flex items-center space-x-2">
                  <label htmlFor="model-select" className="text-sm font-medium text-gray-700 dark:text-gray-300">Model:</label>
                  <select
                    id="model-select"
                    value={selectedModel}
                    onChange={(e) => setSelectedModel(e.target.value as GeminiModel)}
                    disabled={isLoading}
                    className="px-3 py-1.5 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500 text-sm text-gray-900 dark:text-gray-100 disabled:opacity-50"
                  >
                    {MODELS.map(model => (
                      <option key={model.id} value={model.id}>{model.name}</option>
                    ))}
                  </select>
                </div>

                {/* Playground Mode Toggle */}
                <label htmlFor="playground-toggle" className="flex items-center cursor-pointer select-none">
                  <span className="mr-3 text-sm font-medium text-gray-700 dark:text-gray-300">
                    Playground Mode
                  </span>
                  <div className="relative">
                    <input 
                      type="checkbox" 
                      id="playground-toggle"
                      checked={isPlaygroundMode}
                      onChange={(e) => setIsPlaygroundMode(e.target.checked)}
                      disabled={isLoading}
                      className="sr-only peer"
                    />
                    <div className="w-10 h-6 bg-gray-200 rounded-full dark:bg-gray-600 peer-checked:bg-primary-600 transition-colors"></div>
                    <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-4"></div>
                  </div>
                </label>
              </div>
              
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <Button 
                  variant="secondary" 
                  onClick={() => setPrompt('')} 
                  disabled={!prompt || isLoading}
                  className="w-full sm:w-auto"
                >
                  Clear
                </Button>
                <Button 
                  onClick={handleGenerate} 
                  disabled={isLoading || !prompt.trim()} 
                  className="min-w-[120px] w-full sm:w-auto"
                >
                  {isLoading ? (
                    <>
                      <Spinner size="sm" className="mr-2" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <GeneratorIcon className="w-5 h-5 mr-2" />
                      Generate
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* --- 10. OUTPUT COLUMN (MODIFIED) --- */}
        <div className="lg:w-1/2 flex flex-col lg:overflow-y-auto">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4 flex-shrink-0">Generated Output</h2>

          <div className="relative flex flex-col flex-1 min-h-0 bg-white dark:bg-gray-800 rounded-lg shadow-md mb-4 lg:mb-0">

            {/* Scrollable content wrapper */}
            {/* 11. Make this wrapper scrollable */}
            <div className="p-6 h-full overflow-y-auto">
              
              {/* --- Loading State --- */}
              {isLoading ? (
                <div className="flex items-center justify-center h-full">
                  <div className="text-center">
                    <Spinner className="w-12 h-12 mx-auto" size="lg" />
                    <p className="mt-4 text-gray-600 dark:text-gray-400">Generating content...</p>
                  </div>
                </div>

              /* --- 12. CONDITIONAL RENDER: Playground Mode Output --- */
              ) : hasPlaygroundOutput ? (
                <>
                  <button 
                    onClick={handleCopyPlayground} 
                    className="absolute top-4 right-4 p-2 bg-gray-100 dark:bg-gray-700 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors z-10"
                    aria-label="Copy content"
                    title="Copy content"
                  >
                    {copiedIndex === 0 ? <CheckIcon className="w-5 h-5 text-green-500" /> : <CopyIcon className="w-5 h-5 text-gray-600 dark:text-gray-400" />}
                  </button>
                  <div
                    className="prose dark:prose-invert max-w-none text-base"
                  >
                    {/* Render raw text, preserving whitespace, for playground testing */}
                    <pre className="bg-transparent p-0 m-0 font-sans text-inherit whitespace-pre-wrap break-words">{playgroundText}</pre>
                  </div>
                </>

              /* --- 13. CONDITIONAL RENDER: Clean Prompt Mode Output --- */
              ) : hasCleanPromptOutput ? (
                <div className="flex flex-col gap-4">
                  {cleanPrompts.map((prompt, index) => (
                    <div 
                      key={index}
                      className="bg-gray-100 dark:bg-gray-700 rounded-lg p-4 relative shadow"
                    >
                      {/* Individual Copy Button */}
                      <button 
                        onClick={() => handleCopyIndividual(prompt.text, index)}
                        className="absolute top-3 right-3 p-2 bg-gray-200 dark:bg-gray-600 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors z-10"
                        aria-label="Copy prompt"
                        title="Copy prompt"
                      >
                        {copiedIndex === index ? (
                          <CheckIcon className="w-5 h-5 text-green-500" />
                        ) : (
                          <CopyIcon className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                        )}
                      </button>
                      
                      {/* Probability Badge */}
                      <div className="mb-2">
                        <span className="inline-block bg-primary-100 dark:bg-primary-800 text-primary-700 dark:text-primary-200 text-xs font-mono font-bold px-2.5 py-1 rounded-full">
                          Probability: {(prompt.probability * 100).toFixed(0)}%
                        </span>
                      </div>
                      
                      {/* Prompt Text */}
                      <pre className="font-sans text-base text-gray-900 dark:text-gray-100 whitespace-pre-wrap break-words p-2 rounded bg-white dark:bg-gray-800 shadow-inner">
                        {prompt.text}
                      </pre>
                    </div>
                  ))}
                </div>

              /* --- 14. CONDITIONAL RENDER: Empty State --- */
              ) : (
                <div className="flex items-center justify-center h-full">
                  <div className="text-center text-gray-500 dark:text-gray-400">
                    <GeneratorIcon className="w-12 h-12 mx-auto" />
                    <p className="mt-4">
                      {isPlaygroundMode 
                        ? "Your generated content will appear here."
                        : "Your generated prompt options will appear here."
                      }
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};