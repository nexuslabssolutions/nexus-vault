import { Page, GeminiModel } from './types'; // Adjust path if moved to src/

/**
 * Defines the navigation structure and links used in the Sidebar.
 */
export const NAVIGATION_LINKS = [
  { name: 'Prompt Vault', page: Page.VAULT },
  { name: 'Generator', page: Page.GENERATOR },
  { name: 'Settings', page: Page.SETTINGS },
];

/**
 * Defines the available Gemini models for selection in the UI.
 * Maps user-friendly names to the backend API model identifiers.
 */
export const MODELS = [
  // Consider adding descriptions or capability notes here in the future
  { id: GeminiModel.PRO, name: 'Gemini 2.5 Pro' },
  { id: GeminiModel.FLASH, name: 'Gemini 2.5 Flash' },
  { id: GeminiModel.FLASH_LITE, name: 'Gemini Flash Lite' },
];