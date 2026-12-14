import { useSyncExternalStore } from 'react';

// Dismissed notification ids, shared by the bell and the Notifications page and kept in localStorage.
const KEY = 'pp-dismissed-notifications';
const listeners = new Set();
let dismissed = new Set(JSON.parse(localStorage.getItem(KEY) ?? '[]'));

function save() {
  localStorage.setItem(KEY, JSON.stringify([...dismissed].slice(-300)));
  listeners.forEach((l) => l());
}

export const dismissStore = {
  dismiss(ids) {
    dismissed = new Set([...dismissed, ...[].concat(ids)]);
    save();
  },
  restoreAll() {
    dismissed = new Set();
    save();
  },
  subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  snapshot: () => dismissed,
};

export const useDismissed = () => useSyncExternalStore(dismissStore.subscribe, dismissStore.snapshot);
