export type SavedText = {
  readonly subscribe: (onChange: () => void) => () => void;
  readonly read: () => string | null;
  readonly write: (value: string) => boolean;
};

/** One piece of text kept in this browser under `key`. Works with React's useSyncExternalStore.
 *  `write` returns false, and `read` returns null, when the browser blocks storage. */
export const createSavedText = (key: string): SavedText => {
  const listeners = new Set<() => void>();
  return {
    subscribe: (onChange) => {
      listeners.add(onChange);
      window.addEventListener("storage", onChange);
      return () => {
        listeners.delete(onChange);
        window.removeEventListener("storage", onChange);
      };
    },
    read: () => {
      try {
        return window.localStorage.getItem(key);
      } catch {
        return null;
      }
    },
    write: (value) => {
      try {
        window.localStorage.setItem(key, value);
        listeners.forEach((notify) => notify());
        return true;
      } catch {
        return false;
      }
    },
  };
};
