import React from 'react';
import { Page } from '../types'; // Adjust path
import { NAVIGATION_LINKS } from '../constants'; // Adjust path
import { VaultIcon, GeneratorIcon, SettingsIcon, CloseIcon } from './icons'; // Adjust path

/**
 * Props for the Sidebar component.
 */
interface SidebarProps {
  /** The currently active page. */
  currentPage: Page;
  /** Callback function invoked when a navigation link is clicked. */
  onNavigate: (page: Page) => void;
  /** Controls whether the sidebar is open (for mobile). */
  isOpen: boolean;
  /** Callback function invoked when the sidebar requests to be closed (mobile overlay click or close button). */
  onClose: () => void;
}

// Map Page enum values to their corresponding icon components
const iconMap: Record<Page, React.FC<{className?: string}>> = {
    [Page.VAULT]: VaultIcon,
    [Page.GENERATOR]: GeneratorIcon,
    [Page.SETTINGS]: SettingsIcon
};

/**
 * Renders the main navigation sidebar. Handles mobile overlay and collapsing.
 */
export const Sidebar: React.FC<SidebarProps> = ({ currentPage, onNavigate, isOpen, onClose }) => {
    // Base classes for navigation links
    const baseLinkClasses = "flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors duration-200";
    // Classes for the currently active link
    const activeLinkClasses = "bg-primary-100 text-primary-700 dark:bg-primary-900/50 dark:text-white";
    // Classes for inactive links (including hover states)
    const inactiveLinkClasses = "text-gray-600 hover:bg-gray-200 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white";

    /** Handles clicking a navigation link. */
    const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, page: Page) => {
        e.preventDefault(); // Prevent default anchor tag behavior
        onNavigate(page);   // Call the navigation handler from App.tsx
        // onClose(); // Closing is now handled in App.tsx's handleNavigate
    };

    return (
        <>
            {/* Mobile Overlay (dimmed background) */}
            <div
              // Show overlay only when sidebar is open on mobile
              className={`fixed inset-0 bg-black bg-opacity-50 z-20 md:hidden transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
              onClick={onClose} // Close sidebar if overlay is clicked
              aria-hidden="true" // Hide from screen readers
            />

            {/* Sidebar Container */}
            <aside
              className={`fixed top-0 left-0 w-64 h-full bg-white dark:bg-gray-800 border-r dark:border-gray-700 p-4 z-30 transform transition-transform duration-300 ease-in-out md:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
              aria-label="Main Navigation"
            >
                {/* Sidebar Header (Logo and Close Button) */}
                <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center space-x-2">
                        <VaultIcon className="h-8 w-8 text-primary-600 dark:text-primary-400"/> {/* Added dark color */}
                        <span className="text-2xl font-bold text-gray-800 dark:text-white">Nexus Vault</span>
                    </div>
                    {/* Mobile Close Button */}
                    <button
                      onClick={onClose}
                      className="md:hidden text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-white"
                      aria-label="Close sidebar"
                    >
                        <CloseIcon className="w-6 h-6"/>
                    </button>
                </div>

                {/* Navigation Links */}
                <nav className="space-y-2">
                    {NAVIGATION_LINKS.map(link => {
                        const Icon = iconMap[link.page];
                        const isActive = currentPage === link.page;
                        return (
                        <a
                            key={link.name}
                            href="#" // Use "#" for non-navigating links
                            onClick={(e) => handleLinkClick(e, link.page)}
                            className={`${baseLinkClasses} ${isActive ? activeLinkClasses : inactiveLinkClasses}`}
                            aria-current={isActive ? 'page' : undefined} // Accessibility for current page
                        >
                            <Icon className="w-5 h-5 mr-3 flex-shrink-0"/> {/* Added flex-shrink-0 */}
                            <span className="truncate">{link.name}</span> {/* Added truncate */}
                        </a>
                        );
                    })}
                </nav>
            </aside>
        </>
    );
};