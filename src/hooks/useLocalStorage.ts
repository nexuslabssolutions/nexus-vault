import { useState, useEffect, Dispatch, SetStateAction, useCallback } from 'react'; // Added useCallback

/**
 * Custom React hook that syncs state with browser localStorage.
 * Provides a useState-like interface but persists the value across sessions.
 *
 * @template T The type of the value to be stored.
 * @param {string} key The unique key for this value in localStorage.
 * @param {T} initialValue The value to use if nothing is found in localStorage or on server-side render.
 * @returns {[T, Dispatch<SetStateAction<T>>]} A tuple containing the current state value and a function to update it.
 */
export function useLocalStorage<T>(key: string, initialValue: T): [T, Dispatch<SetStateAction<T>>] {

  // Function to read the value from localStorage
  const readValue = useCallback((): T => {
    // Prevent build errors during server-side rendering
    if (typeof window === 'undefined') {
      return initialValue;
    }

    try {
      const item = window.localStorage.getItem(key);
      // Parse stored JSON or return initialValue if item doesn't exist or parsing fails
      return item ? (JSON.parse(item) as T) : initialValue;
    } catch (error) {
      console.warn(`Error reading localStorage key “${key}”:`, error);
      return initialValue; // Return initial value on error
    }
  }, [initialValue, key]); // Dependencies for useCallback

  // State to store our value
  // Pass initial state function to useState so logic is only executed once
  const [storedValue, setStoredValue] = useState<T>(readValue);

  // Return a wrapped version of useState's setter function that persists the new value
  const setValue: Dispatch<SetStateAction<T>> = useCallback((value) => {
    // Prevent build errors during server-side rendering
    if (typeof window === 'undefined') {
      console.warn(`Tried setting localStorage key “${key}” even though environment is not a client`);
    }

    try {
      // Allow value to be a function (like useState's setter)
      const newValue = value instanceof Function ? value(storedValue) : value;
      // Save state
      setStoredValue(newValue);
      // Save to local storage
      window.localStorage.setItem(key, JSON.stringify(newValue));
    } catch (error) {
      console.error(`Error setting localStorage key “${key}”:`, error);
    }
  }, [key, storedValue]); // Dependencies for useCallback

  // Effect to update state if localStorage changes in another tab/window
  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === key && event.newValue !== null) {
        try {
          setStoredValue(JSON.parse(event.newValue) as T);
        } catch (error) {
          console.warn(`Error parsing localStorage change for key "${key}":`, error);
        }
      }
    };

    // Listen for changes
    window.addEventListener('storage', handleStorageChange);

    // Read the value again in case it changed between initial render and effect running
    setStoredValue(readValue());

    // Cleanup listener on unmount
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
    // Only run on mount and if key/readValue change (which they shouldn't often)
  }, [key, readValue]);

  // Return the state value and the setter function
  return [storedValue, setValue];
}