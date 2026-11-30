import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import Topbar from './components/Topbar.jsx';
import FormatBar from './components/FormatBar.jsx';
import Editor from './components/Editor.jsx';
import Preview from './components/Preview.jsx';
import Toc from './components/Toc.jsx';
import StatusBar from './components/StatusBar.jsx';
import Toast from './components/Toast.jsx';
import { useMediaQuery } from './hooks/useMediaQuery.js';
import { renderMarkdown } from './lib/markdown.js';
import { applyFormat } from './lib/edit.js';
import { buildStandaloneHtml } from './lib/exporter.js';
import { KEYS, read, write, addToRecent } from './lib/storage.js';
import { ensureMdName, getStats } from './lib/stats.js';

const STARTER = `# A little space for your ideas

Write in **Markdown** on the left and see your words take shape here. This clean, focused workspace makes it easy to go from a quick note to a polished document.

## Make it yours

Use familiar syntax to bring structure to your writing:

- Organize thoughts with headings and lists
- Add **emphasis** when a detail matters
- Include [links](https://example.com) to helpful resources
- Share a little code, like \`const idea = "great";\`

> Good writing starts with a clear thought. The rest is just getting it onto the page.

### A small code sample

\`\`\`js
function sayHello(name) {
  return \`Hello, \${name}!\`;
}
\`\`\`

## Tables and tasks

| Format | Shortcut | Result |
| ------ | -------- | ------ |
| Bold | Ctrl+B | **text** |
| Italic | Ctrl+I | _text_ |
| Link | Ctrl+K | [text](url) |

- [x] Write something
- [ ] Download it as a Markdown file

---

When you’re ready, **download your Markdown file** and keep writing anywhere.`;

const MAX_BYTES = 5 * 1024 * 1024;
const isMac = /Mac|iPhone|iPad/.test(navigator.platform);

function loadDoc() {
  const saved = read(KEYS.doc, null);
  if (saved && typeof saved.content === 'string') return { name: saved.name || 'Untitled.md', content: saved.content };
  return { name: 'Untitled.md', content: STARTER };
}

