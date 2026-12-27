// Only for the phone check: measures how the page runs and shows that on the screen. It sends nothing anywhere. Not part of the site.
(() => {
  const started = performance.now(); const id = Math.random().toString(36).slice(2, 8);
  const log = { id, errors: [], status: {}, sections: {}, cut: {}, audio: [], notes: [] };
  const at = () => Math.round(performance.now() - started);
  const keep = (list, value) => { if (list.length < 40) list.push(value); };
  addEventListener('error', (e) => keep(log.errors, `${at()} ${e.message || (e.target && (e.target.src || e.target.href)) || 'error'}`), true);
  addEventListener('unhandledrejection', (e) => keep(log.errors, `${at()} rejected: ${e.reason}`));
  const real = console.error; console.error = (...all) => { keep(log.errors, `${at()} ${all.map(String).join(' ').slice(0, 300)}`); real(...all); };
  const Audio = window.AudioContext; const contexts = [];
  if (Audio) window.AudioContext = class extends Audio { constructor(...a) { super(...a); contexts.push(this); } };
  for (const type of ['webglcontextlost', 'webglcontextrestored']) addEventListener(type, () => keep(log.notes, `${at()} ${type}`), true);
  addEventListener('pageshow', (e) => keep(log.notes, `${at()} pageshow${e.persisted ? ' from cache' : ''}`));
  document.addEventListener('visibilitychange', () => { keep(log.notes, `${at()} ${document.visibilityState}`); send(); });
  let last = 0, lastY = 0, movedAt = -9999, top = 0;
  const tick = (now) => {
    requestAnimationFrame(tick); const gap = now - last; last = now; const y = scrollY;
    if (Math.abs(y - lastY) > 0.5) movedAt = now; lastY = y; top = Math.max(top, y);
    if (gap > 1000 || document.visibilityState !== 'visible') return;
    const over = document.querySelector('.bar') ? document.querySelector('.bar').dataset.over || 'salt' : 'none';
    const kind = now - movedAt < 200 ? 'moving' : touching ? 'touching' : 'resting';
    const s = ((log.sections[over] ??= {})[kind] ??= { frames: 0, ms: 0, slow: 0, worst: 0, steps: {} });
    s.frames++; s.ms += gap; if (gap > 34) s.slow++; if (gap > s.worst) s.worst = Math.round(gap); const step = Math.min(200, Math.round(gap / 4) * 4); s.steps[step] = (s.steps[step] || 0) + 1;
  };
  let touching = false; addEventListener('touchstart', () => { touching = true; }, { passive: true }); addEventListener('touchend', () => { setTimeout(() => { touching = false; }, 400); }, { passive: true });
  requestAnimationFrame(tick);
  const look = () => {
    for (const s of document.querySelectorAll('.flight')) { const now = s.dataset.status; const seen = (log.status[s.id] ??= []); if (seen.at(-1)?.[0] !== now) seen.push([now, at()]); }
    const v = visualViewport; if (performance.now() - movedAt > 700) for (const b of document.querySelectorAll('.flight a, .flight button, .flight input, .flight h2, .shop__bar')) {
      const r = b.getBoundingClientRect(); const f = b.closest('.flight').getBoundingClientRect(); if (f.top > 1 || f.bottom < innerHeight - 1 || !r.width || !b.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || b.closest('.unseen') || r.width < 2) continue;
      if (r.left < -1 || r.right > innerWidth + 1 || r.top < -1 || r.bottom > (v ? v.offsetTop + v.height : innerHeight) + 1) log.cut[`${b.closest('.flight').id} ${b.className || b.tagName} ${b.textContent.trim().slice(0, 20)}`] = [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom), innerWidth, innerHeight, v && Math.round(v.height)];
    }
  };
  // With the keyboard open: what is left of the screen, and where the field and the headphones are.
  document.addEventListener('focusin', (e) => { if (e.target.type === 'text') setTimeout(() => { const v = visualViewport, r = e.target.getBoundingClientRect(); keep(log.notes, `${at()} typing: sees ${Math.round(v.offsetTop)} to ${Math.round(v.offsetTop + v.height)} of ${innerHeight}, field at ${Math.round(r.top)} to ${Math.round(r.bottom)}`); }, 1200); });
  setInterval(look, 500);
  let gpu = ''; try { const gl = document.createElement('canvas').getContext('webgl2'); const x = gl.getExtension('WEBGL_debug_renderer_info'); gpu = gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER); gl.getExtension('WEBGL_lose_context')?.loseContext(); } catch (e) { gpu = String(e); }
  let before = '';
  function send() {
    const files = performance.getEntriesByType('resource');
    const room = document.querySelector('#room canvas');
    const body = JSON.stringify({ ...log, at: at(), agent: navigator.userAgent, screen: [screen.width, screen.height, devicePixelRatio], view: [innerWidth, innerHeight, visualViewport?.height], gpu, still: matchMedia('(prefers-reduced-motion: reduce)').matches, wide: document.documentElement.scrollWidth - innerWidth, down: [Math.round(top), document.documentElement.scrollHeight], files: files.length, mb: +(files.reduce((n, f) => n + (f.transferSize || f.encodedBodySize || 0), 0) / 1e6).toFixed(2), room: room && [room.width, room.clientWidth], sound: contexts.map((c) => c.state), bag: localStorage.getItem('orrin-bag') });
    before = body; return JSON.parse(body);
  }
  const report = () => { const d = send(); const lines = [`Orrin check ${d.id}`, d.agent.replace(/Mozilla\/5.0 |AppleWebKit\/[\d.]+ |\(KHTML, like Gecko\) /g, ''), `screen ${d.screen.join(' x ')}, view ${d.view.map(Math.round).join(' ')}, ${d.gpu}${d.still ? ', reduced motion' : ''}`, `${Math.round(d.at / 1000)} s, scrolled ${Math.round(100 * (d.down[0] + d.view[0 + 1]) / d.down[1])}%, ${d.files} files, ${d.mb} MB, sideways ${d.wide}, room ${d.room}, sound ${d.sound}`, 'ready: ' + Object.entries(d.status).map(([k, v]) => `${k} ${v.map(([n, t]) => `${n} ${(t / 1000).toFixed(1)}`).join(' > ')}`).join('; ')];
    for (const [where, kinds] of Object.entries(d.sections)) for (const [kind, v] of Object.entries(kinds)) if (kind !== 'resting' || v.slow) { let n = 0, p = 0; for (const [ms, c] of Object.entries(v.steps).map(([x, y]) => [+x, y]).sort((x, y) => x[0] - y[0])) { n += c; if (n >= v.frames * 0.95) { p = ms; break; } } lines.push(`${where} ${kind}: ${Math.round(1000 * v.frames / v.ms)}/s, 95% ${p} ms, slow ${(100 * v.slow / v.frames).toFixed(1)}%, worst ${v.worst}`); }
    lines.push('cut: ' + JSON.stringify(d.cut), 'errors: ' + (d.errors.join(' | ') || 'none'), 'notes: ' + d.notes.join(' | ')); return lines.join('\n'); };
  addEventListener('DOMContentLoaded', () => { const box = document.createElement('div'); box.innerHTML = '<style>#chk{position:fixed;z-index:60;right:0;top:38%;font:600 13px/1.3 system-ui}#chk>button{border-radius:14px 0 0 14px!important}#chk>button,#chk section button{padding:9px 12px;border:0;border-radius:18px;background:#0d2a33;color:#fff;font:inherit;opacity:.82}#chk section{position:fixed;inset:0;overflow:auto;padding:70px 16px 40px;background:#fff;color:#111}#chk pre{white-space:pre-wrap;overflow-wrap:anywhere;font:12px/1.45 ui-monospace,monospace;user-select:text;-webkit-user-select:text}</style><button>Results</button><section hidden><button>Copy</button> <button>Close</button><pre></pre></section>'; box.id = 'chk'; document.body.append(box); const [open, copy, close] = box.querySelectorAll('button'); const page = box.querySelector('section'); const pre = box.querySelector('pre');
    open.onclick = () => { pre.textContent = report(); page.hidden = false; }; close.onclick = () => { page.hidden = true; copy.textContent = 'Copy'; }; copy.onclick = () => navigator.clipboard.writeText(pre.textContent).then(() => { copy.textContent = 'Copied'; }, () => { copy.textContent = 'Hold the text to copy it'; }); });
})();
