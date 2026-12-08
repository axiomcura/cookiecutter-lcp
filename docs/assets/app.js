// Docs site: reads nav.json and pages/[<language>/]<id>.md, renders Markdown with marked.
// Pages are trusted files from this repository: their HTML is not sanitised.
const $ = (selector) => document.querySelector(selector);
const el = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
};
// Must match slug() in scripts/check_site.py.
const slug = (text) => text.trim().toLowerCase().replace(/[^\p{L}\p{N}_\s-]/gu, '').replace(/\s/g, '-');

// Interface text. A new language needs an entry here and a pages/<code>/ folder.
const UI = {
  'pt-BR': {
    skip: 'Pular para o conteúdo', menu: 'Abrir o menu', sidebar: 'Páginas da documentação',
    search: 'Buscar', searchMore: ' na documentação', searchDialog: 'Buscar na documentação', terms: 'Termos de busca',
    placeholder: 'Experimente “mAP”, “desfoque” ou “SC-19”', toc: 'Nesta página', loading: 'Carregando…',
    language: 'Idioma', copy: 'Copiar', copied: 'Copiado', previous: '← Anterior', next: 'Próxima →',
    none: 'Nenhum resultado.', missing: 'Página não encontrada', home: 'Ir para a página inicial', failed: 'Não foi possível carregar esta página',
    offline: (why) => `Não foi possível carregar a documentação (${why}). O navegador bloqueia arquivos abertos diretamente: sirva a pasta com "python -m http.server" e abra o endereço mostrado.`,
  },
  'en-US': {
    skip: 'Skip to content', menu: 'Open navigation', sidebar: 'Documentation pages',
    search: 'Search', searchMore: ' the docs', searchDialog: 'Search the documentation', terms: 'Search terms',
    placeholder: 'Try “mAP”, “blur” or “SC-19”', toc: 'On this page', loading: 'Loading…',
    language: 'Language', copy: 'Copy', copied: 'Copied', previous: '← Previous', next: 'Next →',
    none: 'No results.', missing: 'Page not found', home: 'Go to the start page', failed: 'Could not load this page',
    offline: (why) => `The documentation could not load (${why}). Browsers block files opened directly: serve the folder with "python -m http.server" and open the address it prints.`,
  },
};
const LANGUAGE_NAMES = { 'pt-BR': 'Português (Brasil)', 'en-US': 'English (US)' };

let site, pages, current = null, request = 0, index = null;
let lang = document.documentElement.lang;
const cache = new Map();
// A text in nav.json is a string, or one string per language.
const local = (value) => (typeof value === 'string' ? value : value?.[lang]);
// Search ignores accents: "analise" finds "análise".
const fold = (text) => text.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');
const anchorOf = (hash) => decodeURIComponent(hash.split('/')[2] ?? '');

async function source(id) {
  if (!cache.has(id)) {
    const path = `pages/${site.languages ? `${lang}/` : ''}${id}.md`;
    const response = await fetch(path);
    if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
    cache.set(id, await response.text());
  }
  return cache.get(id);
}

// Markdown to a detached element with heading ids. Used for display and for search.
async function render(id) {
  const box = el('div', { innerHTML: marked.parse(await source(id)) });
  const seen = {};
  box.querySelectorAll('h1,h2,h3,h4').forEach((h) => {
    const base = slug(h.textContent);
    h.id = base in seen ? `${base}-${seen[base]}` : base;
    seen[base] = (seen[base] || 0) + 1;
  });
  return box;
}

const route = (id, anchor) => `#/${id}${anchor ? `/${anchor}` : ''}`;