function download(filename, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function syncScroll(from, to, lock) {
  if (!from || !to) return;
  if (lock.current === from) {
    lock.current = null;
    return;
  }
  const fromMax = from.scrollHeight - from.clientHeight;
  const ratio = fromMax > 0 ? from.scrollTop / fromMax : 0;
  const target = ratio * (to.scrollHeight - to.clientHeight);
  if (Math.abs(to.scrollTop - target) > 1) {
    lock.current = to;
    to.scrollTop = target;
  }
}

export default function App() {
  const [doc, setDoc] = useState(loadDoc);
  const [prefs, setPrefs] = useState(() => {
    const saved = read(KEYS.prefs, {});
    return {
      mode: saved.mode || 'viewer',
      theme: saved.theme || document.documentElement.dataset.theme || 'light',
    };
  });
  const [recent, setRecent] = useState(() => read(KEYS.recent, []));
  const [saveState, setSaveState] = useState('saved');
  const [cursor, setCursor] = useState({ line: 1, col: 1 });
  const [headings, setHeadings] = useState([]);
  const [activeId, setActiveId] = useState('');
  const [toast, setToast] = useState('');
  const [dragging, setDragging] = useState(false);

  const taRef = useRef(null);
  const previewRef = useRef(null);
  const fileInput = useRef(null);
  const scrollLock = useRef(null);
  const toastTimer = useRef(0);
  const dragDepth = useRef(0);
  const docRef = useRef(doc);
  docRef.current = doc;

  const narrow = useMediaQuery('(max-width: 899px)');
  const wide = useMediaQuery('(min-width: 1100px)');
  const mode = narrow && prefs.mode === 'split' ? 'viewer' : prefs.mode;

  const deferred = useDeferredValue(doc.content);
  const html = useMemo(() => renderMarkdown(deferred), [deferred]);
  const stats = useMemo(() => getStats(doc.content), [doc.content]);

  const notify = useCallback((message) => {
    setToast(message);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 2200);
  }, []);

  /* theme and prefs */
  useEffect(() => {
    document.documentElement.dataset.theme = prefs.theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', prefs.theme === 'dark' ? '#0b0d12' : '#eef0f4');
    write(KEYS.prefs, prefs);
  }, [prefs]);

  useEffect(() => {
    document.title = `${doc.name} · Markdown Studio`;
  }, [doc.name]);

  /* autosave */
  const firstRun = useRef(true);
  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return undefined;
    }
    setSaveState('saving');
    const t = setTimeout(() => {
      setSaveState(write(KEYS.doc, { ...doc, updatedAt: Date.now() }) ? 'saved' : 'error');
    }, 500);
    return () => clearTimeout(t);
  }, [doc]);

  useEffect(() => {
    const flush = () => write(KEYS.doc, { ...docRef.current, updatedAt: Date.now() });
    window.addEventListener('pagehide', flush);
    return () => window.removeEventListener('pagehide', flush);
  }, []);

  /* document actions */
  const stash = useCallback((list) => {
    const current = docRef.current;
    if (current.content === STARTER) return list;
    return addToRecent(list, current);
  }, []);

  const commitRecent = (list) => {
    setRecent(list);
    write(KEYS.recent, list);
  };

  const openFile = useCallback(async (file) => {
    if (!file) return;
    if (!/\.(md|markdown|txt)$/i.test(file.name) && !file.type.startsWith('text/')) {
      notify('Open a .md, .markdown, or .txt file');
      return;
    }
    if (file.size > MAX_BYTES) {
      notify('That file is larger than 5 MB');
      return;
    }
    const content = await file.text();
    setRecent((prev) => {
      const next = stash(prev);
      write(KEYS.recent, next);
      return next;
    });
    setDoc({ name: file.name, content });
    previewRef.current && (previewRef.current.scrollTop = 0);
    notify(`Opened ${file.name}`);
  }, [notify, stash]);

  const newDocument = () => {
    commitRecent(stash(recent));
    setDoc({ name: 'Untitled.md', content: '' });
    setPrefs((p) => ({ ...p, mode: 'editor' }));
    setTimeout(() => taRef.current?.focus(), 0);
  };

  const openRecent = (item) => {
    commitRecent(stash(recent.filter((r) => r.id !== item.id)));
    setDoc({ name: item.name, content: item.content });
    notify(`Opened ${item.name}`);
  };

  const deleteRecent = (id) => commitRecent(recent.filter((r) => r.id !== id));

  const downloadMd = useCallback(() => {
    const d = docRef.current;
    download(ensureMdName(d.name), d.content, 'text/markdown;charset=utf-8');
    notify('Markdown downloaded');
  }, [notify]);

  const exportHtml = () => {
    const title = ensureMdName(doc.name).replace(/\.md$/, '');
    download(`${title}.html`, buildStandaloneHtml(title, renderMarkdown(doc.content)), 'text/html;charset=utf-8');
    notify('HTML downloaded');
  };

  const copy = async (text, label) => {
    try {
      await navigator.clipboard.writeText(text);
      notify(`${label} copied`);
    } catch {
      notify('Clipboard access is blocked in this browser');
    }
  };

  const print = () => {
    setPrefs((p) => ({ ...p, mode: 'viewer' }));
    setTimeout(() => window.print(), 150);
  };

  const jumpTo = (id) => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById(id)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  };

  /* global shortcuts */
  useEffect(() => {
    const onKey = (e) => {
      const mod = isMac ? e.metaKey : e.ctrlKey;
      if (!mod || e.altKey || e.shiftKey) return;
      const k = e.key.toLowerCase();
      if (k === 's') { e.preventDefault(); downloadMd(); }
      if (k === 'o') { e.preventDefault(); fileInput.current?.click(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [downloadMd]);

  /* drag and drop */
  useEffect(() => {
    const hasFiles = (e) => [...(e.dataTransfer?.types ?? [])].includes('Files');
    const enter = (e) => { if (!hasFiles(e)) return; e.preventDefault(); dragDepth.current += 1; setDragging(true); };
    const over = (e) => { if (hasFiles(e)) e.preventDefault(); };
    const leave = (e) => { if (!hasFiles(e)) return; dragDepth.current = Math.max(0, dragDepth.current - 1); if (!dragDepth.current) setDragging(false); };
    const drop = (e) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      dragDepth.current = 0;
      setDragging(false);
      openFile(e.dataTransfer.files[0]);
    };
    window.addEventListener('dragenter', enter);
    window.addEventListener('dragover', over);
    window.addEventListener('dragleave', leave);
    window.addEventListener('drop', drop);
    return () => {
      window.removeEventListener('dragenter', enter);
      window.removeEventListener('dragover', over);
      window.removeEventListener('dragleave', leave);
      window.removeEventListener('drop', drop);
    };
  }, [openFile]);

  const showEditor = mode === 'editor' || mode === 'split';
  const showPreview = mode === 'viewer' || mode === 'split';
  const showToc = mode === 'viewer' && wide && headings.length > 1;

  return (
    <div className="app">
      <Topbar
        name={doc.name}
        onName={(name) => setDoc((d) => ({ ...d, name }))}
        mode={mode}
        onMode={(m) => setPrefs((p) => ({ ...p, mode: m }))}
        allowSplit={!narrow}
        theme={prefs.theme}
        onTheme={() => setPrefs((p) => ({ ...p, theme: p.theme === 'dark' ? 'light' : 'dark' }))}
        recent={recent}
        onNew={newDocument}
        onOpen={() => fileInput.current?.click()}
        onOpenRecent={openRecent}
        onDeleteRecent={deleteRecent}
        onDownload={downloadMd}
        onExportHtml={exportHtml}
        onCopyMarkdown={() => copy(doc.content, 'Markdown')}
        onCopyHtml={() => copy(renderMarkdown(doc.content), 'HTML')}
        onPrint={print}
      />

      <input
        ref={fileInput}
        type="file"
        hidden
        accept=".md,.markdown,.txt,text/markdown,text/plain"
        onChange={(e) => { openFile(e.target.files[0]); e.target.value = ''; }}
      />

      <main className="stage" data-mode={mode}>
        <div className="stage-inner">
          {showEditor && (
            <section className="card editor-card" aria-label="Markdown editor">
              <FormatBar onFormat={(kind) => applyFormat(taRef.current, kind)} />
              <Editor
                value={doc.content}
                onChange={(content) => setDoc((d) => ({ ...d, content }))}
                taRef={taRef}
                onCursor={setCursor}
                onScroll={(e) => mode === 'split' && syncScroll(e.currentTarget, previewRef.current, scrollLock)}
              />
            </section>
          )}
          {showPreview && (
            <section className="card preview-card" aria-label="Reading view">
              <Preview
                html={html}
                empty={!doc.content.trim()}
                scrollRef={previewRef}
                compact={mode === 'split'}
                onHeadings={setHeadings}
                onActive={setActiveId}
                onNotify={notify}
                onScroll={(e) => mode === 'split' && syncScroll(e.currentTarget, taRef.current, scrollLock)}
              />
            </section>
          )}
          {showToc && <Toc headings={headings} activeId={activeId} onJump={jumpTo} />}
        </div>
      </main>

      <StatusBar stats={stats} cursor={cursor} showCursor={showEditor} saveState={saveState} />
      <Toast message={toast} />

      {dragging && (
        <div className="drop-overlay" aria-hidden="true">
          <div className="drop-box">
            <strong>Drop to open</strong>
            <span>Markdown and text files up to 5 MB</span>
          </div>
        </div>
      )}
    </div>
  );
}
