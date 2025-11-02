import React, { useEffect } from 'react';
import { ToastMessage } from '../types'; // Adjust path
import { CheckIcon, CloseIcon, InformationCircleIcon } from './icons'; // Adjust path, Added Info Icon

/**
 * Props for a single Toast notification component.
 */
interface ToastProps {
  /** The toast message data to display. */
  toast: ToastMessage;
  /** Callback function invoked when the toast requests to be dismissed (timer or close button). */
  onDismiss: (id: number) => void;
}

/**
 * Displays a single auto-dismissing toast notification.
 */
export const Toast: React.FC<ToastProps> = ({ toast, onDismiss }) => {
  /** Effect to automatically dismiss the toast after a delay. */
  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss(toast.id);
    }, 5000); // Dismiss after 5 seconds

    // Cleanup function to clear the timer if the component unmounts
    return () => {
      clearTimeout(timer);
    };
  }, [toast.id, onDismiss]); // Dependencies: only re-run if ID or dismiss function changes

  // Icon mapping based on toast type
  const Icon = toast.type === 'success' ? CheckIcon : InformationCircleIcon; // Use Info for error
  // Styling for icon container based on type
  const typeClasses = {
    success: 'bg-green-100 text-green-500 dark:bg-green-800 dark:text-green-200',
    error: 'bg-red-100 text-red-500 dark:bg-red-800 dark:text-red-200',
  };

  return (
    <div
      className="flex items-center w-full max-w-xs p-4 space-x-3 text-gray-500 bg-white rounded-lg shadow-lg dark:text-gray-400 dark:bg-gray-800 ring-1 ring-black ring-opacity-5" // Added ring
      role="alert"
      aria-live="assertive" // Accessibility for dynamic content
    >
      {/* Icon Container */}
      <div className={`inline-flex items-center justify-center flex-shrink-0 w-8 h-8 rounded-lg ${typeClasses[toast.type]}`}>
        <Icon className="w-5 h-5" />
        <span className="sr-only">{toast.type === 'success' ? 'Success' : 'Error'} icon</span> {/* Screen reader text */}
      </div>
      {/* Message Text */}
      <div className="text-sm font-normal flex-grow">{toast.message}</div>
      {/* Dismiss Button */}
      <button
        type="button" // Explicit type
        onClick={() => onDismiss(toast.id)}
        className="ml-auto -mx-1.5 -my-1.5 bg-white text-gray-400 hover:text-gray-900 rounded-lg focus:ring-2 focus:ring-gray-300 p-1.5 hover:bg-gray-100 inline-flex items-center justify-center h-8 w-8 dark:text-gray-500 dark:hover:text-white dark:bg-gray-800 dark:hover:bg-gray-700"
        aria-label="Close"
      >
        <span className="sr-only">Close</span> {/* Screen reader text */}
        <CloseIcon className="w-5 h-5" />
      </button>
    </div>
  );
};

/**
 * Props for the ToastContainer component.
 */
interface ToastContainerProps {
    /** Array of active toast messages. */
    toasts: ToastMessage[];
    /** Callback function passed down to individual Toasts for dismissal. */
    onDismiss: (id: number) => void;
}

/**
 * Renders a container in the top-right corner to display active toast notifications.
 */
export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onDismiss }) => {
    return (
        // Positioned container for toasts
        <div className="fixed top-5 right-5 z-50 space-y-4 w-full max-w-xs"> {/* Added width */}
            {/* Render each active toast */}
            {toasts.map((toast) => (
                <Toast key={toast.id} toast={toast} onDismiss={onDismiss} />
            ))}
        </div>
    );
};