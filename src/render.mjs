// Notion-style page renderer for docs-mock.

const CSS = String.raw`
* { box-sizing: border-box; margin: 0; padding: 0 }
body {
  font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Helvetica, Arial, sans-serif;
  background: #ffffff; color: #37352f; line-height: 1.55;
}
.layout { display: flex; min-height: 100vh }
.sidebar {
  width: 260px; flex-shrink: 0; background: #fbfbfa; padding: 14px 8px;
  border-right: 1px solid rgba(55,53,47,0.09); font-size: 14px;
}
.sidebar .workspace {
  font-weight: 700; font-size: 13px; padding: 6px 10px;
  color: rgba(55,53,47,0.7); text-transform: uppercase; letter-spacing: 0.04em;
}
.sidebar .page-item {
  display: flex; align-items: center; gap: 8px; padding: 5px 10px;
  border-radius: 4px; color: #37352f; cursor: pointer;
  text-decoration: none;
}
.sidebar .page-item:hover { background: rgba(55,53,47,0.08) }
.sidebar .page-item.active { background: rgba(55,53,47,0.12); font-weight: 500 }
.sidebar .page-item .icon { font-size: 16px; width: 18px; text-align: center }
.sidebar .page-item .name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap }
.sidebar h4 {
  font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em;
  color: rgba(55,53,47,0.5); padding: 16px 10px 4px; font-weight: 500;
}

.content { flex: 1; min-width: 0 }
.topbar {
  display: flex; align-items: center; gap: 12px;
  padding: 8px 22px; border-bottom: 1px solid rgba(55,53,47,0.09);
  font-size: 13px; color: rgba(55,53,47,0.6);
}
.topbar .breadcrumbs a { color: rgba(55,53,47,0.6); text-decoration: none }
.topbar .breadcrumbs a:hover { color: #37352f }
.topbar .actions { margin-left: auto; display: flex; gap: 6px }
.topbar .btn {
  background: transparent; border: 1px solid rgba(55,53,47,0.16);
  border-radius: 4px; padding: 4px 10px; font-size: 13px; cursor: pointer;
  color: #37352f;
}
.topbar .btn:hover { background: rgba(55,53,47,0.06) }
.topbar .btn-primary {
  background: #2383e2; color: white; border-color: #2383e2;
}

.page {
  max-width: 880px; margin: 0 auto; padding: 60px 80px 120px;
}
.page-icon { font-size: 78px; line-height: 1; margin-bottom: 12px }
.page h1 { font-size: 40px; font-weight: 700; margin-bottom: 6px; color: #37352f }
.page h2 { font-size: 24px; font-weight: 600; margin-top: 28px; margin-bottom: 8px; color: #37352f }
.page p { color: #37352f; margin: 4px 0 }
.page ul { margin: 8px 0 8px 18px; color: #37352f }
.page ul li { margin: 3px 0 }
.page .meta { color: rgba(55,53,47,0.5); font-size: 13px; margin-top: 4px; margin-bottom: 30px }
.page .meta b { color: rgba(55,53,47,0.7); font-weight: 500 }
.callout {
  display: flex; gap: 12px; align-items: flex-start;
  padding: 14px 16px; background: rgba(55,53,47,0.05);
  border-radius: 6px; margin: 14px 0;
}
.callout .icon { font-size: 20px }
.callout .text { flex: 1 }
.todo {
  display: flex; gap: 10px; align-items: flex-start; padding: 3px 0;
}
.todo .box {
  width: 16px; height: 16px; border: 1.5px solid rgba(55,53,47,0.5);
  border-radius: 3px; flex-shrink: 0; margin-top: 4px;
  display: inline-flex; align-items: center; justify-content: center;
}
.todo.checked .box { background: #2383e2; border-color: #2383e2 }
.todo.checked .box::after { content: '✓'; color: white; font-size: 12px; font-weight: 700 }
.todo.checked .text { text-decoration: line-through; color: rgba(55,53,47,0.5) }
.index-grid {
  display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 18px; max-width: 1100px; margin: 30px auto; padding: 0 32px;
}
.index-card {
  background: #ffffff; border: 1px solid rgba(55,53,47,0.12);
  border-radius: 8px; padding: 18px; transition: box-shadow 0.15s;
}
.index-card:hover { box-shadow: 0 4px 14px rgba(0,0,0,0.06) }
.index-card .icon { font-size: 28px; margin-bottom: 6px }
.index-card .title { font-weight: 600; color: #37352f; margin-bottom: 4px }
.index-card .title a { color: #37352f; text-decoration: none }
.index-card .title a:hover { color: #2383e2 }
.index-card .meta { color: rgba(55,53,47,0.5); font-size: 12px }
`;

