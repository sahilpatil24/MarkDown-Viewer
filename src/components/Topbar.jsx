import Icon from './Icon.jsx';
import Menu, { MenuItem, MenuLabel, MenuDivider } from './Menu.jsx';
import { formatBytes, timeAgo } from '../lib/stats.js';

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);
const MOD = isMac ? '⌘' : 'Ctrl+';

const MODES = [
  { id: 'editor', label: 'Editor', icon: 'edit' },
  { id: 'split', label: 'Split', icon: 'columns' },
  { id: 'viewer', label: 'Viewer', icon: 'book' },
];

export default function Topbar({
  name, onName, mode, onMode, allowSplit, theme, onTheme, recent,
  onNew, onOpen, onOpenRecent, onDeleteRecent, onDownload, onExportHtml,
  onCopyMarkdown, onCopyHtml, onPrint,
}) {
  const modes = allowSplit ? MODES : MODES.filter((m) => m.id !== 'split');
  const dark = theme === 'dark';

  return (
    <header className="topbar">
      <a className="brand" href="/" aria-label="Markdown Studio">
        <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
          <rect width="32" height="32" rx="9" fill="var(--accent)" />
          <path d="M7.5 22V10l4.5 6 4.5-6v12" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M23 11.5v8m-3-3 3 3 3-3" fill="none" stroke="rgba(255,255,255,.7)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="brand-name">Markdown Studio</span>
      </a>

      <label className="doc-title">
        <span className="sr-only">Document name</span>
        <Icon name="file" size={15} />
        <input
          value={name}
          onChange={(e) => onName(e.target.value)}
          onBlur={() => !name.trim() && onName('Untitled.md')}
          maxLength={80}
          spellCheck={false}
        />
      </label>

      <div className="spacer" />

      <div className="segmented" role="group" aria-label="View mode">
        {modes.map((m) => (
          <button
            key={m.id}
            type="button"
            className="seg-btn"
            aria-pressed={mode === m.id}
            title={m.label}
            onClick={() => onMode(m.id)}
          >
            <Icon name={m.icon} size={15} />
            <span className="seg-label">{m.label}</span>
          </button>
        ))}
      </div>

      <div className="actions">
        <Menu icon="history" ariaLabel="Recent documents" wide>
          <MenuItem icon="filePlus" onClick={onNew}>New document</MenuItem>
          <MenuDivider />
          <MenuLabel>Recent</MenuLabel>
          {recent.length === 0 && <div className="menu-empty">Documents you open or replace are kept here, on this device.</div>}
          {recent.map((item) => (
            <div className="recent-row" key={item.id}>
              <button type="button" role="menuitem" className="menu-item recent-main" onClick={() => onOpenRecent(item)}>
                <Icon name="file" />
                <span className="menu-item-text">
                  <span className="recent-name">{item.name}</span>
                  <span className="recent-meta">{timeAgo(item.updatedAt)} · {formatBytes(item.content.length)}</span>
                </span>
              </button>
              <button
                type="button"
                className="icon-btn recent-delete"
                aria-label={`Remove ${item.name} from recent`}
                title="Remove"
                onClick={(e) => { e.stopPropagation(); onDeleteRecent(item.id); }}
              >
                <Icon name="trash" size={14} />
              </button>
            </div>
          ))}
        </Menu>

        <button type="button" className="btn" onClick={onOpen} title={`Open a Markdown file (${MOD}O)`} aria-label="Open file">
          <Icon name="upload" />
          <span className="btn-label">Open</span>
        </button>

        <Menu label="Export" icon="download">
          <MenuItem icon="download" shortcut={`${MOD}S`} onClick={onDownload}>Download .md</MenuItem>
          <MenuItem icon="html" onClick={onExportHtml}>Download .html</MenuItem>
          <MenuItem icon="printer" onClick={onPrint}>Print or save as PDF</MenuItem>
          <MenuDivider />
          <MenuItem icon="copy" onClick={onCopyMarkdown}>Copy Markdown</MenuItem>
          <MenuItem icon="copy" onClick={onCopyHtml}>Copy HTML</MenuItem>
        </Menu>

        <button
          type="button"
          className="icon-btn"
          onClick={onTheme}
          aria-label={`Switch to ${dark ? 'light' : 'dark'} theme`}
          title={`Switch to ${dark ? 'light' : 'dark'} theme`}
        >
          <Icon name={dark ? 'sun' : 'moon'} size={17} />
        </button>
      </div>
    </header>
  );
}
