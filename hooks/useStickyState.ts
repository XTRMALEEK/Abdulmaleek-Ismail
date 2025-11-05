
import React, { useState, useEffect, useCallback } from 'react';

// Custom hook to persist state to localStorage, now aware of user and account sessions.
export function useStickyState<T>(defaultValue: T, key: string, userId?: string | null, accountId?: string | null): [T, React.Dispatch<React.SetStateAction<T>>] {
    const getStorageKey = useCallback(() => {
        // Scoped to account if accountId is provided
        if (userId && accountId) {
          return `${key}_${userId}_${accountId}`;
        }
        // Scoped to user if only userId is provided
        if (userId) {
          return `${key}_${userId}`;
        }
        // Fallback to global key
        return key;
    }, [key, userId, accountId]);

    const [value, setValue] = useState<T>(() => {
        try {
            const stickyValue = window.localStorage.getItem(getStorageKey());
            return stickyValue !== null ? JSON.parse(stickyValue) : defaultValue;
        } catch {
            return defaultValue;
        }
    });

    // Effect to update value when user or account changes
    useEffect(() => {
        try {
            const stickyValue = window.localStorage.getItem(getStorageKey());
            setValue(stickyValue !== null ? JSON.parse(stickyValue) : defaultValue);
        } catch {
             setValue(defaultValue);
        }
    // FIX: Removed `defaultValue` from the dependency array.
    // Passing a new array/object literal as the default value on each render
    // caused an infinite loop because it was always seen as a new value.
    // The hook should only reload from storage when the key or user changes.
    }, [userId, accountId, key, getStorageKey]);

    // Effect to save value when it or the key changes
    useEffect(() => {
        window.localStorage.setItem(getStorageKey(), JSON.stringify(value));
    }, [value, getStorageKey]);

    return [value, setValue];
}