# Markdown Studio

A focused Markdown editor and reading view that runs entirely in the browser. Write on one side, read on the other, and export when you're done. Nothing is uploaded: documents live in your browser's local storage.

Built with React 18 and Vite.

## Features

- **Three views**: Editor, Split (with synced scrolling), and Viewer. Split is available on screens 900px and wider.
- **Reading view** with a serif typeface, an "On this page" outline that tracks your position, and copy buttons on code blocks.
- **Editor tools**: formatting toolbar, line numbers, list continuation on Enter, Tab indent and outdent, and native undo/redo.
- **GitHub-flavoured Markdown**: tables, task lists, strikethrough, autolinks, and syntax highlighting for common languages.
- **Safe rendering**: all output is sanitized with DOMPurify.
- **Open files** by button or drag and drop (`.md`, `.markdown`, `.txt`, up to 5 MB).
- **Cached on your device**: the current document autosaves, and the last six documents you opened or replaced are kept under Recent.
- **Export** as `.md`, a standalone `.html` file, or PDF through the browser's print dialog. Copy Markdown or HTML to the clipboard.
- **Light and dark themes**, defaulting to your system setting, with no flash on load.
- Responsive down to phone widths, keyboard accessible, and respects reduced-motion settings.

## Keyboard shortcuts

| Action | Shortcut |
| --- | --- |
| Download .md | Ctrl/⌘ + S |
| Open a file | Ctrl/⌘ + O |
| Bold, italic, link | Ctrl/⌘ + B, I, K |
| Indent, outdent | Tab, Shift + Tab |

## Getting started

Requires Node.js 18 or newer.

```bash
npm install
npm run dev       # start the dev server at http://localhost:5173
npm run build     # production build in dist/
npm run preview   # serve the production build locally
```

## Deploy to Vercel

1. Push this folder to a GitHub repository.
2. In Vercel, choose **Add New → Project** and import the repository.
3. Vercel detects Vite automatically. Keep the defaults (build command `npm run build`, output directory `dist`) and deploy.

No environment variables or database are needed. `vercel.json` adds long-term caching for built assets and security headers, including a Content-Security-Policy. If you later add third-party scripts, analytics, or remote fonts, update the policy there.

## Project structure

```
src/
  App.jsx              app state, file handling, autosave, shortcuts
  components/          Topbar, FormatBar, Editor, Preview, Toc, StatusBar, Menu, Toast, Icon
  hooks/               useMediaQuery
  lib/
    markdown.js        marked + highlight.js + DOMPurify pipeline
    edit.js            formatting helpers for the editor textarea
    storage.js         localStorage helpers and the recent-files list
    exporter.js        standalone HTML export
    stats.js           word count, reading time, formatting helpers
  styles/index.css     design tokens, light and dark themes, layout, print styles
public/                favicon and the theme bootstrap script
vercel.json            headers and build settings
```

## Notes

- Images referenced in a document load from their own `https:` URLs. Local image paths are not resolved.
- Storage is per browser and per device. Clearing site data removes saved documents, so download anything you want to keep.
