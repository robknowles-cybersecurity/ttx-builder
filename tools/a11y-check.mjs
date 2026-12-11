#!/usr/bin/env node
/* ============================================================================
   TTX Builder: static accessibility check (WCAG 2.2 A/AA, the parts a script
   can settle)
   ----------------------------------------------------------------------------
   Dependency-free. Node 20 or newer, built-ins only. No browser, no network.

     node tools/a11y-check.mjs            check the repo root
     node tools/a11y-check.mjs <dir>      check a directory laid out the same
                                          way (used to test the check itself
                                          against deliberately broken fixtures)

   Exit 0 when clean, 1 when there are findings. One finding per line on
   stdout, "<file>: <SC> <message>"; a summary goes to stderr.

   What it checks
     HTML (every *.html at the root)
       3.1.1  <html lang>                     2.4.2  non-empty <title>
       1.4.4  viewport does not disable zoom  2.4.1  skip link first in <body>
              and its target exists
       1.3.1  exactly one <h1>, no skipped heading levels, <main> present,
              <nav> landmarks that repeat are labelled
       4.1.2  duplicate ids; aria-controls / aria-labelledby / aria-describedby
              point at real ids; buttons and links have a name; role="img"
              has a name; positive tabindex
       1.1.1  <img> has alt
       1.3.1/3.3.2  every input/select/textarea has a label
       2.4.4  target="_blank" links say so
     CSS (assets/ttx.css)
       1.4.3 / 1.4.11  contrast of the colour pairs the stylesheet really uses,
              computed from the custom properties declared in :root, so
              editing a token re-runs the sum
       2.4.7  a :focus-visible rule exists and nothing removes outlines
              without a replacement
       2.4.11 the sticky view bar is paired with scroll-padding-top
       2.3.3  a prefers-reduced-motion block exists
       1.4.4  no font-size below 0.7rem / 11px
       1.4.10 no fixed pixel width wider than 320px on layout rules
     JS (assets/render.js, assets/ttx.js)
       4.1.2  the tablist is keyboard operable (arrow keys, roving tabindex)
       1.3.1  gamebook section numbers are emitted as headings
       4.1.3  the console warning is role="alert"; the exercise status
              region is role="status"

   What it cannot do: it does not run a browser, so it cannot see computed
   styles on generated markup, reading order, screen-reader output, or
   anything that needs a human. See the PR body's "needs a human look" list.
   ========================================================================== */

import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(process.argv[2] || join(dirname(fileURLToPath(import.meta.url)), '..'));
const findings = [];
const fail = (file, sc, msg) => findings.push(`${file}: ${sc} ${msg}`);
const read = (p) => readFileSync(join(root, p), 'utf8');

/* ---- colour maths ------------------------------------------------------- */

function parseColour(value) {
  const v = value.trim().toLowerCase();
  let m = v.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/);
  if (m) {
    let h = m[1];
    if (h.length === 3) h = [...h].map((c) => c + c).join('');
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  }
  return null;
}
function luminance([r, g, b]) {
  const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}
