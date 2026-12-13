"use client";

import { useCallback, useSyncExternalStore } from "react";

const listeners = new Set<() => void>();

const subscribe = (onChange: () => void): (() => void) => {
  listeners.add(onChange);
  window.addEventListener("hashchange", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("hashchange", onChange);
  };
};

const readHash = (): string => window.location.hash;

const readOnServer = (): string => "";

/** The current URL hash, read without a hydration mismatch, plus a way to remove it without reloading. */
export const useLinkHash = (): { readonly hash: string; readonly clearHash: () => void } => {
  const hash = useSyncExternalStore(subscribe, readHash, readOnServer);
  const clearHash = useCallback(() => {
    window.history.replaceState(window.history.state, "", `${window.location.pathname}${window.location.search}`);
    listeners.forEach((notify) => notify());
  }, []);
  return { hash, clearHash };
};
