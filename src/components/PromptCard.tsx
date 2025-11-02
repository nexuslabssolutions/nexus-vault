import React from 'react';
import { PromptTemplate, Tag } from '../types'; // Adjust path if moved to src/, ensure Tag is imported
import { Button } from './Button'; // Adjust path if moved to src/
import { TrashIcon, CalendarIcon, EditIcon } from './icons'; // Adjust path if moved to src/

/**
 * Props for the PromptCard component.
 */
interface PromptCardProps {
  /** The prompt template data to display. */
  template: PromptTemplate;
  /** Callback invoked when the 'Use Template' button is clicked. */
  onUse: (template: PromptTemplate) => void;
  /** Callback invoked when the 'Edit' button is clicked. */
  onEdit: (template: PromptTemplate) => void;
  /** Callback invoked when the 'Delete' button is clicked. */
  onDelete: (template: PromptTemplate) => void;
}

/**
 * Displays a single prompt template as a card in the vault view.
 */
export const PromptCard: React.FC<PromptCardProps> = ({ template, onUse, onEdit, onDelete }) => {

  /** Safely formats a date string, handling null/undefined/invalid values. */
  const getFormattedDate = (dateString: string | undefined | null): string => {
    if (!dateString) {
      return 'N/A';
    }
    try {
      // Replace space with 'T' for better JS Date compatibility
      const date = new Date(dateString.replace(' ', 'T'));
      // Check if the resulting date is valid
      if (isNaN(date.getTime())) {
        console.warn("Invalid date string encountered:", dateString); // Warn about bad data
        return 'Invalid Date';
      }
      // Return date in locale-specific format (e.g., MM/DD/YYYY)
      return date.toLocaleDateString();
    } catch (error) {
      console.error("Error formatting date:", dateString, error); // Log error
      return 'Invalid Date';
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md hover:shadow-lg transition-all duration-300 flex flex-col border border-transparent hover:border-primary-500">
      {/* Card Body */}
      <div className="p-6 flex-grow flex flex-col"> {/* Added flex flex-col */}
        {/* Title */}
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2 truncate">{template.title}</h3> {/* Changed font weight, added truncate */}
        
        {/* Description */}
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 flex-grow min-h-[5rem] line-clamp-3"> {/* Added flex-grow, min-height, line-clamp */}
          {template.description || <span className="italic text-gray-400">No description</span>} {/* Handle empty description */}
        </p>

        {/* Tags */}
        {template.tags && template.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {template.tags.map((tag) => (
              <span
                key={tag.id}
                className="px-2.5 py-0.5 bg-primary-100 dark:bg-primary-900 text-primary-800 dark:text-primary-200 rounded-full text-xs font-medium"
              >
                {tag.name}
              </span>
            ))}
          </div>
        )}

        {/* Creation Date */}
        <div className="flex items-center text-xs text-gray-400 dark:text-gray-500 whitespace-nowrap mt-auto"> {/* Added mt-auto to push to bottom */}
          <CalendarIcon className="w-4 h-4 mr-1.5 flex-shrink-0" /> {/* Added flex-shrink-0 */}
          <span>Created: {getFormattedDate(template.created_at)}</span>
        </div>
      </div>

      {/* Card Footer (Actions) */}
      <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-b-lg flex items-center justify-end space-x-2 border-t dark:border-gray-700"> {/* Added border */}
        {/* Delete Button */}
        <button
          onClick={() => onDelete(template)}
          className="p-2 text-gray-500 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-500 rounded-full hover:bg-red-100 dark:hover:bg-gray-600 transition-colors"
          aria-label="Delete template"
          title="Delete template" // Added title
        >
          <TrashIcon className="w-5 h-5" />
        </button>
        {/* Edit Button */}
        <button
          onClick={() => onEdit(template)}
          className="p-2 text-gray-500 hover:text-primary-600 dark:text-gray-400 dark:hover:text-primary-400 rounded-full hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
          aria-label="Edit template"
          title="Edit template" // Added title
        >
          <EditIcon className="w-5 h-5" />
        </button>
        {/* Use Template Button */}
        <Button variant="primary" size="sm" onClick={() => onUse(template)}>Use Template</Button>
      </div>
    </div>
  );
};