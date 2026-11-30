import { useMemo, useRef } from 'react';
import { applyFormat, replaceRange } from '../lib/edit.js';

export default function Editor({ value, onChange, taRef, onScroll, onCursor }) {
  const gutterRef = useRef(null);

  const numbers = useMemo(() => {
    const n = value.split('\n').length;
    let out = '';
    for (let i = 1; i <= n; i += 1) out += i + (i < n ? '\n' : '');
    return out;
  }, [value]);

  const reportCursor = () => {
    const ta = taRef.current;
    if (!ta) return;
    const pos = ta.selectionStart;
    const before = ta.value.slice(0, pos);
    onCursor({ line: before.split('\n').length, col: pos - before.lastIndexOf('\n') });
  };

  const onKeyDown = (e) => {
    const ta = e.currentTarget;
    const mod = e.metaKey || e.ctrlKey;

    if (mod && !e.altKey) {
      const k = e.key.toLowerCase();
      const map = { b: 'bold', i: 'italic', k: 'link' };
      if (map[k]) {
        e.preventDefault();
        applyFormat(ta, map[k]);
        return;
      }
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      const s = ta.selectionStart;
      const en = ta.selectionEnd;
      const v = ta.value;
      if (s === en && !e.shiftKey) {
        replaceRange(ta, s, en, '  ');
        return;
      }
      const ls = v.lastIndexOf('\n', s - 1) + 1;
      const leRaw = v.indexOf('\n', en);
      const le = leRaw === -1 ? v.length : leRaw;
      const lines = v.slice(ls, le).split('\n');
      const out = (e.shiftKey ? lines.map((l) => l.replace(/^( {1,2}|\t)/, '')) : lines.map((l) => '  ' + l)).join('\n');
      replaceRange(ta, ls, le, out, ls, ls + out.length);
      return;
    }

    if (e.key === 'Enter' && !e.shiftKey && !mod && !e.altKey && ta.selectionStart === ta.selectionEnd) {
      const pos = ta.selectionStart;
      const v = ta.value;
      const ls = v.lastIndexOf('\n', pos - 1) + 1;
      const leRaw = v.indexOf('\n', pos);
      const le = leRaw === -1 ? v.length : leRaw;
      if (pos !== le) return;
      const m = v.slice(ls, le).match(/^(\s*)([-*+]|\d+\.)(\s+\[[ xX]\])?\s+(.*)$/);
      if (!m) return;
      e.preventDefault();
      const [, indent, marker, task, content] = m;
      if (!content.trim()) {
        replaceRange(ta, ls, le, '', ls);
        return;
      }
      const next = /\d/.test(marker) ? `${parseInt(marker, 10) + 1}.` : marker;
      replaceRange(ta, pos, pos, `\n${indent}${next}${task ? ' [ ]' : ''} `);
    }
  };

  return (
    <div className="editor">
      <div className="gutter" ref={gutterRef} aria-hidden="true">{numbers}</div>
      <textarea
        ref={taRef}
        value={value}
        onChange={(e) => { onChange(e.target.value); reportCursor(); }}
        onScroll={(e) => {
          if (gutterRef.current) gutterRef.current.scrollTop = e.currentTarget.scrollTop;
          onScroll?.(e);
        }}
        onKeyDown={onKeyDown}
        onKeyUp={reportCursor}
        onClick={reportCursor}
        onSelect={reportCursor}
        spellCheck={false}
        autoCapitalize="off"
        autoComplete="off"
        autoCorrect="off"
        aria-label="Markdown source"
        placeholder="Start writing in Markdown…"
        wrap="off"
      />
    </div>
  );
}
