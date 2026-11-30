export function getStats(text) {
  const trimmed = text.trim();
  const words = trimmed ? trimmed.split(/\s+/).length : 0;
  return {
    words,
    chars: text.length,
    lines: text.split('\n').length,
    minutes: Math.max(1, Math.ceil(words / 220)),
  };
}

export function formatBytes(chars) {
  if (chars < 1024) return `${chars} B`;
  if (chars < 1024 * 1024) return `${(chars / 1024).toFixed(1)} KB`;
  return `${(chars / (1024 * 1024)).toFixed(1)} MB`;
}

export function timeAgo(ts) {
  const diff = Math.max(0, Date.now() - ts);
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} hr ago`;
  const d = Math.floor(h / 24);
  return d === 1 ? 'yesterday' : `${d} days ago`;
}

export function ensureMdName(name) {
  const base = (name || 'Untitled').trim().replace(/[\\/:*?"<>|]+/g, '-').replace(/\.(md|markdown|txt)$/i, '');
  return `${base || 'Untitled'}.md`;
}
