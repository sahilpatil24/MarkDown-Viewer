export default function Toc({ headings, activeId, onJump }) {
  const min = Math.min(...headings.map((h) => h.level));
  return (
    <nav className="toc" aria-label="Table of contents">
      <p className="toc-title">On this page</p>
      <ul>
        {headings.map((h) => (
          <li key={h.id}>
            <button
              type="button"
              className="toc-item"
              data-active={h.id === activeId}
              aria-current={h.id === activeId ? 'location' : undefined}
              style={{ paddingLeft: 14 + (h.level - min) * 14 }}
              onClick={() => onJump(h.id)}
            >
              {h.text}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
