const css = `
:root{color-scheme:light dark}
body{margin:0;background:#fff;color:#2b303b;font:18px/1.75 Georgia,'Times New Roman',serif}
@media(prefers-color-scheme:dark){body{background:#13161d;color:#c9ceda}a{color:#aab1ff}pre,code{background:#1b1f29!important}}
main{max-width:720px;margin:0 auto;padding:56px 24px 96px}
h1,h2,h3,h4,h5,h6{font-family:system-ui,-apple-system,'Segoe UI',sans-serif;line-height:1.25;letter-spacing:-.02em;margin:1.8em 0 .6em}
h1{font-size:2.2rem;margin-top:0}h2{font-size:1.5rem}h3{font-size:1.2rem}
a{color:#3b46be}.anchor,.code-head button{display:none}
code{font:.85em ui-monospace,Menlo,Consolas,monospace;background:#f2f3f7;padding:.15em .4em;border-radius:5px}
pre{background:#f5f6f9;padding:16px;border-radius:10px;overflow:auto;line-height:1.6}pre code{background:none;padding:0}
.code-head{font:12px ui-monospace,Menlo,monospace;opacity:.6;margin-bottom:4px}
blockquote{margin:1.4em 0;padding:.1em 0 .1em 1.1em;border-left:3px solid #8a91e5;color:#616879}
table{border-collapse:collapse;width:100%;font:15px system-ui,sans-serif}th,td{text-align:left;border-bottom:1px solid #e2e5eb;padding:8px 10px}
img{max-width:100%;border-radius:8px}hr{border:0;border-top:1px solid #e2e5eb;margin:2.2em 0}
`;

export function buildStandaloneHtml(title, bodyHtml) {
  const safeTitle = title.replace(/[<>&"]/g, '');
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${safeTitle}</title><style>${css}</style></head>
<body><main>${bodyHtml}</main></body></html>`;
}
