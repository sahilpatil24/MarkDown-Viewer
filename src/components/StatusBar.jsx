const LABELS = { saved: 'Saved to this device', saving: 'Saving…', error: 'Could not save: storage is full' };

export default function StatusBar({ stats, cursor, showCursor, saveState }) {
  return (
    <footer className="statusbar">
      {showCursor && <span>Ln {cursor.line}, Col {cursor.col}</span>}
      <span>{stats.words.toLocaleString()} {stats.words === 1 ? 'word' : 'words'}</span>
      <span className="hide-sm">{stats.chars.toLocaleString()} characters</span>
      <span className="hide-sm">{stats.minutes} min read</span>
      <span className="spacer" />
      <span className="save" data-state={saveState} role="status">
        <i aria-hidden="true" />
        {LABELS[saveState]}
      </span>
    </footer>
  );
}
