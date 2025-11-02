import React, { useEffect, useRef, ReactNode } from 'react'; // Added ReactNode
import { CloseIcon } from './icons'; // Adjust path if moved to src/

/**
 * Props for the Modal component.
 */
interface ModalProps {
  /** Controls whether the modal is open or closed. */
  isOpen: boolean;
  /** Callback function invoked when the modal requests to be closed (e.g., Escape key, overlay click). */
  onClose: () => void;
  /** The title displayed in the modal header. */
  title: string;
  /** The main content of the modal. */
  children: ReactNode; // Use ReactNode for more flexibility
  /** Optional content/buttons displayed in the modal footer. */
  footer?: ReactNode; // Use ReactNode
}

/**
 * A reusable modal dialog component with focus trapping and Escape key handling.
 */
export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children, footer }) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const previouslyFocusedElement = useRef<HTMLElement | null>(null);
  const prevIsOpen = useRef(isOpen);

  /** Effect for handling focus trapping, Escape key, and storing previously focused element. */
  useEffect(() => {
    // Focus management logic (existing code is good)
    if (isOpen && !prevIsOpen.current) {
      previouslyFocusedElement.current = document.activeElement as HTMLElement;
      // Find focusable elements within the modal
      const focusableElements = modalRef.current?.querySelectorAll<HTMLElement>(
        'button, [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])' // Exclude disabled inputs
      );
      // Focus the first element, or the modal itself if none found
      (focusableElements?.[0] || modalRef.current)?.focus();
    } else if (!isOpen && prevIsOpen.current) {
      // Restore focus to the element that had focus before modal opened
      previouslyFocusedElement.current?.focus();
    }
    prevIsOpen.current = isOpen;

    // --- Keyboard event handling (Escape and Tab) ---
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!isOpen) return; // Only handle keys if modal is open

      // Handle Escape key
      if (event.key === 'Escape') {
        onClose();
        return;
      }

      // Handle Tab key for focus trapping
      if (event.key === 'Tab') {
        const focusableElements = modalRef.current?.querySelectorAll<HTMLElement>(
          'button, [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (!focusableElements || focusableElements.length === 0) return;

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];
        const currentActive = document.activeElement;

        if (event.shiftKey) { // Shift + Tab (moving backwards)
          if (currentActive === firstElement) {
            lastElement.focus(); // Wrap to last element
            event.preventDefault();
          }
        } else { // Tab (moving forwards)
          if (currentActive === lastElement) {
            firstElement.focus(); // Wrap to first element
            event.preventDefault();
          }
        }
      }
    };

    // Add listener only when modal is open
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }

    // Cleanup function to remove listener
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
    // Re-run effect if isOpen changes, ensure onClose is stable (use useCallback in parent if needed)
  }, [isOpen, onClose]);

  // Render nothing if the modal is not open
  if (!isOpen) return null;

  // --- Render ---
  return (
    // Overlay div (for background dimming and close on click)
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black bg-opacity-50 transition-opacity animate-fade-in"
      onClick={onClose} // Close modal if overlay is clicked
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title" // Points to the h3 for accessibility
    >
      {/* Modal Content container */}
      <div
        ref={modalRef}
        // Stop clicks inside the modal from propagating to the overlay
        onClick={(e) => e.stopPropagation()}
        tabIndex={-1} // Make the modal container focusable programmatically
        className="relative w-full max-w-2xl m-4 bg-white rounded-lg shadow-xl dark:bg-gray-800 transform transition-all flex flex-col max-h-[90vh]" // Added flex, max-height
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between p-4 border-b rounded-t dark:border-gray-600 flex-shrink-0"> {/* Prevent header shrink */}
          <h3 id="modal-title" className="text-xl font-semibold text-gray-900 dark:text-white">{title}</h3>
          <button
            type="button"
            className="text-gray-400 bg-transparent hover:bg-gray-200 hover:text-gray-900 rounded-lg text-sm p-1.5 ml-auto inline-flex items-center dark:hover:bg-gray-600 dark:hover:text-white"
            onClick={onClose}
            aria-label="Close modal"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body (Scrollable) */}
        <div className="p-6 space-y-6 overflow-y-auto flex-grow"> {/* Added flex-grow */}
          {children}
        </div>

        {/* Modal Footer */}
        {footer && (
          <div className="flex items-center justify-end p-6 space-x-2 border-t border-gray-200 rounded-b dark:border-gray-600 flex-shrink-0"> {/* Added justify-end, Prevent footer shrink */}
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};