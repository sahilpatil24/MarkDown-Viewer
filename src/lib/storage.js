export const KEYS = {
  doc: 'markdown-studio:doc',
  recent: 'markdown-studio:recent',
  prefs: 'markdown-studio:prefs',
};

const MAX_RECENT = 6;
const MAX_RECENT_CHARS = 2_000_000;

export function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

const makeId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

/** Returns a new recent-files list with `doc` at the top. Older entries are trimmed to stay within the storage budget. */
export function addToRecent(list, doc) {
  if (!doc.content || !doc.content.trim()) return list;
  const next = [
    { id: makeId(), name: doc.name, content: doc.content, updatedAt: Date.now() },
    ...list.filter((item) => item.name !== doc.name || item.content !== doc.content),
  ].slice(0, MAX_RECENT);

  let total = 0;
  const trimmed = [];
  for (const item of next) {
    total += item.content.length;
    if (total > MAX_RECENT_CHARS && trimmed.length > 0) break;
    trimmed.push(item);
  }
  return trimmed;
}
