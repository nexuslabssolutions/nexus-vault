import React, { createContext, useState, useEffect, useCallback } from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { VaultView } from './components/VaultView';
import { GeneratorView } from './components/GeneratorView';
import { SettingsView } from './components/SettingsView';
import { ToastContainer } from './components/Toast';
import { useLocalStorage } from './hooks/useLocalStorage';
import { Page, Theme, PromptTemplate, ToastMessage, GeminiModel, Tag } from './types';
import { NAVIGATION_LINKS } from './constants';
import * as api from './services/apiService';
import { UseTemplateModal } from './components/UseTemplateModal';
// --- 1. Import new components ---
import { Modal } from './components/Modal';
import { Button } from './components/Button';
import { CloseIcon } from './components/icons';

/**
 * Defines the shape of the application's global context.
 */
interface AppContextType {
  // ... (existing context type)
  theme: Theme;
  setTheme: (theme: Theme) => void;
  templates: PromptTemplate[];
  addTemplate: (template: Omit<PromptTemplate, 'id' | 'created_at' | 'tags'> & { tags: string[] }) => Promise<void>;
  updateTemplate: (template: Omit<PromptTemplate, 'tags'> & { tags: string[] }) => Promise<void>;
  deleteTemplate: (id: number) => Promise<void>;
  addToast: (message: string, type?: 'success' | 'error') => void;
  selectedModel: GeminiModel;
  setSelectedModel: (model: GeminiModel) => void;
  fetchPrompts: () => Promise<void>;

  // --- 2. Add functions to context for VaultView ---
  openModalForNew: () => void;
  openModalForEdit: (template: PromptTemplate) => void;
}

/**
 * React Context for providing global state and actions throughout the app.
 */
export const AppContext = createContext<AppContextType | null>(null);

/**
 * Root application component. Manages global state, routing, and layout.
 */