function ratio(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/* ---- HTML --------------------------------------------------------------- */

const htmlFiles = readdirSync(root).filter((f) => f.endsWith('.html')).sort();
const stripComments = (s) => s.replace(/<!--[\s\S]*?-->/g, '');
const attrsOf = (tag) => {
  const out = {};
  for (const m of tag.matchAll(/([a-zA-Z_:][-a-zA-Z0-9_:.]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)) {
    if (m.index === 0) continue;
    out[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4] ?? '';
  }
  return out;
};

for (const file of htmlFiles) {
  const src = stripComments(read(file));
  const tags = [...src.matchAll(/<([a-zA-Z][a-zA-Z0-9]*)\b([^>]*)>/g)]
    .map((m) => ({ name: m[1].toLowerCase(), attrs: attrsOf('x' + m[2]), index: m.index, raw: m[0] }));

  const html = tags.find((t) => t.name === 'html');
  if (!html || !/^[a-zA-Z]{2,3}(-[a-zA-Z0-9]+)*$/.test(html.attrs.lang || '')) fail(file, '3.1.1', '<html> has no valid lang attribute');

  const title = src.match(/<title>([\s\S]*?)<\/title>/);
  if (!title || !title[1].trim()) fail(file, '2.4.2', 'missing or empty <title>');

  const vp = tags.find((t) => t.name === 'meta' && t.attrs.name === 'viewport');
  if (vp && /user-scalable\s*=\s*(no|0)|maximum-scale\s*=\s*1(\.0)?\b/.test(vp.attrs.content || '')) {
    fail(file, '1.4.4', 'viewport disables zoom');
  }

  /* ids */
  const ids = new Map();
  for (const t of tags) if (t.attrs.id !== undefined) ids.set(t.attrs.id, (ids.get(t.attrs.id) || 0) + 1);
  for (const [id, n] of ids) if (n > 1) fail(file, '4.1.2', `duplicate id "${id}"`);
  for (const t of tags) {
    for (const a of ['aria-controls', 'aria-labelledby', 'aria-describedby']) {
      for (const ref of (t.attrs[a] || '').split(/\s+/).filter(Boolean)) {
        if (!ids.has(ref)) fail(file, '4.1.2', `${a}="${ref}" on <${t.name}> points at no id`);
      }
    }
    if (t.attrs.tabindex !== undefined && Number(t.attrs.tabindex) > 0) fail(file, '2.4.3', 'positive tabindex');
    if (t.attrs.role === 'img' && !(t.attrs['aria-label'] || t.attrs['aria-labelledby'])) {
      fail(file, '1.1.1', 'role="img" element has no accessible name');
    }
  }

  /* landmarks and headings */
  if (tags.filter((t) => t.name === 'main').length !== 1) fail(file, '1.3.1', 'page needs exactly one <main>');
  const navs = tags.filter((t) => t.name === 'nav');
  if (navs.length > 1 && navs.some((n) => !n.attrs['aria-label'] && !n.attrs['aria-labelledby'])) {
    fail(file, '1.3.1', 'several <nav> landmarks and one has no label');
  }
  const heads = [...src.matchAll(/<h([1-6])\b/g)].map((m) => Number(m[1]));
  if (heads.filter((h) => h === 1).length !== 1) fail(file, '1.3.1', `expected one <h1>, found ${heads.filter((h) => h === 1).length}`);
  heads.reduce((prev, h) => {
    if (h > prev + 1) fail(file, '1.3.1', `heading level jumps from h${prev} to h${h}`);
    return h;
  }, 0);

  /* skip link: first focusable thing in <body> */
  const body = src.slice(src.search(/<body\b/));
  const firstA = body.match(/<(a|button|input|select|textarea)\b([^>]*)>/i);
  const firstAttrs = firstA ? attrsOf('x' + firstA[2]) : {};
  if (!firstA || firstA[1].toLowerCase() !== 'a' || !/^#./.test(firstAttrs.href || '')) {
    fail(file, '2.4.1', 'first focusable element in <body> is not a skip link');
  } else if (!ids.has(firstAttrs.href.slice(1))) {
    fail(file, '2.4.1', `skip link target ${firstAttrs.href} does not exist`);
  }

  /* names */
  for (const m of src.matchAll(/<(button|a)\b([^>]*)>([\s\S]*?)<\/\1>/gi)) {
    const a = attrsOf('x' + m[2]);
    if (m[1].toLowerCase() === 'a' && a.href === undefined) continue;
    const text = m[3].replace(/<[^>]*>/g, '').replace(/&nbsp;|&#160;/g, ' ').trim();
    if (!text && !a['aria-label'] && !a['aria-labelledby'] && !/<img\b[^>]*\balt="[^"]+"/i.test(m[3])) {
      fail(file, '4.1.2', `<${m[1]}> with no accessible name: ${m[0].slice(0, 60)}`);
    }
    if (a.target === '_blank' && !/new (tab|window)/i.test(m[3] + (a['aria-label'] || '') + (a.title || ''))) {
      fail(file, '2.4.4', 'link opens a new tab without saying so');
    }
  }
  for (const t of tags.filter((x) => x.name === 'img')) {
    if (t.attrs.alt === undefined) fail(file, '1.1.1', `<img> without alt: ${t.raw.slice(0, 60)}`);
  }

  /* form controls */
  for (const t of tags.filter((x) => ['input', 'select', 'textarea'].includes(x.name))) {
    if (['hidden', 'submit', 'button', 'reset', 'image'].includes((t.attrs.type || '').toLowerCase())) continue;
    if (t.attrs['aria-label'] || t.attrs['aria-labelledby']) continue;
    if (t.attrs.id && new RegExp(`<label\\b[^>]*\\bfor=["']${t.attrs.id}["']`).test(src)) continue;
    const before = src.slice(0, t.index);
    const lastOpen = before.lastIndexOf('<label');
    const lastClose = before.lastIndexOf('</label>');
    if (lastOpen > lastClose) continue; /* wrapped in a label */
    fail(file, '3.3.2', `form control has no label: ${t.raw.slice(0, 70)}`);
  }
}

/* ---- CSS ---------------------------------------------------------------- */

const cssFile = 'assets/ttx.css';
if (!existsSync(join(root, cssFile))) {
  fail(cssFile, '-', 'stylesheet not found');
} else {
  const css = read(cssFile).replace(/\/\*[\s\S]*?\*\//g, '');
  const vars = {};
  for (const m of css.matchAll(/--([a-z0-9-]+)\s*:\s*([^;]+);/gi)) vars[m[1]] = m[2].trim();
  const col = (name) => {
    const c = vars[name] && parseColour(vars[name]);
    if (!c) fail(cssFile, '1.4.3', `custom property --${name} is missing or not a hex colour`);
    return c;
  };

  /* [foreground, background, minimum, what it is]. Text pairs need 4.5 unless
     the text is large (3.0); UI-component and focus-indicator pairs need 3.0. */
  const pairs = [
    ['ink', 'paper', 4.5, 'body text'],
    ['ink', 'paper-lit', 4.5, 'text on cards'],
    ['ink-soft', 'paper', 4.5, 'secondary text'],
    ['ink-soft', 'paper-lit', 4.5, 'secondary text on cards'],
    ['ink-soft', 'knock', 4.5, 'secondary text on the lightest sheet'],
    ['ink-faint', 'paper', 4.5, 'tertiary text (kickers, labels)'],
    ['ink-faint', 'paper-lit', 4.5, 'tertiary text on cards (spec sheet terms)'],
    ['ink-faint', 'knock', 4.5, 'tertiary text on the lightest sheet'],
    ['paper-lit', 'ink-faint', 4.5, 'red-herring flag'],
    ['signal', 'paper', 4.5, 'section numbers, stop line'],
    ['signal', 'paper-lit', 4.5, 'stop line on cards'],
    ['signal-deep', 'paper', 4.5, 'links'],
    ['signal-deep', 'paper-lit', 4.5, 'links on cards'],
    ['private', 'paper-lit', 4.5, 'private knowledge warning'],
    ['knock', 'signal', 4.5, 'buttons, banner, turn-to number'],
    ['knock', 'signal-lit', 4.5, 'button hover, top of the banner'],
    ['knock', 'signal-deep', 4.5, 'banner, lower end'],
    ['knock', 'private', 4.5, 'private knowledge tab'],
    ['paper', 'ink', 4.5, 'view bar tabs'],
    ['paper-lit', 'ink', 4.5, 'legends, chrome'],
    ['focus', 'paper', 3.0, 'focus indicator on the page'],
    ['focus', 'paper-lit', 3.0, 'focus indicator on cards'],
    ['paper', 'ink', 3.0, 'focus indicator on the view bar (cream outline)']
  ];
  for (const [fg, bg, min, what] of pairs) {
    const a = col(fg), b = col(bg);
    if (!a || !b) continue;
    const r = ratio(a, b);
    if (r < min) fail(cssFile, min === 3 ? '1.4.11' : '1.4.3', `--${fg} on --${bg} is ${r.toFixed(2)}:1, needs ${min}:1 (${what})`);
  }

  if (!/:focus-visible\s*\{[^}]*outline\s*:\s*[^;}]*\d+px/.test(css)) fail(cssFile, '2.4.7', 'no :focus-visible rule with a visible outline');
  for (const m of css.matchAll(/([^{}]+)\{([^}]*)\}/g)) {
    if (/outline\s*:\s*(none|0)\b/.test(m[2]) && !/:focus\s*$/.test(m[1].trim())) {
      fail(cssFile, '2.4.7', `outline removed on "${m[1].trim().slice(0, 50)}"`);
    }
  }
  if (/position\s*:\s*sticky/.test(css) && !/scroll-padding-top\s*:/.test(css)) {
    fail(cssFile, '2.4.11', 'sticky element with no scroll-padding-top; it can cover the focused element');
  }
  if (!/@media\s*\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)/.test(css)) fail(cssFile, '2.3.3', 'no prefers-reduced-motion block');
  for (const m of css.matchAll(/font-size\s*:\s*([0-9.]+)(rem|em|px)/g)) {
    const px = Number(m[1]) * (m[2] === 'px' ? 1 : 16);
    if (px < 11.2) fail(cssFile, '1.4.4', `font-size ${m[1]}${m[2]} is under 11px`);
  }
  for (const m of css.matchAll(/(?:^|[;{\s])(?:min-)?width\s*:\s*([0-9.]+)px/g)) {
    if (Number(m[1]) > 320) fail(cssFile, '1.4.10', `fixed width ${m[1]}px can force horizontal scroll at 320px`);
  }
}

/* ---- JS ----------------------------------------------------------------- */

const renderJs = existsSync(join(root, 'assets/render.js')) ? read('assets/render.js') : '';
if (/role=["']tab["']|role="tab"/.test(read('exercise.html')) || /\.tab\[role/.test(renderJs)) {
  if (!/ArrowRight/.test(renderJs) || !/ArrowLeft/.test(renderJs) || !/tabIndex/.test(renderJs)) {
    fail('assets/render.js', '4.1.2', 'tablist has no arrow-key navigation / roving tabindex');
  }
}
if (!/el\(\s*'h[2-6]'\s*,\s*'section__head'/.test(renderJs)) fail('assets/render.js', '1.3.1', 'gamebook section heads are not headings');
const ttxJs = existsSync(join(root, 'assets/ttx.js')) ? read('assets/ttx.js') : '';
if (!/setAttribute\(\s*'role'\s*,\s*'alert'\s*\)/.test(ttxJs)) fail('assets/ttx.js', '4.1.3', 'console warning is not announced (role="alert")');
if (existsSync(join(root, 'exercise.html')) && !/id="status"[^>]*role="status"/.test(read('exercise.html'))) {
  fail('exercise.html', '4.1.3', 'status region has no role="status"');
}

/* ---- report ------------------------------------------------------------- */

for (const f of findings) console.log(f);
console.error(findings.length
  ? `a11y-check: ${findings.length} finding(s)`
  : `a11y-check: clean (${htmlFiles.length} pages, stylesheet, scripts)`);
process.exit(findings.length ? 1 : 0);
