const starter = `# A little space for your ideas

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

---

When you’re ready, **download your Markdown file** and keep writing anywhere.`;
const editor=document.querySelector('#editor'),preview=document.querySelector('#preview'),numbers=document.querySelector('#line-numbers'),filename=document.querySelector('#filename'),status=document.querySelector('#save-status'),fileInput=document.querySelector('#file-input'),toast=document.querySelector('#toast');
editor.value=starter;
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
function inline(s){let t=esc(s);t=t.replace(/!\[([^\]]*)\]\((https?:\/\/[^\s)]+)\)/g,'<img alt="$1" src="$2">').replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,'<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>').replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/__(.+?)__/g,'<strong>$1</strong>').replace(/\*(.+?)\*/g,'<em>$1</em>').replace(/_(.+?)_/g,'<em>$1</em>').replace(/~~(.+?)~~/g,'<del>$1</del>');return t}
function render(md){const lines=md.replace(/\r/g,'').split('\n'),out=[];let i=0,para=[],list='',code=false,codeLines=[];const flush=()=>{if(para.length){out.push('<p>'+inline(para.join(' '))+'</p>');para=[]}};while(i<lines.length){let line=lines[i];if(line.startsWith('```')){flush();if(!code){code=true;codeLines=[]}else{out.push('<pre><code>'+esc(codeLines.join('\n'))+'</code></pre>');code=false}i++;continue}if(code){codeLines.push(line);i++;continue}if(!line.trim()){flush();if(list){out.push(`</${list}>`);list=''}i++;continue}const head=line.match(/^(#{1,6})\s+(.+)$/);if(head){flush();if(list){out.push(`</${list}>`);list=''}const n=head[1].length;out.push(`<h${n}>${inline(head[2])}</h${n}>`);i++;continue}if(/^\s*([-*_])(?:\s*\1){2,}\s*$/.test(line)){flush();out.push('<hr>');i++;continue}const item=line.match(/^\s*(?:([-+*])|(\d+)\.)\s+(.+)$/);if(item){flush();const typ=item[2]?'ol':'ul';if(list&&list!==typ)out.push(`</${list}>`);if(list!==typ){out.push(`<${typ}>`);list=typ}out.push('<li>'+inline(item[3])+'</li>');i++;continue}if(/^>\s?/.test(line)){flush();if(list){out.push(`</${list}>`);list=''}const q=[];while(i<lines.length&&/^>\s?/.test(lines[i]))q.push(lines[i++].replace(/^>\s?/,''));out.push('<blockquote><p>'+inline(q.join(' '))+'</p></blockquote>');continue}if(/^\|.*\|$/.test(line)&&i+1<lines.length&&/^\|?\s*:?-{3,}/.test(lines[i+1])){flush();if(list){out.push(`</${list}>`);list=''}const cells=x=>x.trim().replace(/^\|/,'').replace(/\|$/,'').split('|').map(v=>v.trim());const headers=cells(line);i+=2;let rows='';while(i<lines.length&&/^\|.*\|$/.test(lines[i])){rows+='<tr>'+cells(lines[i++]).map(c=>'<td>'+inline(c)+'</td>').join('')+'</tr>'}out.push('<table><thead><tr>'+headers.map(c=>'<th>'+inline(c)+'</th>').join('')+'</tr></thead><tbody>'+rows+'</tbody></table>');continue}para.push(line.trim());i++}flush();if(list)out.push(`</${list}>`);if(code)out.push('<pre><code>'+esc(codeLines.join('\n'))+'</code></pre>');return out.join('')||'<p class="empty">Your preview will appear here…</p>'}
function update(){preview.innerHTML=render(editor.value);const n=editor.value.split('\n').length;numbers.textContent=Array.from({length:n},(_,i)=>i+1).join('\n');const words=editor.value.trim()?editor.value.trim().split(/\s+/).length:0;document.querySelector('#word-count').textContent=`${words} ${words===1?'word':'words'}`;document.querySelector('#reading-time').textContent=`${Math.max(1,Math.ceil(words/220))} min read`;status.textContent='Unsaved'}
editor.addEventListener('input',update);editor.addEventListener('scroll',()=>{numbers.scrollTop=editor.scrollTop});editor.addEventListener('keydown',e=>{if(e.key==='Tab'){e.preventDefault();const a=editor.selectionStart,b=editor.selectionEnd;editor.setRangeText('  ',a,b,'end');update()}});
document.querySelector('#open-button').addEventListener('click',()=>fileInput.click());fileInput.addEventListener('change',async()=>{const f=fileInput.files[0];if(!f)return;editor.value=await f.text();filename.textContent=f.name;update();status.textContent='Opened';fileInput.value=''});
document.querySelector('#save-button').addEventListener('click',()=>{const blob=new Blob([editor.value],{type:'text/markdown;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=(filename.textContent||'Untitled.md').replace(/\.(md|markdown|txt)$/i,'')+'.md';a.click();URL.revokeObjectURL(url);status.textContent='Downloaded';showToast('Markdown file downloaded')});
document.querySelector('#copy-button').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(preview.innerText);showToast('Preview copied to clipboard')}catch{showToast('Clipboard access is unavailable')}});let toastTimer;function showToast(s){toast.textContent=s;toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('show'),2200)}
update();
const workspace=document.querySelector('.workspace'),viewerMode=document.querySelector('#viewer-mode'),editorMode=document.querySelector('#editor-mode');
function setMode(mode){workspace.dataset.mode=mode;viewerMode.classList.toggle('active',mode==='viewer');editorMode.classList.toggle('active',mode==='editor');viewerMode.setAttribute('aria-pressed',String(mode==='viewer'));editorMode.setAttribute('aria-pressed',String(mode==='editor'));}
viewerMode.addEventListener('click',()=>setMode('viewer'));editorMode.addEventListener('click',()=>setMode('editor'));
const themeButton=document.querySelector('#theme-button');function setTheme(theme){document.body.dataset.theme=theme;const dark=theme==='dark';themeButton.innerHTML=`<span aria-hidden="true">${dark?'☀':'☾'}</span><span class="theme-label">${dark?'Light':'Dark'}</span>`;themeButton.setAttribute('aria-label',`Switch to ${dark?'light':'dark'} mode`);try{localStorage.setItem('markdown-studio-theme',theme)}catch{}}
themeButton.addEventListener('click',()=>setTheme(document.body.dataset.theme==='dark'?'light':'dark'));let savedTheme='light';try{savedTheme=localStorage.getItem('markdown-studio-theme')||'light'}catch{}setTheme(savedTheme);
