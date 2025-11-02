import React from 'react';
import { MenuIcon } from './icons'; // Adjust path if moved to src/

/**
 * Props for the Header component.
 */
interface HeaderProps {
  /** The title to display in the header. */
  pageTitle: string;
  /** Callback function invoked when the mobile menu button is clicked. */
  onMenuClick: () => void;
}

/**
 * Renders the top header bar, including the page title and mobile menu toggle.
 */
export const Header: React.FC<HeaderProps> = ({ pageTitle, onMenuClick }) => {
  return (
    <header className="bg-white dark:bg-gray-800 shadow-md p-4 flex items-center justify-between z-10 sticky top-0">
      <div className="flex items-center">
          {/* Mobile Menu Button (Hamburger Icon) */}
          <button
            onClick={onMenuClick}
            className="md:hidden mr-4 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors" // Added hover state
            aria-label="Open sidebar" // Added aria-label
          >
              <MenuIcon className="w-6 h-6"/>
          </button>
        <h1 className="text-xl md:text-2xl font-bold text-gray-800 dark:text-white truncate">{pageTitle}</h1> {/* Reduced size slightly, added truncate */}
      </div>
      {/* Placeholder for future elements like user profile or actions */}
      <div></div>
    </header>
  );
};