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
  description: string;
  content: string;
  created_at: string;
  tags: Tag[];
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
  SYSTEM = 'system',
}

/**
 * Represents the structure of a toast notification message.
 */
export interface ToastMessage {
  id: number;
  message: string;
  type: 'success' | 'error';
}

/**
 * Represents a single generated prompt from the "Clean Prompt Mode" (VS).
 * This is returned in the `prompts` array from the /api/generate endpoint.
 */
export interface GeneratedPrompt {
  text: string;
  probability: number;
}