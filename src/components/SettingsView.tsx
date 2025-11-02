import React, { useContext, useState, useRef } from 'react';
import { AppContext } from '../App'; // Adjust path if moved to src/
import { Theme } from '../types'; // Adjust path if moved to src/
import { SunIcon, MoonIcon, SettingsIcon as SystemThemeIcon, UploadIcon, DownloadIcon } from './icons'; // Renamed import, Adjust path
import { Button } from './Button'; // Adjust path

/**
 * Main view for application settings (Theme, Import/Export, API Info).
 */
export const SettingsView: React.FC = () => {
    // --- Context and State ---
    const context = useContext(AppContext);
    if (!context) {
        throw new Error('SettingsView must be used within an AppProvider');
    }
    const { theme, setTheme, addToast, fetchPrompts } = context;

    const themeOptions = [
        { value: Theme.LIGHT, label: 'Light', icon: <SunIcon className="w-5 h-5" /> },
        { value: Theme.DARK, label: 'Dark', icon: <MoonIcon className="w-5 h-5" /> },
        { value: Theme.SYSTEM, label: 'System', icon: <SystemThemeIcon className="w-5 h-5" /> }, // Use renamed icon
    ];

    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [isImporting, setIsImporting] = useState<boolean>(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // --- Handlers ---

    /** Handles changes to the file input field. Validates file type. */
    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0]; // Use optional chaining
        if (file) {
            if (file.type === "application/json") {
                setSelectedFile(file);
            } else {
                addToast("Invalid file type. Please select a JSON file.", "error");
                setSelectedFile(null);
                // Clear the input value if invalid
                event.target.value = ""; // More direct way to clear
            }
        } else {
            setSelectedFile(null);
        }
    };

    /** Handles the click event for the import button. Posts file to API. */
    const handleImport = async () => {
        if (!selectedFile) {
            addToast("Please select a file to import.", "error");
            return;
        }

        setIsImporting(true);
        const formData = new FormData();
        formData.append('file', selectedFile);

        try {
            const response = await fetch('/api/import', { method: 'POST', body: formData });
            const result = await response.json(); // Always parse JSON

            if (!response.ok) {
                // Throw error with detail from backend response
                throw new Error(result.detail || `Import failed with status: ${response.status}`);
            }

            addToast(result.message || 'Import successful!', 'success');
            await fetchPrompts(); // Refresh prompt list after successful import

        } catch (error) {
             const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
            addToast(`Import failed: ${errorMessage}`, 'error');
            console.error("Import error:", error);
        } finally {
            setIsImporting(false);
            setSelectedFile(null);
            // Clear the file input visually using the ref
             if (fileInputRef.current) {
               fileInputRef.current.value = "";
             }
        }
    };

    // --- Render ---
    return (
        <div className="p-4 md:p-8 space-y-8">

            {/* --- Appearance Section --- */}
            <section className="max-w-md bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white">Appearance</h3>
                <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                    Choose how Nexus Vault looks. Select system to use your OS preference.
                </p>
                {/* Theme selection buttons */}
                <div className="mt-4 grid grid-cols-3 gap-4">
                    {themeOptions.map(option => (
                        <button
                            key={option.value}
                            type="button" // Explicitly set type
                            onClick={() => setTheme(option.value)}
                            // Apply dynamic classes based on selection
                            className={`flex flex-col items-center justify-center p-4 border rounded-lg transition-colors duration-200 ${
                                theme === option.value
                                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30 ring-2 ring-primary-500 text-primary-700 dark:text-primary-200' // Added text color for active
                                    : 'border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300' // Added base text color
                            }`}
                        >
                            {option.icon}
                            <span className="mt-2 text-sm font-medium">{option.label}</span>
                        </button>
                    ))}
                </div>
            </section>

            {/* --- Data Management Section --- */}
            <section className="max-w-md bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white">Data Management</h3>
                <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                    Export your vault for backup or import data from a previous export.
                </p>
                {/* Export Button (as a styled link for direct download) */}
                <div className="mt-4">
                    <a
                        href="/api/export"
                        download="nexus_vault_export.json"
                        className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 dark:bg-primary-500 dark:hover:bg-primary-600"
                    >
                        <DownloadIcon className="w-5 h-5 mr-2" />
                        Export Vault
                    </a>
                </div>
                {/* Import Section */}
                <div className="mt-6 border-t border-gray-200 dark:border-gray-700 pt-6">
                    <h4 className="text-md font-medium text-gray-900 dark:text-white">Import Vault</h4>
                     <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                        Import templates from a <code className="font-mono bg-gray-100 dark:bg-gray-700 p-0.5 rounded text-xs">.json</code> file. New templates will be added.
                    </p>
                    {/* File input and Import button */}
                    <div className="mt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept=".json,application/json"
                            onChange={handleFileChange}
                            aria-label="Select JSON file to import" // Added aria-label
                            className="block w-full text-sm text-gray-500 dark:text-gray-400 border border-gray-300 dark:border-gray-600 rounded-md cursor-pointer focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500
                                file:mr-4 file:py-2 file:px-4 file:rounded-l-md file:border-0 file:cursor-pointer
                                file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-700
                                hover:file:bg-primary-100 dark:file:bg-primary-900/50 dark:file:text-primary-300 dark:hover:file:bg-primary-900"
                        />
                        <Button
                            onClick={handleImport}
                            disabled={!selectedFile || isImporting}
                            className="flex-shrink-0 w-full sm:w-auto" // Adjusted width for mobile
                        >
                            <UploadIcon className="w-5 h-5 mr-2" />
                            {isImporting ? 'Importing...' : 'Import'}
                        </Button>
                    </div>
                    {/* Display selected filename */}
                     {selectedFile && (
                        <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                            Selected: {selectedFile.name}
                        </p>
                    )}
                </div>
            </section>

            {/* --- API Configuration Section --- */}
            <section className="max-w-md bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white">API Configuration</h3>
                <div className="mt-2 p-4 text-sm bg-blue-50 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 rounded-lg">
                     <p>For security, the Gemini API Key is configured via the <code className="font-mono bg-blue-100 dark:bg-blue-800/50 px-1 py-0.5 rounded">API_KEY</code> environment variable in your self-hosted setup. It cannot be changed here.</p> {/* Improved formatting */}
                </div>
            </section>

        </div>
    );
};