function rewriteLinks(box, id) {
  box.querySelectorAll('a[href]').forEach((a) => {
    const href = a.getAttribute('href');
    const page = href.match(/^([\w-]+)\.md(?:#(.*))?$/);
    if (page) a.setAttribute('href', route(page[1], page[2]));
    else if (href.startsWith('#') && !href.startsWith('#/')) a.setAttribute('href', route(id, href.slice(1)));
    else if (/^https?:/.test(href)) Object.assign(a, { target: '_blank', rel: 'noopener' });
  });
}

function decorate(box) {
  box.querySelectorAll('table').forEach((table) => {
    // "| | |" in Markdown means a table without a header row.
    if (!table.tHead?.textContent.trim()) table.tHead?.remove();
    const wrap = el('div', { className: 'table-wrap', tabIndex: 0 });
    table.replaceWith(wrap);
    wrap.append(table);
  });
  box.querySelectorAll('pre').forEach((pre) => {
    const text = pre.textContent;
    const button = el('button', { className: 'copy', textContent: UI[lang].copy });
    button.onclick = async () => {
      await navigator.clipboard.writeText(text);
      button.textContent = UI[lang].copied;
      setTimeout(() => (button.textContent = UI[lang].copy), 1500);
    };
    pre.append(button);
  });
}

function jump(anchor) {
  const target = anchor && document.getElementById(anchor);
  if (target) target.scrollIntoView({ behavior: 'smooth' });
  else window.scrollTo({ top: 0 });
}

async function show() {
  const [, wanted, anchor] = location.hash.split('/').map(decodeURIComponent);
  // Only ids listed in nav.json are fetched.
  const i = wanted ? pages.findIndex((p) => p.id === wanted) : 0;
  const page = pages[i];
  const token = ++request;
  toggleMenu(false);
  if (page && page.id === current) return jump(anchor);

  let box;
  try {
    box = page ? await render(page.id)
      : el('div', { innerHTML: `<h1 data-missing>${UI[lang].missing}</h1><p><a href="#/">${UI[lang].home}</a></p>` });
  } catch (error) {
    box = el('div', {}, el('h1', { textContent: UI[lang].failed }), el('p', { textContent: error.message }));
  }
  if (token !== request) return; // a newer click won
  current = page?.id ?? null;
  if (page) rewriteLinks(box, page.id);
  decorate(box);

  const doc = $('#doc');
  doc.replaceChildren(...box.childNodes);
  doc.classList.toggle('home', i === 0);
  doc.classList.remove('enter');
  void doc.offsetWidth; // restart the entry animation
  doc.classList.add('enter');

  document.title = page ? `${page.title} · ${site.title}` : site.title;
  $('#crumbs').textContent = page && i > 0 ? page.section : '';
  document.querySelectorAll('#sidebar a').forEach((a) => {
    if (a.dataset.id === current) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  // The other language opens on the same page. Headings differ, so the anchor is dropped.
  document.querySelectorAll('#langs a').forEach((a) => (a.href = `?lang=${a.lang}${page ? route(page.id) : ''}`));
  buildToc(page);
  buildPager(i);
  jump(anchor);
  onScroll();
}

function buildToc(page) {
  const headings = page ? [...$('#doc').querySelectorAll('h2,h3')] : [];
  $('#toc').parentElement.classList.toggle('invisible', !headings.length);
  $('#toc').replaceChildren(...headings.map((h) =>
    el('li', {}, el('a', { href: route(page.id, h.id), textContent: h.textContent, className: h.tagName.toLowerCase() }))));
}

function buildPager(i) {
  const card = (p, label, right) => p
    ? el('a', { href: route(p.id), className: `pager-card${right ? ' sm:col-start-2 text-right' : ''}` },
        el('span', { textContent: label }), el('strong', { textContent: p.title }))
    : '';
  $('#pager').replaceChildren(...(i < 0 ? [] : [card(pages[i - 1], UI[lang].previous), card(pages[i + 1], UI[lang].next, true)]));
}

function onScroll() {
  const root = document.documentElement;
  const distance = root.scrollHeight - root.clientHeight;
  $('#progress').style.transform = `scaleX(${distance > 0 ? root.scrollTop / distance : 0})`;
  const passed = [...$('#doc').querySelectorAll('h2,h3')].filter((h) => h.getBoundingClientRect().top < 120);
  const active = passed.at(-1)?.id;
  document.querySelectorAll('#toc a').forEach((a) => a.classList.toggle('active', anchorOf(a.hash) === active));
}

function toggleMenu(open) {
  $('#sidebar').classList.toggle('-translate-x-full', !open);
  $('#shade').classList.toggle('opacity-0', !open);
  $('#shade').classList.toggle('pointer-events-none', !open);
  $('#menu').setAttribute('aria-expanded', String(open));
}

// ---- Search: one entry per heading section, all words must match. ----
async function buildIndex() {
  const perPage = await Promise.all(pages.map(async (page) => {
    const entries = [];
    for (const node of (await render(page.id)).children) {
      if (/^H[1-4]$/.test(node.tagName)) entries.push({ page, anchor: node.id, heading: node.textContent, text: '' });
      else if (entries.length) entries.at(-1).text += ` ${node.textContent.replace(/\s+/g, ' ')}`;
    }
    return entries;
  }));
  return perPage.flat();
}

async function search() {
  index ??= buildIndex();
  const entries = await index;
  const words = fold($('#query').value).split(/\s+/).filter(Boolean);
  const hits = !words.length ? [] : entries
    .map((entry) => {
      const heading = fold(entry.heading);
      const all = fold(`${entry.page.title} ${entry.heading} ${entry.text}`);
      const score = words.every((w) => all.includes(w)) ? 1 + 10 * words.filter((w) => heading.includes(w)).length : 0;
      return { entry, score };
    })
    .filter((hit) => hit.score)
    .sort((a, b) => b.score - a.score)
    .slice(0, 12);
  $('#results').replaceChildren(...hits.map(({ entry }) => {
    const at = Math.max(0, fold(entry.text).indexOf(words[0]) - 40);
    return el('li', {}, el('a', { href: route(entry.page.id, entry.anchor), className: 'hit', onclick: () => $('#search').close() },
      el('small', { textContent: entry.page.title }),
      el('strong', { textContent: entry.heading }),
      el('span', { textContent: entry.text.slice(at, at + 130) })));
  }));
  if (words.length && !hits.length) $('#results').append(el('li', { className: 'p-4 text-sm', textContent: UI[lang].none }));
}

function openSearch() {
  if (!$('#search').open) $('#search').showModal();
  $('#query').select();
}

// ?lang= in the address wins and is remembered; otherwise the first language in nav.json.
function chooseLanguage() {
  if (!site.languages) return 'en-US';
  const asked = new URLSearchParams(location.search).get('lang');
  let saved = null;
  try {
    if (site.languages.includes(asked)) localStorage.setItem('docs-lang', asked);
    saved = localStorage.getItem('docs-lang');
  } catch { /* storage blocked: the address still works */ }
  return [asked, saved].find((code) => site.languages.includes(code)) ?? site.languages[0];
}

function translate() {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-text]').forEach((n) => (n.textContent = UI[lang][n.dataset.text]));
  document.querySelectorAll('[data-label]').forEach((n) => n.setAttribute('aria-label', UI[lang][n.dataset.label]));
  $('#query').placeholder = UI[lang].placeholder;
  $('#langs').hidden = !site.languages;
  $('#langs').replaceChildren(...(site.languages ?? []).map((code) => {
    const link = el('a', { lang: code, hreflang: code, title: LANGUAGE_NAMES[code], textContent: code.slice(0, 2).toUpperCase(), className: 'lang-link' });
    if (code === lang) link.setAttribute('aria-current', 'true');
    return link;
  }));
}

async function start() {
  const response = await fetch('nav.json');
  if (!response.ok) throw new Error(`nav.json: HTTP ${response.status}`);
  site = await response.json();
  lang = chooseLanguage();
  translate();
  site.title = local(site.title);
  pages = site.sections.flatMap((s) => s.pages.map((p) => ({ ...p, title: local(p.title), section: local(s.title) })));
  $('#brand').textContent = site.title;
  $('#footer-text').textContent = local(site.footer) ?? site.title;
  if (site.logo) {
    document.querySelectorAll('.site-logo').forEach((img) => Object.assign(img, { src: site.logo.src, alt: site.logo.alt, hidden: false }));
    $('.logo').remove();
    // Beside a logo there is no room for the title on a phone.
    $('#brand').className = 'hidden border-l border-black/15 pl-3 md:inline';
    if (site.logo.url) Object.assign($('#lab'), { href: local(site.logo.url), hidden: false });
  }
  $('#sidebar').replaceChildren(...site.sections.map((section) =>
    el('div', { className: 'mb-6' },
      el('p', { className: 'mb-2 px-3 text-xs font-bold uppercase tracking-wider text-ink/50', textContent: local(section.title) }),
      el('ul', {}, ...section.pages.map((p) => {
        const link = el('a', { href: route(p.id), className: 'nav-link', textContent: local(p.title) });
        link.dataset.id = p.id;
        return el('li', {}, link);
      })))));

  window.addEventListener('hashchange', show);
  // A link to the address already shown fires no hashchange.
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#/"]');
    if (link && link.hash === location.hash) show().then(() => jump(anchorOf(location.hash)));
  });
  window.addEventListener('scroll', () => requestAnimationFrame(onScroll), { passive: true });
  $('#menu').onclick = () => toggleMenu($('#menu').getAttribute('aria-expanded') !== 'true');
  $('#shade').onclick = () => toggleMenu(false);
  $('#skip').onclick = (event) => { event.preventDefault(); $('#content').focus(); };
  $('#search-open').onclick = openSearch;
  $('#search').onclick = (event) => { if (event.target === $('#search')) $('#search').close(); };
  $('#query').oninput = search;
  $('#search').addEventListener('keydown', (event) => {
    const links = [...$('#results').querySelectorAll('a')];
    const at = links.indexOf(document.activeElement);
    if (event.key === 'ArrowDown') { event.preventDefault(); links[Math.min(at + 1, links.length - 1)]?.focus(); }
    if (event.key === 'ArrowUp') { event.preventDefault(); (links[at - 1] ?? $('#query')).focus(); }
    if (event.key === 'Enter' && event.target === $('#query')) { event.preventDefault(); links[0]?.click(); }
  });
  document.addEventListener('keydown', (event) => {
    const typing = /INPUT|TEXTAREA/.test(document.activeElement.tagName);
    if ((event.key === 'k' && (event.metaKey || event.ctrlKey)) || (event.key === '/' && !typing)) {
      event.preventDefault();
      openSearch();
    }
  });
  await show();
}

start().catch((error) => {
  $('#doc').textContent = (UI[lang] ?? UI['en-US']).offline(error.message);
});
