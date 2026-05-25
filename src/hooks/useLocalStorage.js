import { useState, useEffect } from 'react';

/**
 * Custom hook for managing localStorage state
 * Automatically syncs state to localStorage and loads on mount
 * 
 * @param {string} key - localStorage key
 * @param {*} initialValue - Default value if localStorage is empty
 * @returns {[*, Function]} - [value, setValue]
 */
export const useLocalStorage = (key, initialValue) => {
  const [storedValue, setStoredValue] = useState(initialValue);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const item = localStorage.getItem(key);
      setStoredValue(item ? JSON.parse(item) : initialValue);
      setIsLoaded(true);
    } catch (error) {
      console.error(`Error loading from localStorage (${key}):`, error);
      setIsLoaded(true);
    }
  }, [key, initialValue]);

  // Save to localStorage whenever value changes
  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem(key, JSON.stringify(storedValue));
    } catch (error) {
      console.error(`Error saving to localStorage (${key}):`, error);
    }
  }, [storedValue, key, isLoaded]);

  return [storedValue, setStoredValue, isLoaded];
};