function escape(s) {
  return String(s).replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function renderBlock(b) {
  if (b.type === 'h1') return `<h1>${escape(b.text)}</h1>`;
  if (b.type === 'h2') return `<h2>${escape(b.text)}</h2>`;
  if (b.type === 'p')  return `<p>${escape(b.text)}</p>`;
  if (b.type === 'bullets') {
    return `<ul>${b.items.map(it => `<li>${escape(it)}</li>`).join('')}</ul>`;
  }
  if (b.type === 'callout') {
    return `<div class="callout"><span class="icon">${escape(b.icon || '💡')}</span><span class="text">${escape(b.text)}</span></div>`;
  }
  if (b.type === 'todo') {
    return `<div class="todo ${b.checked ? 'checked' : ''}"><span class="box"></span><span class="text">${escape(b.text)}</span></div>`;
  }
  return '';
}

function sidebarHTML(activeKey, pages) {
  const items = pages.map(p => `
    <a class="page-item ${activeKey === p.key ? 'active' : ''}" href="/${escape(p.key)}">
      <span class="icon">${escape(p.icon || '📄')}</span>
      <span class="name">${escape(p.title)}</span>
    </a>`).join('');
  return `
<aside class="sidebar">
  <div class="workspace">ACME · Workspace</div>
  <h4>Pages</h4>
  ${items}
  <h4>Shared</h4>
  <a class="page-item" href="#">
    <span class="icon">📥</span><span class="name">Inbox</span>
  </a>
  <a class="page-item" href="#">
    <span class="icon">⭐</span><span class="name">Favorites</span>
  </a>
  <h4>Settings</h4>
  <a class="page-item" href="#">
    <span class="icon">⚙</span><span class="name">Settings & members</span>
  </a>
</aside>`;
}

const SAMPLE_PAGES = [
  { key: 'acme/launch-plan',  icon: '🚀', title: 'Launch plan — Checkout v3' },
  { key: 'acme/post-mortems/2026-05-checkout-incident', icon: '🔥', title: 'Post-mortem — Checkout outage' },
  { key: 'acme/eng-handbook', icon: '📘', title: 'Engineering handbook' },
];

export function renderPage(page) {
  const segs = page.key.split('/');
  const crumbs = segs.map((s, i) => {
    const path = '/' + segs.slice(0, i + 1).join('/');
    return `<a href="${escape(path)}">${escape(s)}</a>`;
  }).join(' / ');
  const blocks = page.blocks.map(renderBlock).join('');
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${escape(page.title)}</title>
<style>${CSS}</style></head><body>
<div class="layout">
  ${sidebarHTML(page.key, SAMPLE_PAGES)}
  <div class="content">
    <div class="topbar">
      <div class="breadcrumbs">${crumbs}</div>
      <div class="actions">
        <button class="btn">Share</button>
        <button class="btn">Updates</button>
        <button class="btn">⋯</button>
      </div>
    </div>
    <article class="page">
      <div class="page-icon">${escape(page.icon || '📄')}</div>
      <div class="meta">
        <b>${escape(page.workspace || 'Workspace')}</b> · Updated ${escape(page.updated || 'recently')}
      </div>
      ${blocks}
    </article>
  </div>
</div>
</body></html>`;
}

export function renderIndex(pages) {
  const cards = pages.map(p => `
    <div class="index-card">
      <div class="icon">${escape(p.icon || '📄')}</div>
      <div class="title"><a href="/${escape(p.key)}">${escape(p.title)}</a></div>
      <div class="meta">Updated ${escape(p.updated || 'recently')}</div>
    </div>`).join('');
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Workspace · docs-mock</title>
<style>${CSS}</style></head><body>
<div class="layout">
  ${sidebarHTML(null, SAMPLE_PAGES)}
  <div class="content">
    <div class="topbar"><div class="breadcrumbs"><a href="/">Workspace</a></div></div>
    <h1 style="padding: 60px 80px 0; max-width: 1100px; margin: 0 auto">All pages</h1>
    <div class="index-grid">${cards}</div>
  </div>
</div>
</body></html>`;
}
