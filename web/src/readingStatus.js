export const readingStatuses = [
  { value: "to-read", label: "À lire" },
  { value: "reading", label: "En cours" },
  { value: "finished", label: "Terminé" },
];

export function getReadingStatus(statuses, bookId) {
  const value = statuses[bookId];
  return readingStatuses.some((status) => status.value === value) ? value : "to-read";
}

export function updateReadingStatus(statuses, bookId, value) {
  if (!readingStatuses.some((status) => status.value === value)) return statuses;
  return { ...statuses, [bookId]: value };
}

export function removeReadingStatus(statuses, bookId) {
  const remaining = { ...statuses };
  delete remaining[bookId];
  return remaining;
}

export function readStoredValue(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value === null ? fallback : JSON.parse(value) ?? fallback;
  } catch {
    return fallback;
  }
}

export function storeValue(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // The page remains usable when browser storage is unavailable.
  }
}
