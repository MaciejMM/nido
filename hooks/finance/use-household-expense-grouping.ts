"use client";

import { useCallback, useSyncExternalStore } from "react";

const STORAGE_KEY = "nido-household-expense-grouping";
const CHANGE_EVENT = "nido-household-expense-grouping";

export type HouseholdExpenseGrouping = "list" | "category";

function readGrouping(): HouseholdExpenseGrouping {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "category"
      ? "category"
      : "list";
  } catch {
    return "list";
  }
}

function subscribe(onStoreChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onStoreChange);
  window.addEventListener("storage", onStoreChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}

export function useHouseholdExpenseGrouping() {
  const grouping = useSyncExternalStore(
    subscribe,
    readGrouping,
    (): HouseholdExpenseGrouping => "list",
  );

  const setGrouping = useCallback((next: HouseholdExpenseGrouping) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      return;
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }, []);

  return { grouping, setGrouping };
}
