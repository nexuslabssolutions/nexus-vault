import { GeminiModel, PromptTemplate, Tag, GeneratedPrompt } from '../types';

const API_BASE_URL = '/api';

// --- Prompt CRUD Operations ---

export const getPrompts = async (): Promise<PromptTemplate[]> => {
  const response = await fetch(`${API_BASE_URL}/prompts`);
  if (!response.ok) {
    throw new Error('Failed to fetch prompts');
  }
  return response.json();
};

// We omit 'tags' (which is Tag[]) and add 'tags' (which is string[])
// This matches the backend's PromptCreate schema.
export const createPrompt = async (promptData: Omit<PromptTemplate, 'id' | 'created_at' | 'tags'> & { tags: string[] }): Promise<PromptTemplate> => {
    const response = await fetch(`${API_BASE_URL}/prompts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(promptData),
    });
    if (!response.ok) {
        throw new Error('Failed to create prompt');
    }
    return response.json();
};

export const updatePrompt = async (id: number, promptData: Omit<PromptTemplate, 'id' | 'created_at' | 'tags'> & { tags: string[] }): Promise<PromptTemplate> => {
    const response = await fetch(`${API_BASE_URL}/prompts/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(promptData),
    });
    if (!response.ok) {
        throw new Error('Failed to update prompt');
    }
    return response.json();
};


export const deletePrompt = async (id: number): Promise<void> => {
    const response = await fetch(`${API_BASE_URL}/prompts/${id}`, {
        method: 'DELETE',
    });
    if (!response.ok) {
        throw new Error('Failed to delete prompt');
    }
};

export const getTags = async (): Promise<Tag[]> => {
  const response = await fetch(`${API_BASE_URL}/tags`);
  if (!response.ok) {
    throw new Error('Failed to fetch tags');
  }
  return response.json();
};


// --- Gemini Generation ---
// Define the two possible successful response shapes
export type PlaygroundResponse = {
  text: string;
};

export type CleanPromptResponse = {
  prompts: GeneratedPrompt[];
};

/**
 * Calls the backend API to generate content.
 * @param prompt The user's prompt text.
 * @param model The selected Gemini model.
 * @param isPlaygroundMode If true, the backend will not apply the system instruction.
 * @returns The generated text.
 */
export const generateContent = async (prompt: string, model: GeminiModel, isPlaygroundMode: boolean): Promise<PlaygroundResponse | CleanPromptResponse> => {
  const response = await fetch(`${API_BASE_URL}/generate`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    // Add is_playground_mode to the request body
    body: JSON.stringify({
      prompt,
      model,
      is_playground_mode: isPlaygroundMode 
    }),
  });

  // Read the JSON body
  const data = await response.json();

  // Check if the response was OK.
  if (!response.ok) {
    // If it's not OK, 'data' contains the error details (e.g., {"detail": "..."})
    // Use optional chaining just in case 'detail' doesn't exist.
    throw new Error(data?.detail || 'Failed to generate content from the backend.');
  }

  // If it IS OK, 'data' is our successful response.
  return data;
};