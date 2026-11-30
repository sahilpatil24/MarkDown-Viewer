/**
 * Text-editing helpers for the editor textarea.
 * Edits go through execCommand when possible so the browser's native undo stack keeps working.
 */
export function replaceRange(ta, start, end, text, selStart = start + text.length, selEnd = selStart) {
  ta.focus();
  ta.setSelectionRange(start, end);
  let ok = false;
  try {
    ok = text === '' ? document.execCommand('delete') : document.execCommand('insertText', false, text);
  } catch {
    ok = false;
  }
  if (!ok) {
    ta.setRangeText(text, start, end, 'end');
    ta.dispatchEvent(new Event('input', { bubbles: true }));
  }
  ta.setSelectionRange(selStart, selEnd);
}

function wrap(ta, prefix, suffix, placeholder) {
  const { value, selectionStart: s, selectionEnd: e } = ta;
  const sel = value.slice(s, e);
  const p = prefix.length;
  if (sel && value.slice(s - p, s) === prefix && value.slice(e, e + suffix.length) === suffix) {
    replaceRange(ta, s - p, e + suffix.length, sel, s - p, s - p + sel.length);
    return;
  }
  const inner = sel || placeholder;
  replaceRange(ta, s, e, prefix + inner + suffix, s + p, s + p + inner.length);
}

function toggleLines(ta, { has, add, remove }) {
  const { value, selectionStart: s, selectionEnd: e } = ta;
  const ls = value.lastIndexOf('\n', s - 1) + 1;
  const leRaw = value.indexOf('\n', e);
  const le = leRaw === -1 ? value.length : leRaw;
  const lines = value.slice(ls, le).split('\n');
  const all = lines.every(has);
  const out = lines.map((line, i) => (all ? remove(line) : add(line, i))).join('\n');
  replaceRange(ta, ls, le, out, ls, ls + out.length);
}

export function applyFormat(ta, kind) {
  if (!ta) return;
  const { value, selectionStart: s, selectionEnd: e } = ta;
  switch (kind) {
    case 'bold':
      return wrap(ta, '**', '**', 'bold text');
    case 'italic':
      return wrap(ta, '_', '_', 'italic text');
    case 'code':
      return wrap(ta, '`', '`', 'code');
    case 'link': {
      const sel = value.slice(s, e);
      if (sel) {
        const text = `[${sel}](url)`;
        return replaceRange(ta, s, e, text, s + sel.length + 3, s + sel.length + 6);
      }
      return replaceRange(ta, s, e, '[link text](https://)', s + 1, s + 10);
    }
    case 'heading':
      return toggleLines(ta, {
        has: (l) => l.startsWith('## '),
        add: (l) => '## ' + l.replace(/^#{1,6}\s+/, ''),
        remove: (l) => l.replace(/^#{1,6}\s+/, ''),
      });
    case 'quote':
      return toggleLines(ta, {
        has: (l) => l.startsWith('> '),
        add: (l) => '> ' + l,
        remove: (l) => l.replace(/^>\s?/, ''),
      });
    case 'ul':
      return toggleLines(ta, {
        has: (l) => /^\s*[-*+]\s/.test(l),
        add: (l) => '- ' + l,
        remove: (l) => l.replace(/^(\s*)[-*+]\s/, '$1'),
      });
    case 'ol':
      return toggleLines(ta, {
        has: (l) => /^\s*\d+\.\s/.test(l),
        add: (l, i) => `${i + 1}. ${l}`,
        remove: (l) => l.replace(/^(\s*)\d+\.\s/, '$1'),
      });
    case 'task':
      return toggleLines(ta, {
        has: (l) => /^\s*-\s\[[ xX]\]\s/.test(l),
        add: (l) => '- [ ] ' + l,
        remove: (l) => l.replace(/^(\s*)-\s\[[ xX]\]\s/, '$1'),
      });
    case 'codeblock': {
      const sel = value.slice(s, e);
      const lead = s > 0 && value[s - 1] !== '\n' ? '\n' : '';
      const text = `${lead}\`\`\`\n${sel}\n\`\`\`\n`;
      const caret = s + lead.length + 4;
      return replaceRange(ta, s, e, text, caret, caret + sel.length);
    }
    default:
  }
}
