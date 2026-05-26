/**
 * components.js —— 纯函数式 UI 组件
 *
 * 每个组件接收数据、返回 HTML 字符串。无副作用、可独立测试。
 * 把视图层从页面逻辑里抽出来，让 home/detail/reader 三页能复用相同卡片。
 */

export function NovelCard(novel) {
  return `
    <a class="card" href="./pages/detail.html?id=${encodeURIComponent(novel.id)}">
      <div class="card__cover" style="background:${novel.cover_gradient}">
        <div class="card__cover-glyph">MIDNIGHT · LIBRARY</div>
        <div class="card__cover-title">${escape(novel.title)}</div>
      </div>
      <div class="card__body">
        <div class="card__title">${escape(novel.title)}</div>
        <div class="card__author">${escape(novel.author)} 著 · ${novel.scene_count} 节 · 约 ${novel.minutes} 分钟</div>
        <div class="card__intro">${escape(novel.intro)}</div>
        <div class="card__tags">${(novel.tags || []).map(t => `<span class="tag">${escape(t)}</span>`).join('')}</div>
      </div>
    </a>
  `;
}

export function NovelCover(novel, size = 'small') {
  const titleClass = size === 'large' ? 'detail__cover-title' : 'card__cover-title';
  const glyphClass = size === 'large' ? 'detail__cover-glyph' : 'card__cover-glyph';
  const containerClass = size === 'large' ? 'detail__cover' : 'card__cover';
  return `
    <div class="${containerClass}" style="background:${novel.cover_gradient}">
      <div class="${glyphClass}">MIDNIGHT · LIBRARY</div>
      <div class="${titleClass}">${escape(novel.title)}</div>
    </div>
  `;
}

export function Scene(scene, index, total) {
  return `
    <article class="scene" key="${scene.id}">
      <div class="scene__chapter">第 ${index + 1} 节 / 共 ${total} 节</div>
      <h1 class="scene__title">${escape(scene.title)}</h1>
      <div class="scene__text">${renderText(scene.text)}</div>
    </article>
  `;
}

export function Ending(novel) {
  // 用 data-action 让外层脚本统一接管,避免硬编码路由(H5 单页不再有独立 reader.html)
  return `
    <section class="ending">
      <div class="ending__glyph">終</div>
      <h1 class="ending__title">故事结束</h1>
      <p class="ending__line">"愿你也找到那本只属于自己的笔记本,<br/>在最后一页,写下你想写的字。"</p>
      <div class="ending__actions">
        <button class="btn btn--primary" data-action="restart">↻ 再读一遍</button>
        <button class="btn btn--ghost"   data-action="home">回到封面</button>
      </div>
    </section>
  `;
}

export function Loading(text = '正在翻开书页…') {
  return `<div class="state"><div class="state__spinner"></div>${escape(text)}</div>`;
}

export function ErrorState(err) {
  return `<div class="state">📖 出了点问题：${escape(err.message || String(err))}</div>`;
}

/* ---------- 工具函数 ---------- */
function escape(s) {
  if (s == null) return '';
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderText(text) {
  // 把数据里的 \n\n 转成段落，单换行转 <br>
  return text
    .split(/\n\n+/)
    .map(p => `<p>${escape(p).replace(/\n/g, '<br/>')}</p>`)
    .join('');
}
