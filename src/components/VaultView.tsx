import React, { useState, useContext, useMemo } from 'react';
import { AppContext } from '../App';
import { PromptTemplate, Tag } from '../types';
import { PromptCard } from './PromptCard';
import { Button } from './Button';
import { PlusIcon, VaultIcon, TrashIcon } from './icons';
import { Modal } from './Modal';

/**
 * Props for the VaultView component.
 */
interface VaultViewProps {
  /** Callback function invoked when the 'Use Template' button is clicked on a card. */
  onUseTemplate: (template: PromptTemplate) => void;
}

/**
 * Main view for displaying, filtering, and deleting prompt templates.
 * Create/Edit logic is now handled in App.tsx.
 */
export const VaultView: React.FC<VaultViewProps> = ({ onUseTemplate }) => {
  // --- Context and State ---
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('VaultView must be used within an AppProvider');
  }
  // Get state and functions from global context
  const { templates, deleteTemplate, addToast, openModalForNew, openModalForEdit } = context;

  // State for Delete Confirmation Modal
  const [templateToDelete, setTemplateToDelete] = useState<PromptTemplate | null>(null);

  // State for Search Filter input
  const [searchQuery, setSearchQuery] = useState<string>('');

  // --- Memos ---

  /** Memoized list of templates filtered by the searchQuery. */
  const filteredTemplates = useMemo(() => {
    const lowerQuery = searchQuery.toLowerCase().trim();

    if (!lowerQuery) {
      return templates; // No search query, return all templates
    }

    if (lowerQuery.startsWith('tag:')) {
      const tagName = lowerQuery.slice(4).trim();
      if (!tagName) return templates;
      return templates.filter(t => 
        t.tags.some(tag => tag.name.toLowerCase() === tagName)
      );
    }

    return templates.filter(t => 
      t.title.toLowerCase().includes(lowerQuery) ||
      (t.description && t.description.toLowerCase().includes(lowerQuery)) ||
      t.tags.some(tag => tag.name.toLowerCase().includes(lowerQuery))
    );
  }, [templates, searchQuery]); // Re-filter when templates or query change


  // --- Delete Modal Handler ---

  /** Handles the final confirmation click in the Delete modal. */
  const handleConfirmDelete = async () => {
    if (!templateToDelete) return;

    try {
        await deleteTemplate(templateToDelete.id);
        addToast(`Template "${templateToDelete.title}" deleted.`, 'success');
        setTemplateToDelete(null); // Close the modal
    } catch(error) {
        console.error("Confirm delete error originating from VaultView:", error);
        setTemplateToDelete(null); // Still close modal on error
    }
  };

  // --- Render ---
  return (
    <div className="p-4 md:p-8">

      {/* --- Toolbar --- */}
      <div className="flex justify-end items-center gap-4 mb-6">
        <input
          type="search"
          placeholder="Filter by text or 'tag:name'..." 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full max-w-xs px-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 text-sm"
        />
        <Button onClick={openModalForNew} className="flex-shrink-0">
          <PlusIcon className="w-5 h-5 sm:mr-2" /> 
          <span className="hidden sm:inline">New Template</span>
        </Button>
      </div>

      {/* Separator Line */}
      <div className="border-b border-gray-200 dark:border-gray-700 mb-6"></div>
      
      {/* --- Main Content Area (Grid or Empty/No Results State) --- */}
      {templates.length > 0 ? (
        filteredTemplates.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredTemplates.map(template => (
              <PromptCard
                key={template.id}
                template={template}
                onUse={onUseTemplate} // <-- This line is now fixed
                onEdit={openModalForEdit}
                onDelete={setTemplateToDelete}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 px-6 bg-white dark:bg-gray-800 rounded-lg shadow-md">
            <h3 className="mt-4 text-xl font-semibold text-gray-800 dark:text-white">No Results Found</h3>
            <p className="mt-2 text-gray-600 dark:text-gray-400">
              No templates match your search for "{searchQuery}".
            </p>
          </div>
        )
      ) : (
        <div className="text-center py-16 px-6 bg-white dark:bg-gray-800 rounded-lg shadow-md">
          <VaultIcon className="w-16 h-16 mx-auto text-gray-400 dark:text-gray-500" />
          <h3 className="mt-4 text-xl font-semibold text-gray-800 dark:text-white">Your Vault is Empty</h3>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Create your first prompt template to get started.
          </p>
          <Button onClick={openModalForNew} className="mt-6">
            <PlusIcon className="w-5 h-5 mr-2" />
            Create Template
          </Button>
        </div>
      )}

      {/* --- Delete Confirmation Modal (Still local to this view) --- */}
      <Modal
        isOpen={!!templateToDelete}
        onClose={() => setTemplateToDelete(null)}
        title="Delete Template?"
        footer={
          <>
            <Button variant="secondary" onClick={() => setTemplateToDelete(null)}>Cancel</Button>
            <Button variant="danger" onClick={handleConfirmDelete}>
              <TrashIcon className="w-5 h-5 mr-2" />
              Delete
            </Button>
          </>
        }
      >
        <p className="text-gray-600 dark:text-gray-400">
          Are you sure you want to delete the template{" "}
          <strong className="text-gray-900 dark:text-white">{templateToDelete?.title}</strong>? 
          This action cannot be undone.
        </p>
      </Modal>

    </div>
  );
};