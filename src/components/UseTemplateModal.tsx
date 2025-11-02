import React, { useState, useMemo } from 'react';
import { PromptTemplate } from '../types'; // Adjust path
import { Modal } from './Modal'; // Adjust path
import { Button } from './Button'; // Adjust path
import { CopyIcon, CheckIcon } from './icons'; // Adjust path, added CheckIcon

/**
 * Props for the UseTemplateModal component.
 */
interface UseTemplateModalProps {
  /** The prompt template object to use. */
  template: PromptTemplate;
  /** Callback function invoked when the modal requests to be closed. */
  onClose: () => void;
}

// Regex to find all {{placeholder}} occurrences (case-insensitive)
const PLACEHOLDER_REGEX = /\{\{\s*([^}]+?)\s*\}\}/gi;

/**
 * Modal component for filling placeholders in a selected prompt template
 * and generating the final prompt text.
 */
export const UseTemplateModal: React.FC<UseTemplateModalProps> = ({ template, onClose }) => {
  // --- State and Memos ---

  /** Memoized list of unique placeholder names found in the template content. */
  const placeholders = useMemo(() => {
    // Find all matches for {{placeholder}}
    const matches = [...template.content.matchAll(PLACEHOLDER_REGEX)];
    // Extract the captured group (name), trim whitespace, and make unique
    return [...new Set(matches.map(match => match[1].trim()))];
  }, [template.content]); // Re-calculate only if template content changes

  /** State object holding the current value for each placeholder input field. */
  const [values, setValues] = useState<Record<string, string>>(() => {
    // Initialize state with empty strings for each detected placeholder
    return placeholders.reduce((acc, key) => {
      acc[key] = '';
      return acc;
    }, {} as Record<string, string>);
  });

  /** State holding the final prompt text after substituting placeholder values. */
  const [finalPrompt, setFinalPrompt] = useState<string>('');

  /** State controlling the text/icon of the copy button ('Copy' vs 'Copied!'). */
  const [copyText, setCopyText] = useState<'Copy' | 'Copied!' | 'Failed!'>('Copy'); // Use union type

  /** Memoized boolean indicating if all required placeholder fields have been filled. */
  const allFieldsFilled = useMemo(() => {
    // If there are no placeholders, the form is considered "filled"
    if (placeholders.length === 0) {
      return true;
    }
    // Check if every placeholder key in our list has a non-empty, non-whitespace value
    return placeholders.every(key => values[key]?.trim() !== '');
  }, [values, placeholders]); // Re-calculate when values or placeholders change

  // --- Handlers ---

  /** Updates the state for a specific placeholder input field. */
  const handleValueChange = (key: string, value: string) => {
    setValues(prev => ({ ...prev, [key]: value }));
    setFinalPrompt(''); // Clear final prompt when inputs change
    setCopyText('Copy'); // Reset copy button
  };

  /** Generates the final prompt by replacing placeholders with their current values. */
  const generateFinalPrompt = () => {
    let newPrompt = template.content;
    // If no placeholders, just set the original content
    if (placeholders.length === 0) {
      setFinalPrompt(newPrompt);
      return;
    }
    // Iterate through placeholders and replace them in the content string
    for (const key of placeholders) {
      // Use a regex for replacement to handle potential whitespace variations {{ key }}
      // Replace globally (g flag) and case-insensitively (i flag implicitly from PLACEHOLDER_REGEX)
      const regex = new RegExp(`\\{\\{\\s*${key}\\s*\\}\\}`, 'gi');
      newPrompt = newPrompt.replace(regex, values[key] || ''); // Replace with value or empty string
    }
    setFinalPrompt(newPrompt);
    setCopyText('Copy'); // Reset copy button
  };

  /** Copies the generated final prompt text to the clipboard. */
  const copyToClipboard = () => {
    if (!finalPrompt) return;

    if (navigator.clipboard) {
      navigator.clipboard.writeText(finalPrompt).then(() => {
        setCopyText('Copied!');
        setTimeout(() => setCopyText('Copy'), 2000);
      }).catch(err => {
        console.error('Failed to copy text with modern API: ', err);
        setCopyText('Failed!');
        setTimeout(() => setCopyText('Copy'), 3000); // Show failed longer
      });
    } else {
      // Fallback for insecure contexts
      try {
        const textArea = document.createElement('textarea');
        textArea.value = finalPrompt;
        textArea.style.position = 'fixed';
        textArea.style.top = '-9999px';
        textArea.style.left = '-9999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        setCopyText('Copied!');
        setTimeout(() => setCopyText('Copy'), 2000);
      } catch (err) {
        console.error('Failed to copy text with fallback: ', err);
        setCopyText('Failed!');
        setTimeout(() => setCopyText('Copy'), 3000); // Show failed longer
      }
    }
  };

  // --- Render ---
  return (
    <Modal
      isOpen={true} // Controlled by parent App state
      onClose={onClose}
      title={`Use: ${template.title}`}
      footer={
        // Only show close button in footer
        <Button variant="secondary" onClick={onClose}>Close</Button>
      }
    >
      {/* Single column layout */}
      <div className="grid grid-cols-1 gap-6">

        {/* --- Placeholder Input Section --- */}
        <section className="space-y-4" aria-labelledby="placeholder-heading">
          <h4 id="placeholder-heading" className="text-lg font-semibold text-gray-900 dark:text-white">Fill Placeholders</h4>
          {placeholders.length > 0 ? (
            // Render input fields for each placeholder
            placeholders.map(key => (
              <div key={key}>
                <label
                  htmlFor={`placeholder-${key}`} // Ensure unique ID
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 capitalize"
                >
                  {/* Replace underscores with spaces for readability */}
                  {key.replace(/_/g, ' ')}
                </label>
                <input
                  type="text"
                  id={`placeholder-${key}`} // Ensure unique ID
                  value={values[key]}
                  onChange={(e) => handleValueChange(key, e.target.value)}
                  className="w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                  required // Mark as required visually/semantically
                />
              </div>
            ))
          ) : (
            // Message shown when no placeholders are found
            <p className="text-sm text-gray-600 dark:text-gray-400">
              No placeholders (e.g., {'{'}{'{'}variable{'}'}{'}'}) were found in this template.
            </p>
          )}

          {/* Generate Button - enabled only when all fields filled */}
          <Button
            onClick={generateFinalPrompt}
            disabled={!allFieldsFilled}
            className="w-full"
          >
            Generate Final Prompt
          </Button>
        </section>

        {/* --- Generated Prompt Output Section --- */}
        <section className="space-y-4" aria-labelledby="generated-heading">
          {/* Header with Copy button */}
          <div className="flex justify-between items-center">
            <h4 id="generated-heading" className="text-lg font-semibold text-gray-900 dark:text-white">Generated Prompt</h4>
            <Button
              variant="secondary"
              size="sm"
              onClick={copyToClipboard}
              disabled={!finalPrompt} // Disable if no prompt generated
              className="min-w-[90px]" // Ensure width consistency
            >
              {/* Conditional Icon */}
              {copyText === 'Copied!' ? <CheckIcon className="w-4 h-4 mr-2 text-green-500" /> : <CopyIcon className="w-4 h-4 mr-2" />}
              {copyText}
            </Button>
          </div>

          {/* Output Area */}
          <div
            className="w-full p-4 bg-gray-50 dark:bg-gray-900 rounded-md border border-gray-200 dark:border-gray-700 min-h-[200px] text-sm text-gray-700 dark:text-gray-300" // Moved text styles here
          >
            {finalPrompt ? (
              // Use 'pre' for preserving whitespace and line breaks
              <pre className="whitespace-pre-wrap break-words font-sans"> {/* Reset font */}
                {finalPrompt}
              </pre>
            ) : (
              // Placeholder text
              <p className="text-gray-500 dark:text-gray-400">
                {placeholders.length > 0 ? "Fill the placeholders and click 'Generate Final Prompt'." : "Click 'Generate Final Prompt' to see the content."}
              </p>
            )}
          </div>
        </section>

      </div>
    </Modal>
  );
};