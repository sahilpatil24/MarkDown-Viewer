import Icon from './Icon.jsx';

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);
const MOD = isMac ? '⌘' : 'Ctrl+';

const GROUPS = [
  [
    { kind: 'heading', icon: 'heading', label: 'Heading' },
    { kind: 'bold', icon: 'bold', label: 'Bold', key: 'B' },
    { kind: 'italic', icon: 'italic', label: 'Italic', key: 'I' },
  ],
  [
    { kind: 'link', icon: 'link', label: 'Link', key: 'K' },
    { kind: 'code', icon: 'code', label: 'Inline code' },
    { kind: 'codeblock', icon: 'codeblock', label: 'Code block' },
  ],
  [
    { kind: 'quote', icon: 'quote', label: 'Quote' },
    { kind: 'ul', icon: 'list', label: 'Bulleted list' },
    { kind: 'ol', icon: 'olist', label: 'Numbered list' },
    { kind: 'task', icon: 'task', label: 'Task list' },
  ],
];

export default function FormatBar({ onFormat }) {
  return (
    <div className="format-bar" role="toolbar" aria-label="Formatting">
      {GROUPS.map((group, i) => (
        <div className="format-group" key={i}>
          {group.map((b) => (
            <button
              key={b.kind}
              type="button"
              className="icon-btn flat"
              aria-label={b.label}
              title={b.key ? `${b.label} (${MOD}${b.key})` : b.label}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => onFormat(b.kind)}
            >
              <Icon name={b.icon} size={16} />
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}