const App: React.FC = () => {
  // --- State ---
  const [theme, setTheme] = useLocalStorage<Theme>('theme', Theme.SYSTEM);
  const [templates, setTemplates] = useState<PromptTemplate[]>([]);
  const [selectedModel, setSelectedModel] = useLocalStorage<GeminiModel>('selected-model', GeminiModel.FLASH);

  const [currentPage, setCurrentPage] = useState<Page>(Page.VAULT);
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [initialPrompt, setInitialPrompt] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [templateToUse, setTemplateToUse] = useState<PromptTemplate | null>(null);

  // --- 3. LIFTED STATE (from VaultView) ---
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<PromptTemplate | null>(null);
  const [templateTitle, setTemplateTitle] = useState('');
  const [templateDescription, setTemplateDescription] = useState('');
  const [templateContent, setTemplateContent] = useState('');
  const [currentTags, setCurrentTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');

  // --- Effects ---

  /** Apply theme (light/dark) class to the HTML element. */
  useEffect(() => {
    // ... (existing theme effect)
    const root = window.document.documentElement;
    const isDark =
      theme === Theme.DARK ||
      (theme === Theme.SYSTEM && window.matchMedia('(prefers-color-scheme: dark)').matches);
      root.classList.toggle('dark', isDark);
    }, [theme]);

    /** Function to display toast notifications. */
    const addToast = useCallback((message: string, type: 'success' | 'error' = 'success') => {
      // ... (existing addToast function)
      const newToast: ToastMessage = { id: Date.now(), message, type };
      setToasts(prevToasts => [...prevToasts, newToast].slice(-5));
    }, []);

  /** Fetches prompt templates from the backend API. */
  const fetchPrompts = useCallback(async () => {
    // ... (existing fetchPrompts function)
    try {
      setIsLoading(true);
      const fetchedPrompts = await api.getPrompts();
      setTemplates(fetchedPrompts);
    } catch (error) {
      console.error("Fetch prompts error:", error);
      addToast('Failed to load prompts from the server.', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [addToast]);

  /** Fetch prompts on initial component mount. */
  useEffect(() => {
    fetchPrompts();
  }, [fetchPrompts]);

  // --- Global Keyboard Shortcuts ---
  useEffect(() => {
    const handleGlobalKeyDown = (event: KeyboardEvent) => {
      // Check for Ctrl+Alt+N or Cmd+Alt+N
      if ((event.ctrlKey || event.metaKey) && event.altKey && event.key === 'n') {
        event.preventDefault();
        // Check if another modal is already open
        if (!isEditModalOpen && !templateToUse) {
          openModalForNew();
        }
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => {
      window.removeEventListener('keydown', handleGlobalKeyDown);
    };
    // Dependencies ensure we get the latest state
  }, [isEditModalOpen, templateToUse]);


  // --- CRUD Operations ---

  /** Creates a new prompt template via the API and updates local state. */
  const addTemplate = async (templateData: Omit<PromptTemplate, 'id' | 'created_at' | 'tags'> & { tags: string[] }) => {
    // ... (existing addTemplate function)
    try {
      const newTemplate = await api.createPrompt(templateData);
      setTemplates(prev => [...prev, newTemplate]);
      addToast('Template created successfully!', 'success');
    } catch (error) {
      console.error("Create template error:", error);
      addToast('Failed to create template.', 'error');
    }
  };

  /** Updates an existing prompt template via the API and updates local state. */
  const updateTemplate = async (updatedTemplate: Omit<PromptTemplate, 'tags'> & { tags: string[] }) => {
     // ... (existing updateTemplate function)
     try {
       const { id, tags, created_at, ...restData } = updatedTemplate;
       const dataToSend = { ...restData, tags: tags };
       const returnedTemplate = await api.updatePrompt(id, dataToSend);
       setTemplates(templates.map(t => t.id === id ? returnedTemplate : t));
       addToast('Template updated successfully!', 'success');
     } catch (error) {
       console.error("Update template error:", error);
       addToast('Failed to update template.', 'error');
     }
  };

  /** Deletes a prompt template via the API and updates local state. */
  const deleteTemplate = async (id: number) => {
    // ... (existing deleteTemplate function)
    try {
      await api.deletePrompt(id);
      setTemplates(templates.filter(t => t.id !== id));
    } catch (error) {
      console.error("Delete template error:", error);
      addToast('Failed to delete template.', 'error');
    }
  };

  // --- 5. LIFTED MODAL FUNCTIONS (from VaultView) ---

  /** Opens the modal in 'Create New' mode, clearing form fields. */
  const openModalForNew = () => {
    setEditingTemplate(null);
    setTemplateTitle('');
    setTemplateDescription('');
    setTemplateContent('');
    setCurrentTags([]);
    setTagInput('');
    setIsEditModalOpen(true);
  };
  
  /** Opens the modal in 'Edit' mode, populating fields with the selected template's data. */
  const openModalForEdit = (template: PromptTemplate) => {
    setEditingTemplate(template);
    setTemplateTitle(template.title);
    setTemplateDescription(template.description || '');
    setTemplateContent(template.content);
    setCurrentTags(template.tags.map(tag => tag.name));
    setTagInput('');
    setIsEditModalOpen(true);
  };
  
  /** Closes the Create/Edit modal and resets related state. */
  const closeModal = () => {
    setIsEditModalOpen(false);
    setEditingTemplate(null);
  };
  
  /** Handles saving a new or edited template. */
  const handleSave = async () => {
    if (!templateTitle.trim() || !templateContent.trim()) {
      addToast('Title and content are required.', 'error');
      return;
    }
    
    const promptData = {
      title: templateTitle,
      description: templateDescription.trim() || null,
      content: templateContent,
      tags: currentTags
    };
    
    try {
        if (editingTemplate) {
          await updateTemplate({ ...editingTemplate, ...promptData });
        } else {
          await addTemplate(promptData);
        }
        closeModal();
    } catch (error) {
        console.error("Save template error:", error);
    }
  };

  /** Creates new tags from the tagInput state, splitting by comma. */
  const addTag = () => {
    const newTags = tagInput
      .split(',') // 1. Split the input by commas
      .map(tag => tag.trim().toLowerCase()) // 2. Trim whitespace and lowercase each one
      .filter(tag => tag.length > 0) // 3. Remove any empty strings
      .filter(tag => !currentTags.includes(tag)); // 4. Filter out any tags we already have

    // Use a Set to filter out duplicates from the new batch (e.g., "tag1, tag1")
    const uniqueNewTags = [...new Set(newTags)];

    if (uniqueNewTags.length > 0) {
      setCurrentTags([...currentTags, ...uniqueNewTags]);
    }
    setTagInput(''); // Clear the input
  };

  /** Handles keydown events in the tag input field. */
  const handleTagInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTag(); // <-- Use the new function
    } else if (e.key === 'Backspace' && tagInput === '') {
      e.preventDefault();
      setCurrentTags(currentTags.slice(0, -1));
    }
  };

  /** Handles the blur event on the tag input (for mobile). */
  const handleTagInputBlur = () => {
    if (tagInput.trim()) {
      addTag();
    }
  };

  /** Removes a tag from the current list. */
  const removeTag = (tagToRemove: string) => {
    setCurrentTags(currentTags.filter(tag => tag !== tagToRemove));
  };
  
  /** Handles Ctrl+Enter in the modal textarea. */
  const handleModalKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault();
      handleSave();
    }
  };

  // --- UI Handlers ---

  /** Removes a toast notification by its ID. */
  const dismissToast = (id: number) => {
    setToasts(prevToasts => prevToasts.filter(toast => toast.id !== id));
  };

  /** Handles navigation between main pages. */
  const handleNavigate = (page: Page) => {
    setCurrentPage(page);
    setSidebarOpen(false);
  };

  /** Renders the main content area based on the currentPage state. */
  const renderPage = () => {
    if (isLoading) {
        return <div className="flex items-center justify-center h-full p-8">Loading...</div>
    }
    switch (currentPage) {
      case Page.VAULT:
        return <VaultView onUseTemplate={(template) => setTemplateToUse(template)} />;
      case Page.GENERATOR:
        return <GeneratorView
                 initialPrompt={initialPrompt}
                 onPromptUsed={() => setInitialPrompt('')}
               />;
      case Page.SETTINGS:
        return <SettingsView />;
      default:
        return <GeneratorView />;
    }
  };

  const pageTitle = NAVIGATION_LINKS.find(link => link.page === currentPage)?.name || 'Generator';

  // --- Render ---
  return (
    <AppContext.Provider value={{
      theme, setTheme,
      templates, addTemplate, updateTemplate, deleteTemplate,
      addToast,
      selectedModel, setSelectedModel,
      fetchPrompts,
      openModalForNew, // Pass new functions to context
      openModalForEdit
    }}>
      <div className="flex h-dvh bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
        <Sidebar
          currentPage={currentPage}
          onNavigate={handleNavigate}
          isOpen={isSidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />
        <div className="flex-1 flex flex-col overflow-hidden md:ml-64">
          <Header pageTitle={pageTitle} onMenuClick={() => setSidebarOpen(true)} />
          <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 dark:bg-gray-900">
            {renderPage()}
          </main>
        </div>
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />

        {/* UseTemplateModal (Existing) */}
        {templateToUse && (
          <UseTemplateModal
            template={templateToUse}
            onClose={() => setTemplateToUse(null)}
          />
        )}

        {/* --- 6. RENDER THE LIFTED MODAL --- */}
        <Modal
          isOpen={isEditModalOpen}
          onClose={closeModal}
          title={editingTemplate ? 'Edit Prompt Template' : 'Create New Prompt Template'}
          footer={
            <>
              <Button variant="secondary" onClick={closeModal}>Cancel</Button>
              <Button 
                onClick={handleSave} 
                disabled={!templateTitle.trim() || !templateContent.trim()} 
              >
                {editingTemplate ? 'Save Changes' : 'Create Template'}
              </Button>
            </>
          }
        >
          <div className="space-y-4">
            <div>
              <label htmlFor="edit-title" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Title</label>
              <input
                type="text" id="edit-title" value={templateTitle}
                onChange={(e) => setTemplateTitle(e.target.value)}
                className="w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                placeholder="e.g., Marketing Copy Generator" required
              />
            </div>
            <div>
              <label htmlFor="edit-description" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description (Optional)</label>
              <textarea
                id="edit-description" rows={3} value={templateDescription}
                onChange={(e) => setTemplateDescription(e.target.value)}
                className="w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                placeholder="A brief explanation of what this template does."
              />
            </div>
            <div>
              <label htmlFor="edit-tags" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Tags</label>
              <div className="flex flex-wrap items-center gap-2 p-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md">
                {currentTags.map((tag) => (
                  <span key={tag} className="flex items-center gap-1.5 px-2 py-0.5 bg-primary-100 dark:bg-primary-900 text-primary-800 dark:text-primary-200 rounded-full text-sm font-medium">
                    {tag}
                    <button type="button" onClick={() => removeTag(tag)} className="text-primary-600 dark:text-primary-300 hover:text-primary-800 dark:hover:text-primary-100">
                      <CloseIcon className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
                <input
                  type="text" id="edit-tags" value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={handleTagInputKeyDown}
                  onBlur={handleTagInputBlur} // <-- ADD THIS LINE
                  className="flex-grow p-0 bg-transparent border-none focus:outline-none focus:ring-0 text-sm"
                  placeholder={currentTags.length > 0 ? '' : "Add tags (press Enter or Comma)..."}
                />
              </div>
            </div>
            <div>
              <label htmlFor="edit-content" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Prompt Content</label>
              <textarea
                id="edit-content" rows={8} value={templateContent}
                onChange={(e) => setTemplateContent(e.target.value)}
                onKeyDown={handleModalKeyDown}
                className="w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                placeholder="Enter template. Use {{variable}} for placeholders." required
              />
            </div>
          </div>
        </Modal>

      </div>
    </AppContext.Provider>
  );
};

export default App;