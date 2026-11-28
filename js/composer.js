/* Studio Cerita — penyusun halaman komik: gambar panel + balon kata otomatis → PNG. */
'use strict';
(function () {
  const SC = window.SC;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---- IndexedDB kecil untuk gambar panel (bisa besar, jadi tidak di localStorage) ---- */
  const DB = { db: null };
  DB.open = () => DB.db ? Promise.resolve(DB.db) : new Promise((res, rej) => {
    const r = indexedDB.open('studio-cerita', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('img');
    r.onsuccess = () => { DB.db = r.result; res(DB.db); };
    r.onerror = () => rej(r.error);
  });
  DB.put = (k, v) => DB.open().then((db) => new Promise((res, rej) => { const t = db.transaction('img', 'readwrite'); t.objectStore('img').put(v, k); t.oncomplete = res; t.onerror = () => rej(t.error); }));
  DB.get = (k) => DB.open().then((db) => new Promise((res) => { const r = db.transaction('img').objectStore('img').get(k); r.onsuccess = () => res(r.result); r.onerror = () => res(null); }));
  DB.del = (k) => DB.open().then((db) => new Promise((res) => { const t = db.transaction('img', 'readwrite'); t.objectStore('img').delete(k); t.oncomplete = res; }));

  const imgCache = new Map();   // key → HTMLImageElement
  const loadImg = (blob) => new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = URL.createObjectURL(blob); });

  const st = { P: null, ep: 0, page: 0, rects: [], balloons: [], drag: null };
  const keyOf = (pi) => `${st.P.id}|${st.ep}|${st.page}|${pi}`;

  const C = SC.composer = {};

  C.render = function (P) {
    st.P = P;
    const eps = (P.cerita && P.cerita.episode || []).map((e, i) => ({ e, i })).filter((x) => (x.e.halaman || []).length);
    const ok = P.brief.mode === 'komik' && eps.length;
    $('#susunEmpty').hidden = !!ok; $('#susunWrap').hidden = !ok;
    if (!ok) return;
    if (!eps.find((x) => x.i === st.ep)) st.ep = eps[0].i;
    $('#cEp').innerHTML = eps.map((x) => `<option value="${x.i}">Ep ${x.e.no}: ${esc(x.e.judul)}</option>`).join('');
    $('#cEp').value = st.ep;
    const pages = P.cerita.episode[st.ep].halaman;
    if (st.page >= pages.length) st.page = 0;
    $('#cPage').innerHTML = pages.map((h, i) => `<option value="${i}">Halaman ${h.no} (${h.panel.length} panel)</option>`).join('');
    $('#cPage').value = st.page;
    renderPanels();
  };

  function page() { return st.P.cerita.episode[st.ep].halaman[st.page]; }

  async function renderPanels() {
    const h = page();
    const box = $('#cPanels');
    box.innerHTML = h.panel.map((q, i) => `<div class="cp" data-i="${i}"><b>Panel ${q.no} · ${esc(q.ukuran)}</b><span class="muted">${esc((q.aksi || '').slice(0, 70))}</span>
      <label class="btn sm">🖼️ Pilih gambar<input type="file" accept="image/*" hidden data-up="${i}"></label>
      <button class="btn ghost sm" data-clr="${i}" style="width:100%;margin-top:4px">Hapus gambar</button></div>`).join('');
    await Promise.all(h.panel.map(async (q, i) => {
      const k = keyOf(i);
      if (!imgCache.has(k)) {
        const blob = await DB.get(k).catch(() => null);
        imgCache.set(k, blob ? await loadImg(blob) : null);
      }
      box.querySelector(`[data-i="${i}"]`).classList.toggle('has', !!imgCache.get(k));
    }));
    draw();
  }

  /* ---- Tata letak panel ---- */
  function layout(h, webtoon) {
    const W = webtoon ? 1080 : 1600;
    const M = webtoon ? 0 : 48, G = webtoon ? 40 : 26;
    const panels = h.panel;
    if (webtoon) {
      const hts = { kecil: 700, sedang: 1000, besar: 1350, lebar: 650, penuh: 1700 };
      let y = 0;
      const rects = panels.map((q) => { const r = { x: 0, y, w: W, h: hts[q.ukuran] || 1000 }; y += r.h + G; return r; });
      return { W, H: Math.max(y - G, 400), rects };
    }
    const H = 2400;
    // kelompokkan panel ke dalam baris
    const rows = [];
    let cur = [];
    panels.forEach((q, i) => {
      const full = ['lebar', 'penuh', 'besar'].includes(q.ukuran);
      if (full) { if (cur.length) rows.push(cur); rows.push([i]); cur = []; return; }
      cur.push(i);
      const cap = panels[cur[0]].ukuran === 'kecil' && q.ukuran === 'kecil' ? 3 : 2;
      if (cur.length >= cap) { rows.push(cur); cur = []; }
    });
    if (cur.length) rows.push(cur);
    const weight = (row) => Math.max(...row.map((i) => ({ penuh: 3, besar: 1.5, lebar: 0.85, sedang: 1, kecil: 0.85 }[panels[i].ukuran] || 1)));
    const ws = rows.map(weight);
    const total = ws.reduce((a, b) => a + b, 0);
    const avail = H - 2 * M - G * (rows.length - 1);
    const rects = [];
    let y = M;
    rows.forEach((row, ri) => {
      const rh = avail * ws[ri] / total;
      const cw = (W - 2 * M - G * (row.length - 1)) / row.length;
      row.forEach((pi, k) => { rects[pi] = { x: M + k * (cw + G), y, w: cw, h: rh }; });
      y += rh + G;
    });
    return { W, H, rects };
  }

  /* ---- Gambar ---- */
  const FONT = '"Comic Sans MS", "Comic Neue", "Chalkboard SE", "Trebuchet MS", system-ui, sans-serif';

  function wrap(ctx, text, maxW) {
    const words = String(text).split(/\s+/).filter(Boolean);
    const lines = []; let line = '';
    words.forEach((w) => {
      const t = line ? line + ' ' + w : w;
      if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t;
    });
    if (line) lines.push(line);
    return lines;
  }

  function defaultPos(q, idx) {
    const s = q.ruang_balon || 'top';
    const x = s.includes('left') || s === 'left' ? 0.05 : s.includes('right') || s === 'right' ? 0.5 : (idx % 2 ? 0.5 : 0.05);
    const y = s === 'bottom' ? 0.68 : s === 'left' || s === 'right' ? 0.3 + idx * 0.2 : 0.04 + idx * 0.16;
    return { x, y };
  }

  function draw() {
    const P = st.P; const h = page();
    const webtoon = P.brief.formatKomik === 'webtoon';
    const L = layout(h, webtoon);
    const cv = $('#cCanvas'); const ctx = cv.getContext('2d');
    cv.width = L.W; cv.height = L.H;
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, L.W, L.H);
    st.rects = L.rects; st.balloons = [];
    const thick = $('#cBorder').checked ? 6 : 3;

    h.panel.forEach((q, i) => {
      const r = L.rects[i]; if (!r) return;
      const img = imgCache.get(keyOf(i));
      ctx.save();
      ctx.beginPath(); ctx.rect(r.x, r.y, r.w, r.h); ctx.clip();
      if (img) {
        const s = Math.max(r.w / img.width, r.h / img.height);
        const w = img.width * s, hh = img.height * s;
        ctx.drawImage(img, r.x + (r.w - w) / 2, r.y + (r.h - hh) / 2, w, hh);
      } else {
        ctx.fillStyle = '#eef0f4'; ctx.fillRect(r.x, r.y, r.w, r.h);
        ctx.fillStyle = '#9aa2b1'; ctx.font = `600 ${Math.round(L.W / 36)}px system-ui`; ctx.textAlign = 'center';
        ctx.fillText(`Panel ${q.no}`, r.x + r.w / 2, r.y + r.h / 2);
        ctx.font = `${Math.round(L.W / 60)}px system-ui`;
        wrap(ctx, q.aksi || '', r.w * 0.8).slice(0, 4).forEach((ln, k) => ctx.fillText(ln, r.x + r.w / 2, r.y + r.h / 2 + 40 + k * 30));
      }
      ctx.restore();
      if (!webtoon || thick > 3) { ctx.lineWidth = thick; ctx.strokeStyle = '#111'; ctx.strokeRect(r.x, r.y, r.w, r.h); }

      (q.balon || []).forEach((b, bi) => {
        if (!String(b.teks || '').trim()) return;
        if (!b.pos) b.pos = defaultPos(q, bi);
        drawBalloon(ctx, L, r, q, b);
      });
    });
  }

  function drawBalloon(ctx, L, r, q, b) {
    const base = L.W / 40;                       // ±40px pada halaman 1600px
    const size = b.jenis === 'sfx' ? base * 2.2 : b.jenis === 'bisik' ? base * 0.85 : base;
    ctx.font = `${b.jenis === 'teriak' || b.jenis === 'sfx' ? '800' : '600'} ${Math.round(size)}px ${FONT}`;
    const maxW = Math.min(r.w * 0.62, L.W * 0.36);
    const text = b.jenis === 'teriak' || b.jenis === 'sfx' ? String(b.teks).toUpperCase() : String(b.teks);
    const lines = wrap(ctx, text, maxW);
    const lh = size * 1.18;
    const tw = Math.max(...lines.map((l) => ctx.measureText(l).width));
    const padX = b.jenis === 'narasi' ? size * 0.6 : size * 1.0, padY = b.jenis === 'narasi' ? size * 0.5 : size * 0.75;
    const bw = tw + padX * 2, bh = lines.length * lh + padY * 2;
    // jaga balon tetap di dalam panel
    const m = size * 0.6;
    const x = Math.max(r.x + m, Math.min(r.x + r.w - bw * 1.1 - m, r.x + b.pos.x * r.w));
    const y = Math.max(r.y + m, Math.min(r.y + r.h - bh * 1.1 - m, r.y + b.pos.y * r.h));
    const cx = x + bw / 2, cy = y + bh / 2;
    ctx.save();
    ctx.lineWidth = Math.max(3, L.W / 400); ctx.strokeStyle = '#111'; ctx.fillStyle = '#fff';

    if (b.jenis === 'sfx') {
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = size / 5; ctx.strokeStyle = '#111'; ctx.fillStyle = '#ffd43b';
      lines.forEach((ln, k) => { const ty = y + padY + lh * (k + 0.5); ctx.strokeText(ln, cx, ty); ctx.fillText(ln, cx, ty); });
    } else {
      // ekor balon menunjuk ke arah tengah-bawah panel
      if (b.jenis !== 'narasi') {
        const tx = cx + (cx < r.x + r.w / 2 ? size * 1.6 : -size * 1.6);
        const ty = Math.min(r.y + r.h - 10, y + bh + size * 1.8);
        if (b.jenis === 'pikir') {
          [0.45, 0.7, 0.9].forEach((t, k) => { ctx.beginPath(); ctx.arc(cx + (tx - cx) * t, y + bh + (ty - y - bh) * t, size * (0.35 - k * 0.09), 0, Math.PI * 2); ctx.fill(); ctx.stroke(); });
        } else {
          ctx.beginPath(); ctx.moveTo(cx - size * 0.5, cy + bh * 0.3); ctx.lineTo(tx, ty); ctx.lineTo(cx + size * 0.5, cy + bh * 0.3); ctx.closePath(); ctx.fill(); ctx.stroke();
        }
      }
      ctx.beginPath();
      if (b.jenis === 'narasi') {
        ctx.fillStyle = '#fff6c7'; ctx.rect(x, y, bw, bh);
      } else if (b.jenis === 'teriak') {
        const n = 18;
        for (let k = 0; k <= n; k++) {
          const a = (k / n) * Math.PI * 2; const rr = k % 2 ? 1 : 1.16;
          const px = cx + Math.cos(a) * (bw / 2) * rr * 1.08, py = cy + Math.sin(a) * (bh / 2) * rr * 1.12;
          k ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
        }
      } else {
        ctx.ellipse(cx, cy, bw / 2 * 1.1, bh / 2 * 1.08, 0, 0, Math.PI * 2);
      }
      if (b.jenis === 'bisik') ctx.setLineDash([size * 0.35, size * 0.25]);
      ctx.fill(); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#111'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      lines.forEach((ln, k) => ctx.fillText(ln, cx, y + padY + lh * (k + 0.5)));
    }
    ctx.restore();
    st.balloons.push({ b, r, x, y, w: bw, h: bh });
  }

  /* ---- Interaksi: seret & ubah teks ---- */
  const cv = $('#cCanvas');
  const toCanvas = (e) => { const rc = cv.getBoundingClientRect(); return { x: (e.clientX - rc.left) * cv.width / rc.width, y: (e.clientY - rc.top) * cv.height / rc.height }; };
  const hit = (pt) => { for (let i = st.balloons.length - 1; i >= 0; i--) { const z = st.balloons[i]; if (pt.x >= z.x && pt.x <= z.x + z.w && pt.y >= z.y && pt.y <= z.y + z.h) return z; } return null; };
  cv.addEventListener('pointerdown', (e) => {
    const pt = toCanvas(e); const z = hit(pt); if (!z) return;
    st.drag = { z, dx: pt.x - z.x, dy: pt.y - z.y }; cv.setPointerCapture(e.pointerId); cv.style.cursor = 'grabbing';
  });
  cv.addEventListener('pointermove', (e) => {
    if (!st.drag) return;
    const pt = toCanvas(e); const { z, dx, dy } = st.drag;
    z.b.pos = { x: Math.max(-0.1, Math.min(0.95, (pt.x - dx - z.r.x) / z.r.w)), y: Math.max(-0.1, Math.min(0.95, (pt.y - dy - z.r.y) / z.r.h)) };
    draw();
  });
  const end = () => { if (st.drag) { st.drag = null; cv.style.cursor = ''; SC.save(); } };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  cv.addEventListener('dblclick', (e) => {
    const z = hit(toCanvas(e)); if (!z) return;
    const t = prompt('Ubah teks balon:', z.b.teks); if (t == null) return;
    z.b.teks = t; SC.save(); draw();
  });

  $('#cEp').onchange = (e) => { st.ep = +e.target.value; st.page = 0; C.render(st.P); };
  $('#cPage').onchange = (e) => { st.page = +e.target.value; renderPanels(); };
  $('#cBorder').onchange = draw;
  $('#cPanels').addEventListener('change', async (e) => {
    const i = e.target.dataset.up; if (i == null) return;
    const f = e.target.files[0]; if (!f) return;
    await DB.put(keyOf(i), f).catch(() => SC.toast('⚠️ Gambar tidak bisa disimpan permanen di browser ini (tetap dipakai sementara).'));
    imgCache.set(keyOf(i), await loadImg(f));
    renderPanels();
  });
  $('#cPanels').addEventListener('click', async (e) => {
    const i = e.target.dataset.clr; if (i == null) return;
    await DB.del(keyOf(i)).catch(() => {}); imgCache.set(keyOf(i), null); renderPanels();
  });
  $('#cDownload').onclick = () => {
    draw();
    const ep = st.P.cerita.episode[st.ep]; const h = page();
    cv.toBlob((blob) => SC.download(`komik-ep${ep.no}-hlm${h.no}.png`, blob), 'image/png');
  };
})();
