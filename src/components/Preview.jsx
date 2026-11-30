import { useCallback, useEffect, useRef } from 'react';

export default function Preview({ html, empty, scrollRef, compact, onHeadings, onActive, onScroll, onNotify }) {
  const articleRef = useRef(null);
  const headingEls = useRef([]);
  const raf = useRef(0);

  const spy = useCallback(() => {
    const container = scrollRef.current;
    const hs = headingEls.current;
    if (!container || hs.length === 0) return;
    const line = container.getBoundingClientRect().top + 96;
    let current = hs[0].id;
    for (const h of hs) {
      if (h.getBoundingClientRect().top <= line) current = h.id;
      else break;
    }
    onActive(current);
  }, [scrollRef, onActive]);

  useEffect(() => {
    const els = [...(articleRef.current?.querySelectorAll('h1, h2, h3') ?? [])];
    headingEls.current = els;
    onHeadings(
      els.map((el) => {
        const clone = el.cloneNode(true);
        clone.querySelector('.anchor')?.remove();
        return { id: el.id, level: Number(el.tagName[1]), text: clone.textContent.trim() };
      }),
    );
    spy();
  }, [html, onHeadings, spy]);

  const handleScroll = (e) => {
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(spy);
    onScroll?.(e);
  };

  const handleClick = async (e) => {
    const copyBtn = e.target.closest('[data-copy]');
    if (copyBtn) {
      const code = copyBtn.closest('.code-block')?.querySelector('code')?.innerText ?? '';
      try {
        await navigator.clipboard.writeText(code);
        copyBtn.textContent = 'Copied';
        setTimeout(() => { copyBtn.textContent = 'Copy'; }, 1400);
      } catch {
        onNotify('Clipboard access is blocked in this browser');
      }
      return;
    }
    const link = e.target.closest('a[href^="#"]');
    if (link) {
      e.preventDefault();
      const id = decodeURIComponent(link.getAttribute('href').slice(1));
      const target = articleRef.current?.querySelector(`[id="${CSS.escape(id)}"]`);
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="preview-scroll" ref={scrollRef} onScroll={handleScroll}>
      <div className={`prose-wrap${compact ? ' compact' : ''}`}>
        {empty ? (
          <div className="empty-state">
            <h2>Nothing to read yet</h2>
            <p>Switch to the editor and start writing, or drop a Markdown file anywhere on this page.</p>
          </div>
        ) : (
          <article
            className="prose"
            ref={articleRef}
            onClick={handleClick}
            dangerouslySetInnerHTML={{ __html: html }}
          />
        )}
      </div>
    </div>
  );
}
