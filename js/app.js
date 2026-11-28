/* Studio Cerita — antarmuka. */
'use strict';
(function () {
  const SC = window.SC;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const KEY = 'sc_projects_v1';
  const KEY_CUR = 'sc_current';

  /* ---------- Penyimpanan ---------- */
  let projects = [];
  let P = null;
  try { projects = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (_) { projects = []; }
  let saveTimer = null;
  function save(now) {
    clearTimeout(saveTimer);
    const run = () => {
      if (P) P.diubah = Date.now();
      try { localStorage.setItem(KEY, JSON.stringify(projects)); localStorage.setItem(KEY_CUR, P ? P.id : ''); }
      catch (e) { toast('⚠️ Penyimpanan browser penuh. Unduh cadangan (.json) lalu hapus proyek lama / gambar tokoh.'); }
    };
    if (now) run(); else saveTimer = setTimeout(run, 400);
  }
  SC.save = save;

  function toast(t) {
    const el = $('#toast');
    el.textContent = t; el.hidden = false;
    clearTimeout(toast._t); toast._t = setTimeout(() => { el.hidden = true; }, 2600);
  }
  SC.toast = toast;

  async function copy(text) {
    try { await navigator.clipboard.writeText(text); }
    catch (_) {
      const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (e) { /* abaikan */ } ta.remove();
    }
    toast('✅ Tersalin — tinggal tempel');
  }
  function download(name, text, type) {
    const blob = text instanceof Blob ? text : new Blob([text], { type: type || 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  SC.download = download;
  const slug = (s) => (String(s || 'proyek').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'proyek').slice(0, 40);

  /* ---------- Proyek ---------- */
  function projName(p) { return (p.cerita && p.cerita.judul) || (p.brief.ide ? p.brief.ide.slice(0, 28) + '…' : 'Proyek baru') ; }
  function renderProjSel() {
    const sel = $('#projSel');
    sel.innerHTML = projects.slice().sort((a, b) => b.diubah - a.diubah)
      .map((p) => `<option value="${p.id}">${p.brief.mode === 'komik' ? '📖' : '🎬'} ${esc(projName(p))}</option>`).join('');
    sel.value = P.id;
  }
  function openProject(id) {
    P = projects.find((p) => p.id === id) || projects[0];
    save(true);
    renderAll();
  }
  function newProject(mode) {
    const p = SC.blankProject(mode);
    projects.push(p); P = p; save(true); renderAll(); showTab('ide');
  }

  /* ---------- Tab ---------- */
  function showTab(name) {
    $$('#tabs button').forEach((b) => b.classList.toggle('on', b.dataset.tab === name));
    $$('.tab').forEach((t) => t.classList.toggle('on', t.id === 'tab-' + name));
    if (name === 'ai') renderAI();
    if (name === 'edit') renderEditor();
    if (name === 'hasil') renderHasil();
    if (name === 'susun') SC.composer.render(P);
    window.scrollTo({ top: 0 });
  }
  $('#tabs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) showTab(b.dataset.tab); });
  document.addEventListener('click', (e) => { const g = e.target.closest('[data-go]'); if (g) showTab(g.dataset.go); });

  /* ---------- ① Ide ---------- */
  const fillSelect = (sel, items, val) => { sel.innerHTML = items.map((x) => `<option value="${esc(x.id || x)}">${esc(x.label || x)}</option>`).join(''); if (val != null) sel.value = val; };
  fillSelect($('#b-genre'), SC.GENRES);
  fillSelect($('#b-gaya'), SC.STYLES);
  fillSelect($('#b-rasio'), SC.RATIOS);
  fillSelect($('#b-bahasa'), SC.LANGS);
  const BRIEF_KEYS = ['ide', 'genre', 'gaya', 'gayaCustom', 'rasio', 'bahasa', 'jumlahEpisode', 'adeganPerEpisode', 'durasiKlip', 'halamanPerEpisode', 'panelPerHalaman', 'formatKomik', 'teksDiGambar', 'penonton', 'nada', 'lokasiAwal', 'catatan'];
  const NUMS = ['jumlahEpisode', 'adeganPerEpisode', 'durasiKlip', 'halamanPerEpisode', 'panelPerHalaman'];

  function renderIde() {
    const b = P.brief;
    if (!SC.GENRES.includes(b.genre)) { const o = document.createElement('option'); o.value = o.textContent = b.genre; $('#b-genre').appendChild(o); }
    BRIEF_KEYS.forEach((k) => { const el = $('#b-' + k); if (el) el.value = String(b[k] == null ? '' : b[k]); });
    $$('#modeSeg button').forEach((x) => x.classList.toggle('on', x.dataset.mode === b.mode));
    $('#gayaCustomWrap').hidden = b.gaya !== 'custom';
    applyMode();
    renderTokohAwal();
  }
  function applyMode() {
    const k = P.brief.mode === 'komik';
    $$('[data-komik]').forEach((el) => { el.hidden = !k; });
    $$('[data-video]').forEach((el) => { el.hidden = k; });
  }
  BRIEF_KEYS.forEach((k) => {
    const el = $('#b-' + k); if (!el) return;
    el.addEventListener('input', () => {
      let v = el.value;
      if (NUMS.includes(k)) v = Math.max(1, +v || 1);
      if (k === 'teksDiGambar') v = v === 'true';
      P.brief[k] = v;
      if (k === 'gaya') $('#gayaCustomWrap').hidden = v !== 'custom';
      save(); renderProjSel();
    });
  });
  $('#modeSeg').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    P.brief.mode = b.dataset.mode;
    if (b.dataset.mode === 'komik' && P.brief.rasio === '9:16' && !P.cerita) P.brief.rasio = '3:4';
    save(); renderIde(); renderProjSel();
  });

  function renderTokohAwal() {
    const list = $('#tokohAwalList');
    const arr = P.brief.tokohAwal;
    list.innerHTML = arr.length ? '' : '<p class="muted small">Kosong — Gemini akan merancang semua tokoh.</p>';
    arr.forEach((t, i) => {
      const d = document.createElement('div');
      d.className = 'ta';
      d.innerHTML = `
        <label title="Ketuk untuk memilih gambar">${t.gambar ? `<img class="thumb" src="${t.gambar}" alt="">` : '<div class="thumb" style="display:grid;place-items:center">🖼️</div>'}<input type="file" accept="image/*" hidden data-img></label>
        <div class="f">
          <input placeholder="Nama tokoh" value="${esc(t.nama)}" data-k="nama">
          <textarea rows="2" placeholder="Deskripsi singkat: umur, sifat, penampilan" data-k="deskripsi" style="margin-top:6px">${esc(t.deskripsi)}</textarea>
          <div class="row between"><label class="inline small"><input type="checkbox" data-k="punyaGambar" ${t.punyaGambar ? 'checked' : ''}> punya gambar referensi</label><button class="btn ghost sm danger" data-del>Hapus</button></div>
        </div>`;
      d.addEventListener('input', (e) => {
        const k = e.target.dataset.k; if (!k) return;
        t[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.value; save();
      });
      $('[data-del]', d).onclick = () => { arr.splice(i, 1); save(); renderTokohAwal(); };
      $('[data-img]', d).onchange = async (e) => {
        const f = e.target.files[0]; if (!f) return;
        t.gambar = await shrink(f, 256); t.punyaGambar = true; save(); renderTokohAwal();
      };
      list.appendChild(d);
    });
  }
  $('#addTokohAwal').onclick = () => { P.brief.tokohAwal.push({ id: SC.uid(), nama: '', deskripsi: '', punyaGambar: false, gambar: '' }); save(); renderTokohAwal(); };

  /* Perkecil gambar menjadi JPEG dataURL (untuk pustaka tokoh di browser). */
  function shrink(file, max) {
    return new Promise((res, rej) => {
      const img = new Image();
      img.onload = () => {
        const s = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(img.src); res(c.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = rej; img.src = URL.createObjectURL(file);
    });
  }
  SC.shrink = shrink;

  /* ---------- ② Prompt AI ---------- */
  function renderAI() {
    $('#promptBible').textContent = SC.promptBible(P);
    const c = P.cerita;
    const st = $('#bibleStatus');
    st.textContent = c && c.tokoh && c.tokoh.length ? 'sudah ✓' : 'belum'; st.className = 'pill ' + (c && c.tokoh && c.tokoh.length ? 'ok' : '');
    const box = $('#epSteps');
    if (!c || !(c.episode || []).length) {
      box.innerHTML = '<h3>Langkah 2 — Detail tiap episode</h3><p class="muted small">Muncul setelah story bible diproses.</p>';
      return;
    }
    const k = P.brief.mode === 'komik';
    box.innerHTML = `<h3>Langkah 2 — Detail tiap episode</h3><p class="muted small">${k ? 'Halaman, panel, komposisi, ekspresi, teks balon kata.' : 'Adegan per klip: aksi, kamera, frame awal/akhir, dialog, suara, musik.'} Kirim di percakapan Gemini yang SAMA agar nyambung.</p>`;
    c.episode.forEach((ep) => {
      const n = k ? (ep.halaman || []).length : (ep.adegan || []).length;
      const r = document.createElement('div');
      r.className = 'ep-row';
      r.innerHTML = `<div class="t"><b>Ep ${ep.no}</b> ${esc(ep.judul)}</div><span class="pill ${n ? 'ok' : ''}">${n ? n + (k ? ' hlm' : ' adegan') + ' ✓' : 'belum'}</span><button class="btn ${n ? 'ghost' : 'primary'} sm">📋 Salin prompt ep ${ep.no}</button>`;
      $('button', r).onclick = () => copy(SC.promptEpisode(P, ep.no));
      box.appendChild(r);
    });
  }
  $$('[data-copy]').forEach((b) => { b.onclick = () => copy($('#' + b.dataset.copy).textContent); });
  $('#copyContinue').onclick = () => copy(SC.promptContinue);
  $('#clearAnswer').onclick = () => { $('#answer').value = ''; $('#answerMsg').hidden = true; };
  $('#processBtn').onclick = () => {
    const m = $('#answerMsg');
    try {
      const obj = SC.parseAnswer($('#answer').value);
      const r = SC.mergeAnswer(P, obj);
      save(true); renderProjSel(); renderAI();
      m.className = 'msg ' + (r.terpotong ? 'warn' : 'ok');
      m.innerHTML = '✅ ' + esc(r.pesan) + (r.terpotong ? '<br>⚠️ Jawaban tampaknya terpotong — bagian akhirnya mungkin hilang. Minta Gemini melanjutkan lalu proses ulang, atau lengkapi di tab ③.' : '') +
        (r.jenis === 'bible' ? '<br>Berikutnya: salin prompt Episode 1 di Langkah 2.' : '<br>Lihat hasilnya di tab ④ Hasil Prompt.');
      m.hidden = false;
      $('#answer').value = '';
    } catch (e) {
      m.className = 'msg err'; m.textContent = '❌ ' + e.message; m.hidden = false;
    }
  };
  $('#manualBtn').onclick = () => {
    if (!P.cerita) { P.cerita = SC.blankStory(); P.cerita.gaya_visual.gaya = SC.styleOf(P.brief); save(true); }
    showTab('edit');
  };

  /* ---------- ③ Editor cerita (berbasis skema) ---------- */
  function fieldHTML(obj, def, path) {
    const [k, label, type, extra] = def;
    const v = SC.get(obj, k);
    const cls = extra === 'kunci' ? ' class="kunci"' : '';
    const dp = `data-path="${path}" data-k="${k}"`;
    const c = P.cerita;
    if (type === 'area') return `<label${cls}>${esc(label)}<textarea rows="${extra === 'kunci' ? 3 : 2}" ${dp}>${esc(v)}</textarea></label>`;
    if (type === 'num') return `<label>${esc(label)}<input type="number" min="1" ${dp} value="${esc(v)}"></label>`;
    if (type === 'select') return `<label>${esc(label)}<select ${dp}>${extra.map((o) => `<option ${o === v ? 'selected' : ''}>${o}</option>`).join('')}</select></label>`;
    if (type === 'lok') return `<label>${esc(label)}<select ${dp}><option value="">—</option>${c.lokasi.map((l) => `<option value="${esc(l.id)}" ${l.id === v ? 'selected' : ''}>${esc(l.id + ' ' + l.nama)}</option>`).join('')}</select></label>`;
    if (type === 'id1') return `<label>${esc(label)}<select ${dp}><option value="">Narator / —</option>${c.tokoh.map((t) => `<option value="${esc(t.id)}" ${t.id === v ? 'selected' : ''}>${esc(t.id + ' ' + t.nama)}</option>`).join('')}</select></label>`;
    if (type === 'ids') return `<label>${esc(label)}</label><div class="ids">${c.tokoh.map((t) => `<label><input type="checkbox" data-path="${path}" data-k="${k}" data-id="${esc(t.id)}" ${(v || []).includes(t.id) ? 'checked' : ''}> ${esc(t.nama || t.id)}</label>`).join('') || '<span class="muted small">Belum ada tokoh</span>'}</div>`;
    return `<label${cls}>${esc(label)}<input ${dp} value="${esc(v)}"></label>`;
  }
  const fields = (obj, kind, path) => SC.FIELDS[kind].map((d) => fieldHTML(obj, d, path)).join('');

  /* Lokasi objek dari path seperti "tokoh.0" atau "episode.1.adegan.2.dialog.0" */
  const resolve = (path) => (path === '' ? P.cerita : SC.get(P.cerita, path));

  let openState = {};
  function renderEditor() {
    const ed = $('#editor');
    $('#editEmpty').hidden = !!P.cerita;
    if (!P.cerita) { ed.innerHTML = ''; return; }
    $$('details[data-key]', ed).forEach((d) => { openState[d.dataset.key] = d.open; });
    const c = P.cerita;
    const k = P.brief.mode === 'komik';
    const box = (key, title, inner, defOpen) => `<details class="box" data-key="${key}" ${(openState[key] ?? defOpen) ? 'open' : ''}><summary>${title}</summary><div class="body">${inner}</div></details>`;
    const itemHead = (title, delPath, delIdx) => `<div class="row between"><b>${title}</b><button class="btn ghost sm danger" data-del="${delPath}" data-idx="${delIdx}">Hapus</button></div>`;

    let h = '<div class="ed">';
    h += box('umum', '📌 Judul & gaya visual', fields(c, 'cerita', '') + '<h4>Gaya visual (dipakai di semua prompt)</h4>' + fields(c.gaya_visual, 'gaya_visual', 'gaya_visual'), true);

    h += box('tokoh', `👤 Tokoh (${c.tokoh.length})`, c.tokoh.map((t, i) => `<div class="item">${itemHead(`${esc(t.id)} — ${esc(t.nama || 'tanpa nama')}`, 'tokoh', i)}
      <div class="row" style="margin-top:6px"><label title="Gambar referensi (disimpan kecil di browser)">${t.gambar ? `<img class="thumb" src="${t.gambar}" alt="">` : '<div class="thumb" style="display:grid;place-items:center">🖼️</div>'}<input type="file" accept="image/*" hidden data-timg="${i}"></label><span class="muted small">Simpan gambar tokoh hasil Flow di sini sebagai pengingat visual.</span></div>
      ${fields(t, 'tokoh', 'tokoh.' + i)}</div>`).join('') + '<button class="btn ghost sm" data-add="tokoh" style="margin-top:10px">+ Tokoh</button>');

    h += box('lokasi', `🏞️ Lokasi (${c.lokasi.length})`, c.lokasi.map((l, i) => `<div class="item">${itemHead(`${esc(l.id)} — ${esc(l.nama || 'tanpa nama')}`, 'lokasi', i)}${fields(l, 'lokasi', 'lokasi.' + i)}</div>`).join('') + '<button class="btn ghost sm" data-add="lokasi" style="margin-top:10px">+ Lokasi</button>');

    h += box('alur', '🧭 Alur cerita', `<label>Sinopsis<textarea rows="4" data-path="alur" data-k="sinopsis">${esc(c.alur.sinopsis)}</textarea></label>` +
      c.alur.babak.map((b, i) => `<div class="item">${itemHead('Babak ' + (i + 1), 'alur.babak', i)}${fields(b, 'babak', 'alur.babak.' + i)}</div>`).join('') + '<button class="btn ghost sm" data-add="alur.babak" style="margin-top:10px">+ Babak</button>');

    c.episode.forEach((ep, ei) => {
      const base = 'episode.' + ei;
      let inner = `<div class="row between"><span class="muted small">Episode ${ep.no}</span><button class="btn ghost sm danger" data-del="episode" data-idx="${ei}">Hapus episode</button></div>` + fields(ep, 'episode', base);
      if (!k) {
        inner += `<div class="vidsbox"><div class="row between"><div><b>🎞️ Semua untuk Google Vids — Episode ${ep.no}</b><div class="muted small">Help me create + semua scene (visual, naskah, suara, musik) dalam sekali salin.</div></div><button class="btn primary sm" data-vidsall="${ei}">📋 Salin semua</button></div></div>`;
        inner += '<h4>Adegan</h4>' + ep.adegan.map((a, ai) => {
          const p2 = base + '.adegan.' + ai;
          const w = SC.gen.dialogWarn(P, a);
          return `<div class="item">${itemHead('Adegan ' + a.no, base + '.adegan', ai)}${w ? `<div class="msg warn small">⚠️ ${esc(w)}</div>` : ''}${fields(a, 'adegan', p2)}
            <div class="sub"><b class="small">Dialog</b>${a.dialog.map((d, di) => `<div class="item">${itemHead('Baris ' + (di + 1), p2 + '.dialog', di)}${fields(d, 'dialog', p2 + '.dialog.' + di)}</div>`).join('')}
            <button class="btn ghost sm" data-add="${p2}.dialog" style="margin-top:8px">+ Dialog</button></div>
            <div class="vidsbox"><div class="row between"><b>🎞️ Untuk Google Vids</b><button class="btn primary sm" data-vids="${ei}.${ai}">📋 Salin</button></div>
            <pre class="out" data-vidspre="${ei}.${ai}">${esc(SC.gen.vidsScene(P, a).teks)}</pre></div></div>`;
        }).join('') + `<button class="btn ghost sm" data-add="${base}.adegan" style="margin-top:10px">+ Adegan</button>`;
      } else {
        inner += '<h4>Halaman</h4>' + ep.halaman.map((hl, hi) => {
          const p2 = base + '.halaman.' + hi;
          return `<div class="item">${itemHead('Halaman ' + hl.no, base + '.halaman', hi)}${fields(hl, 'halaman', p2)}
            ${hl.panel.map((q, qi) => {
              const p3 = p2 + '.panel.' + qi;
              return `<div class="item">${itemHead('Panel ' + q.no, p2 + '.panel', qi)}${fields(q, 'panel', p3)}
                <div class="sub"><b class="small">Balon kata</b>${q.balon.map((x, xi) => `<div class="item">${itemHead('Balon ' + (xi + 1), p3 + '.balon', xi)}${fields(x, 'balon', p3 + '.balon.' + xi)}</div>`).join('')}
                <button class="btn ghost sm" data-add="${p3}.balon" style="margin-top:8px">+ Balon</button></div></div>`;
            }).join('')}
            <button class="btn ghost sm" data-add="${p2}.panel" style="margin-top:8px">+ Panel</button></div>`;
        }).join('') + `<button class="btn ghost sm" data-add="${base}.halaman" style="margin-top:10px">+ Halaman</button>`;
      }
      h += box('ep' + ei, `🎞️ Episode ${ep.no}: ${esc(ep.judul || '')} <span class="muted small">${k ? ep.halaman.length + ' hlm' : ep.adegan.length + ' adegan'}</span>`, inner);
    });
    h += '<button class="btn ghost" data-add="episode">+ Episode</button></div>';
    ed.innerHTML = h;
  }

  const editor = $('#editor');
  editor.addEventListener('input', (e) => {
    const el = e.target;
    const path = el.dataset.path; const k = el.dataset.k;
    if (path == null || !k) return;
    const obj = resolve(path);
    if (el.dataset.id) {
      const cur = new Set(SC.get(obj, k) || []);
      el.checked ? cur.add(el.dataset.id) : cur.delete(el.dataset.id);
      SC.set(obj, k, [...cur]);
    } else {
      SC.set(obj, k, el.type === 'number' ? +el.value : el.value);
    }
    save();
    if (k === 'judul' && path === '') renderProjSel();
    const m = /^episode\.(\d+)\.adegan\.(\d+)/.exec(path);
    if (m) { const pre = editor.querySelector(`[data-vidspre="${m[1]}.${m[2]}"]`); if (pre) pre.textContent = SC.gen.vidsScene(P, P.cerita.episode[+m[1]].adegan[+m[2]]).teks; }
  });
  editor.addEventListener('change', async (e) => {
    const i = e.target.dataset.timg; if (i == null) return;
    const f = e.target.files[0]; if (!f) return;
    P.cerita.tokoh[+i].gambar = await shrink(f, 256); save(); renderEditor();
  });
  editor.addEventListener('click', (e) => {
    const vb = e.target.closest('[data-vids]');
    if (vb) { const [ei, ai] = vb.dataset.vids.split('.').map(Number); copy(SC.gen.vidsScene(P, P.cerita.episode[ei].adegan[ai]).teks); return; }
    const va = e.target.closest('[data-vidsall]');
    if (va) { copy(SC.gen.vidsAll(P, P.cerita.episode[+va.dataset.vidsall])); return; }
    const add = e.target.closest('[data-add]');
    const del = e.target.closest('[data-del]');
    if (add) {
      const path = add.dataset.add;
      const list = resolve(path);
      const last = path.split('.').pop();
      const n = list.length + 1;
      const nextId = (pre, arr) => { let m = 0; arr.forEach((x) => { const v = +String(x.id || '').replace(/\D/g, ''); if (v > m) m = v; }); return pre + (m + 1); };
      const make = {
        tokoh: () => Object.assign(SC.blankTokoh(n), { id: nextId('C', list) }),
        lokasi: () => Object.assign(SC.blankLokasi(n), { id: nextId('L', list) }),
        babak: () => ({ nama: '', ringkasan: '' }),
        episode: () => SC.blankEpisode(list.reduce((m, x) => Math.max(m, +x.no || 0), 0) + 1),
        adegan: () => Object.assign(SC.blankAdegan(n), { durasi_detik: P.brief.durasiKlip }),
        dialog: () => SC.blankDialog(),
        halaman: () => SC.blankHalaman(n),
        panel: () => SC.blankPanel(n),
        balon: () => SC.blankBalon(),
      }[last];
      list.push(make()); save(); renderEditor();
    }
    if (del) {
      if (!confirm('Hapus item ini?')) return;
      const list = resolve(del.dataset.del);
      list.splice(+del.dataset.idx, 1);
      save(); renderEditor();
    }
  });

  /* ---------- ④ Hasil prompt ---------- */
  let hasilView = 'tokoh';
  let hasilEp = 0;
  const HASIL_VIEWS = () => P.brief.mode === 'komik'
    ? [['tokoh', '👤 Tokoh & Lokasi'], ['komik', '📖 Panel komik'], ['suara', '🔊 Suara'], ['langkah', '✅ Langkah produksi']]
    : [['tokoh', '👤 Tokoh & Lokasi'], ['flow', '🎬 Klip Google Flow'], ['vids', '🎞️ Google Vids'], ['suara', '🔊 Suara'], ['langkah', '✅ Langkah produksi']];

  function oc(title, text, opt) {
    opt = opt || {};
    return `<div class="oc"><div class="head"><div><b>${esc(title)}</b>${opt.note ? `<div class="note">${esc(opt.note)}</div>` : ''}${opt.ing ? `<div class="ing">${opt.ing.map((x) => `<span>${esc(x)}</span>`).join('')}</div>` : ''}${opt.warn ? `<div class="warn">⚠️ ${esc(opt.warn)}</div>` : ''}</div><button class="btn sm" data-cp>📋 Salin</button></div><pre class="out">${esc(text)}</pre></div>`;
  }

  function hasilItems() {
    const c = P.cerita; const G = SC.gen;
    const ep = c.episode[hasilEp];
    const items = [];
    if (hasilView === 'tokoh') {
      items.push(['g', 'Tokoh']);
      c.tokoh.forEach((t) => G.charPrompts(P, t).forEach((x) => items.push([`${t.nama || t.id} — ${x.judul}`, x.teks, { note: x.catatan }])));
      items.push(['g', 'Lokasi']);
      c.lokasi.forEach((l) => G.locPrompts(P, l).forEach((x) => items.push([`${l.nama || l.id} — ${x.judul}`, x.teks, { note: x.catatan }])));
    } else if (hasilView === 'flow' && ep) {
      if (!ep.adegan.length) items.push(['g', 'Detail episode ini belum ada — salin prompt episode di tab ②.']);
      ep.adegan.forEach((a) => {
        const ing = [...(a.tokoh_ids || []).map((id) => '👤 ' + G.nama(P, id)), ...(a.lokasi_id ? ['🏞️ ' + ((G.lokasi(P, a.lokasi_id) || {}).nama || a.lokasi_id)] : [])];
        items.push(['g', `Adegan ${a.no} · ${a.durasi_detik || P.brief.durasiKlip} detik${a.tujuan ? ' · ' + a.tujuan : ''}`]);
        items.push([`Klip Flow — Adegan ${a.no}`, G.flowClip(P, ep, a), { note: 'Mode Ingredients to Video — lampirkan gambar referensi:', ing, warn: G.dialogWarn(P, a) }]);
        const fa = G.framePrompt(P, a, 'awal'); if (fa) items.push([`Frame awal — Adegan ${a.no}`, fa, { note: 'Opsional: untuk mode Frames to Video.' }]);
        const fz = G.framePrompt(P, a, 'akhir'); if (fz) items.push([`Frame akhir — Adegan ${a.no}`, fz, {}]);
      });
    } else if (hasilView === 'vids' && ep) {
      if (!ep.adegan.length) items.push(['g', 'Detail episode ini belum ada — salin prompt episode di tab ②.']);
      else G.vidsEpisode(P, ep).forEach((x) => items.push([x.judul, x.teks, { note: x.catatan }]));
    } else if (hasilView === 'komik' && ep) {
      if (!ep.halaman.length) items.push(['g', 'Detail episode ini belum ada — salin prompt episode di tab ②.']);
      ep.halaman.forEach((h) => {
        items.push(['g', `Halaman ${h.no} · ${h.panel.length} panel`]);
        items.push([`Prompt 1 halaman penuh — Hlm ${h.no}`, G.pagePrompt(P, ep, h), { note: 'Cara cepat: satu gambar berisi semua panel. Lampirkan gambar semua tokoh.' }]);
        h.panel.forEach((q) => {
          const ing = [...(q.tokoh_ids || []).map((id) => '👤 ' + G.nama(P, id)), ...(q.lokasi_id ? ['🏞️ ' + ((G.lokasi(P, q.lokasi_id) || {}).nama || q.lokasi_id)] : [])];
          items.push([`Panel ${h.no}.${q.no} (${q.ukuran})`, G.panelPrompt(P, h, q), { note: 'Lampirkan gambar referensi:', ing }]);
        });
        items.push([`Teks balon — Hlm ${h.no}`, G.lettering(P, h), { note: 'Dipakai otomatis di tab ⑤ Susun Komik.' }]);
      });
    } else if (hasilView === 'suara') {
      c.tokoh.forEach((t) => items.push([`${t.nama || t.id} — profil suara`, `Voice: ${G.voiceLine(t) || '-'}\nSpeech style: ${t.cara_bicara || '-'}\nPersonality: ${t.kepribadian || '-'}`, { note: 'Dipakai otomatis di setiap baris dialog Flow. Di Google Vids, pilih suara voice-over yang paling mirip.' }]));
      c.lokasi.forEach((l) => l.ambience && items.push([`${l.nama || l.id} — ambience`, l.ambience, {}]));
    } else if (hasilView === 'langkah') {
      items.push(['Langkah produksi', G.checklist(P), { note: 'Ikuti berurutan agar tokoh konsisten dan kuota gratis hemat.' }]);
    }
    return items;
  }

  function renderHasil() {
    const has = !!P.cerita;
    $('#hasilEmpty').hidden = has; $('#hasilWrap').hidden = !has;
    if (!has) return;
    const views = HASIL_VIEWS();
    if (!views.find((v) => v[0] === hasilView)) hasilView = 'tokoh';
    $('#hasilChips').innerHTML = views.map(([id, l]) => `<button data-v="${id}" class="${id === hasilView ? 'on' : ''}">${l}</button>`).join('');
    const eps = P.cerita.episode;
    if (hasilEp >= eps.length) hasilEp = 0;
    $('#epPick').innerHTML = eps.map((e, i) => `<option value="${i}">Ep ${e.no}: ${esc(e.judul)}</option>`).join('');
    $('#epPick').value = hasilEp;
    $('#epPickWrap').hidden = !['flow', 'vids', 'komik'].includes(hasilView);
    $('#hasilOut').innerHTML = hasilItems().map((it) => it[0] === 'g' ? `<div class="grouphead">${esc(it[1])}</div>` : oc(it[0], it[1], it[2])).join('');
  }
  $('#hasilChips').onclick = (e) => { const b = e.target.closest('button'); if (b) { hasilView = b.dataset.v; renderHasil(); } };
  $('#epPick').onchange = (e) => { hasilEp = +e.target.value; renderHasil(); };
  $('#hasilOut').onclick = (e) => { const b = e.target.closest('[data-cp]'); if (b) copy(b.closest('.oc').querySelector('pre').textContent); };
  $('#copyEpAll').onclick = () => copy(hasilItems().filter((x) => x[0] !== 'g').map((x) => `### ${x[0]}\n${x[1]}`).join('\n\n'));

  /* ---------- Simpan / ekspor ---------- */
  $('#dlTxt').onclick = () => { if (!P.cerita) return toast('Belum ada cerita.'); download(slug(P.cerita.judul) + '-prompt.txt', SC.gen.allText(P)); };
  $('#dlJson').onclick = () => download(slug(projName(P)) + '.studiocerita.json', JSON.stringify(P, null, 1), 'application/json');
  $('#upJson').onchange = async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try {
      const o = JSON.parse(await f.text());
      if (!o.brief) throw new Error('bukan file proyek Studio Cerita');
      o.id = SC.uid(); o.diubah = Date.now();
      o.brief = Object.assign(SC.blankProject(o.brief.mode).brief, o.brief);
      projects.push(o); P = o; save(true); renderAll(); toast('✅ Proyek dibuka');
    } catch (err) { toast('❌ Gagal membuka: ' + err.message); }
    e.target.value = '';
  };

  /* ---------- Menu proyek ---------- */
  $('#projSel').onchange = (e) => openProject(e.target.value);
  $('#projMenuBtn').onclick = (e) => { e.stopPropagation(); $('#projMenu').hidden = !$('#projMenu').hidden; };
  document.addEventListener('click', (e) => { if (!e.target.closest('#projMenu')) $('#projMenu').hidden = true; });
  $('#projMenu').onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return;
    $('#projMenu').hidden = true;
    const a = b.dataset.act;
    if (a === 'new-video') newProject('video');
    if (a === 'new-komik') newProject('komik');
    if (a === 'dup') { const o = JSON.parse(JSON.stringify(P)); o.id = SC.uid(); if (o.cerita) o.cerita.judul = (o.cerita.judul || '') + ' (salinan)'; projects.push(o); P = o; save(true); renderAll(); toast('📄 Diduplikat'); }
    if (a === 'sample') { const o = SC.sampleProject(); projects.push(o); P = o; save(true); renderAll(); showTab('hasil'); toast('✨ Contoh dimuat — ganti mode di tab ① untuk melihat versi komik'); }
    if (a === 'del') {
      if (!confirm('Hapus proyek "' + projName(P) + '"? Tidak bisa dibatalkan (kecuali Anda punya cadangan .json).')) return;
      projects = projects.filter((p) => p !== P);
      if (!projects.length) projects.push(SC.blankProject('video'));
      P = projects[0]; save(true); renderAll();
    }
  };

  function renderAll() {
    renderProjSel(); renderIde();
    const cur = $('#tabs button.on'); showTab(cur ? cur.dataset.tab : 'ide');
  }

  /* ---------- Mulai ---------- */
  if (!projects.length) projects.push(SC.blankProject('video'));
  P = projects.find((p) => p.id === localStorage.getItem(KEY_CUR)) || projects[0];
  // lengkapi field baru untuk proyek lama
  P.brief = Object.assign(SC.blankProject(P.brief.mode).brief, P.brief);
  renderAll();

  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
  SC.app = { get P() { return P; }, showTab, renderAll };
})();
