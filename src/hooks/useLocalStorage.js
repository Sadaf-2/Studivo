import { useState, useEffect, useCallback } from 'react';
import { loadState, saveState } from '@/utils/storage';

// useLocalStorage: persist a piece of state to LocalStorage.
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => loadState(key, initialValue));

  useEffect(() => {
    saveState(key, value);
  }, [key, value]);

  const reset = useCallback(() => setValue(initialValue), [initialValue]);

  return [value, setValue, reset];
}
