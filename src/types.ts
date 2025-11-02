// src/types.ts

/**
 * Represents a tag associated with a prompt template.
 */
export interface Tag {
  id: number;
  name: string;
}

/**
 * Represents a prompt template stored in the vault.
 */
export interface PromptTemplate {
  id: number;
  title: string;
  description: string; // Optional description
  content: string; // The actual prompt template text
  created_at: string; // ISO 8601 date string from backend
  tags: Tag[]; // Associated tags
}

/**
 * Available Google Gemini model identifiers used by the backend API.
 */
export enum GeminiModel {
  PRO = 'gemini-2.5-pro',
  FLASH = 'gemini-2.5-flash',
  FLASH_LITE = 'gemini-flash-lite-latest',
}

/**
 * Represents the main navigable pages within the application.
 */
export enum Page {
  VAULT = 'VAULT',
  GENERATOR = 'GENERATOR',
  SETTINGS = 'SETTINGS',
}

/**
 * Represents the available theme settings.
 */
export enum Theme {
  LIGHT = 'light',
  DARK = 'dark',
  SYSTEM = 'system', // Follow OS preference
}

/**
 * Represents the structure of a toast notification message.
 */
export interface ToastMessage {
  id: number; // Unique ID (e.g., timestamp) for React key prop
  message: string;
  type: 'success' | 'error';
}

// --- NEW TYPE ADDED ---

/**
 * Represents a single generated prompt from the "Clean Prompt Mode" (VS).
 * This is returned in the `prompts` array from the /api/generate endpoint.
 */
export interface GeneratedPrompt {
  text: string;
  probability: number;
}