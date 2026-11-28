/* Studio Cerita — penyusun prompt siap tempel untuk Google Flow, Google Vids, dan gambar komik.
   Semua berbasis template (tanpa AI), jadi selalu konsisten dan gratis. */
'use strict';
(function () {
  const SC = window.SC;
  const G = SC.gen = {};

  const clean = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
  const dot = (s) => { s = clean(s); if (s) s = s[0].toUpperCase() + s.slice(1); return s && !/[.!?"]$/.test(s) ? s + '.' : s; };
  const join = (parts, sep) => parts.map(clean).filter(Boolean).join(sep || ' ');

  G.tokoh = (p, id) => ((p.cerita && p.cerita.tokoh) || []).find((t) => t.id === id);
  G.lokasi = (p, id) => ((p.cerita && p.cerita.lokasi) || []).find((l) => l.id === id);
  G.nama = (p, id) => { const t = G.tokoh(p, id); return t ? (t.nama || t.id) : (id ? id : 'Narator'); };

  G.styleLine = (p) => {
    const gv = (p.cerita && p.cerita.gaya_visual) || {};
    return join([dot(gv.gaya || SC.styleOf(p.brief)), gv.palet && dot('Color palette: ' + gv.palet), gv.lensa && dot(gv.lensa)]);
  };
  G.negative = (p) => {
    const gv = (p.cerita && p.cerita.gaya_visual) || {};
    return join(['no text, no subtitles, no captions, no watermark, no logo, no extra fingers, no deformed hands, no style change between shots', gv.negatif && 'avoid: ' + clean(gv.negatif).replace(/\.$/, '')], ', ');
  };
  G.charLine = (t) => `${t.nama || t.id}: ${dot(t.kunci_visual || join([t.usia, t.gender, t.wajah, t.rambut, t.tubuh, t.pakaian, t.aksesoris, t.ciri_khas], ', '))}`;
  G.voiceLine = (t) => join([t.suara && t.suara.tipe, t.suara && t.suara.nada, t.suara && t.suara.tempo, t.suara && t.suara.aksen && t.suara.aksen + ' accent', t.suara && t.suara.catatan], ', ');

  /* ---------- Tokoh & lokasi (gambar referensi / Ingredients) ---------- */
  G.charPrompts = (p, t) => {
    const style = G.styleLine(p);
    const look = t.kunci_visual || join([t.wajah, t.rambut, t.tubuh, t.pakaian, t.aksesoris, t.ciri_khas], ', ');
    return [
      {
        judul: 'Lembar karakter (turnaround 4 sisi)',
        catatan: 'Buat di Google Flow (mode gambar) atau Gemini. Simpan hasil terbaik sebagai Ingredient / gambar referensi tokoh ini.',
        teks: `Character reference sheet, model sheet turnaround of ONE character shown four times side by side: front view, three-quarter view, side profile, back view. Full body, standing in a neutral relaxed pose, arms slightly away from the body, neutral expression, the exact same outfit and proportions in all four views.
Character: ${dot(look)}
${style}
Plain flat light-grey studio background, even soft lighting, no shadows on the background, sharp details, high resolution. ${G.negative(p)}.`,
      },
      {
        judul: 'Potret close-up (wajah)',
        catatan: 'Untuk referensi wajah yang tajam. Pakai bersama lembar karakter.',
        teks: `Close-up portrait headshot of ${dot(look)}
Expression: ${clean(t.ekspresi_khas) || 'calm, natural'}. Looking slightly off camera, shoulders visible.
${style}
Soft key light, simple blurred background matching the style, crisp facial detail. ${G.negative(p)}.`,
      },
      {
        judul: 'Lembar ekspresi (6 ekspresi)',
        catatan: 'Opsional — membantu wajah tetap sama saat emosi berubah.',
        teks: `Expression sheet of the same character in a 3x2 grid of head-and-shoulders portraits: happy, sad, angry, surprised, scared, determined. Identical face, hair and outfit in every cell.
Character: ${dot(look)}
${style}
Plain light background, consistent lighting. ${G.negative(p)}.`,
      },
    ];
  };

  G.locPrompts = (p, l) => {
    const style = G.styleLine(p);
    return [{
      judul: 'Latar / background plate',
      catatan: 'Tanpa orang — simpan sebagai Ingredient lokasi agar latar konsisten di semua adegan.',
      teks: `Establishing shot of an empty location, no people: ${dot(l.deskripsi_visual)}
${join([l.waktu && 'Time: ' + l.waktu + '.', l.cuaca && 'Weather: ' + l.cuaca + '.', l.pencahayaan && 'Lighting: ' + dot(l.pencahayaan), l.properti && 'Key props: ' + dot(l.properti), l.suasana && 'Mood: ' + dot(l.suasana)])}
${style}
Aspect ratio ${SC.ratioOf(p.brief).en}. Wide angle, deep focus, richly detailed. ${G.negative(p)}.`,
    }];
  };

  /* ---------- Video: Google Flow / Veo ---------- */
  G.flowClip = (p, ep, a) => {
    const b = p.brief;
    const lok = G.lokasi(p, a.lokasi_id);
    const chars = (a.tokoh_ids || []).map((id) => G.tokoh(p, id)).filter(Boolean);
    const k = a.kamera || {};
    const L = [];
    L.push(`STYLE: ${G.styleLine(p)} ${SC.ratioOf(b).en}.`);
    if (lok) L.push(`SETTING: ${lok.nama ? lok.nama + ' — ' : ''}${dot(lok.deskripsi_visual)} ${join([lok.waktu && lok.waktu + '.', lok.pencahayaan && 'Lighting: ' + dot(lok.pencahayaan)])}`);
    if (chars.length) {
      L.push('CHARACTERS (must look exactly like their reference images):');
      chars.forEach((t) => L.push('- ' + G.charLine(t)));
    }
    L.push(`ACTION: ${dot(G.names(p, a.aksi))}`);
    if (a.ekspresi) L.push(`PERFORMANCE: ${dot(G.names(p, a.ekspresi))}`);
    const cam = join([k.shot, k.gerak, k.sudut, k.lensa], ', ');
    if (cam) L.push(`CAMERA: ${dot(G.names(p, cam))}`);
    const dl = (a.dialog || []).filter((d) => clean(d.teks));
    if (dl.length) {
      L.push(`DIALOGUE (spoken aloud in ${SC.langOf(b).label}, lip-synced):`);
      dl.forEach((d) => {
        const t = G.tokoh(p, d.tokoh_id);
        const how = join([d.emosi, d.cara, t && G.voiceLine(t)], ', ');
        L.push(`- ${G.nama(p, d.tokoh_id)}${how ? ' (' + how + ')' : ''} says: "${clean(d.teks)}"`);
      });
    }
    if (clean(a.narasi)) L.push(`VOICE-OVER (narrator, ${SC.langOf(b).label}): "${clean(a.narasi)}"`);
    const audio = join([a.sfx && 'Sound effects: ' + dot(a.sfx), (a.ambience || (lok && lok.ambience)) && 'Ambience: ' + dot(a.ambience || lok.ambience), a.musik && 'Music: ' + dot(a.musik)]);
    if (audio) L.push(`AUDIO: ${audio}`);
    L.push(`RULES: Duration ${a.durasi_detik || b.durasiKlip} seconds, one continuous shot. Keep faces, hair and outfits identical to the references. ${G.negative(p)}.`);
    return L.join('\n');
  };

  G.framePrompt = (p, a, which) => {
    const lok = G.lokasi(p, a.lokasi_id);
    const chars = (a.tokoh_ids || []).map((id) => G.tokoh(p, id)).filter(Boolean);
    const desc = G.names(p, which === 'awal' ? a.frame_awal : a.frame_akhir);
    if (!clean(desc)) return '';
    return `Single cinematic still frame: ${dot(desc)}
${chars.map((t) => G.charLine(t)).join('\n')}
${lok ? 'Location: ' + dot(lok.deskripsi_visual) : ''}
${G.styleLine(p)} ${SC.ratioOf(p.brief).en}. ${G.negative(p)}.`.replace(/\n{2,}/g, '\n');
  };

  G.dialogWords = (a) => (a.dialog || []).reduce((s, d) => s + clean(d.teks).split(' ').filter(Boolean).length, 0) + clean(a.narasi).split(' ').filter(Boolean).length;
  G.dialogWarn = (p, a) => {
    const dur = +a.durasi_detik || p.brief.durasiKlip;
    const w = G.dialogWords(a);
    const max = Math.round(dur * SC.WORDS_PER_SEC);
    return w > max ? `Dialog ${w} kata untuk ${dur} detik (maks ±${max}). Bisa terpotong — pendekkan atau bagi menjadi 2 klip.` : '';
  };

  /* ---------- Video: Google Vids ---------- */

  /* Ganti id tokoh/lokasi (C1, L2) di dalam teks bebas dengan namanya. */
  G.names = (p, text) => String(text == null ? '' : text).replace(/\b([CL])(\d{1,2})\b/g, (m, k, n) => {
    const x = k === 'C' ? G.tokoh(p, k + n) : G.lokasi(p, k + n);
    return x && x.nama ? x.nama : m;
  });

  /* Satu scene Google Vids (dipakai di tab Hasil dan di editor adegan). */
  G.vidsScene = (p, a) => {
    const b = p.brief;
    const N = (t) => G.names(p, t);
    const lok = G.lokasi(p, a.lokasi_id);
    const chars = (a.tokoh_ids || []).map((id) => G.tokoh(p, id)).filter(Boolean);
    const lines = (a.dialog || []).filter((d) => clean(d.teks)).map((d) => `${G.nama(p, d.tokoh_id)}${clean(d.emosi) ? ' (' + clean(d.emosi) + ')' : ''}: "${clean(d.teks)}"`);
    if (clean(a.narasi)) lines.unshift(`Narator: "${clean(a.narasi)}"`);
    const cam = join([a.kamera && a.kamera.shot, a.kamera && a.kamera.gerak, a.kamera && a.kamera.sudut], ', ');
    return {
      judul: `Scene ${a.no} — ${clean(N(a.tujuan)) || (lok && lok.nama) || ''}`,
      catatan: 'Visual: buat klip AI di Vids (atau impor klip dari Flow). Naskah: masukkan ke AI voiceover / rekam suara.',
      teks: `SCENE ${a.no} (${a.durasi_detik || b.durasiKlip} detik)

VISUAL PROMPT (Vids AI video / image):
${join([G.styleLine(p), lok && 'Setting: ' + dot(lok.deskripsi_visual), chars.map((t) => `${t.nama || t.id}: ${dot(t.kunci_visual)}`).join(' '), 'Action: ' + dot(N(a.aksi)), clean(a.ekspresi) && 'Performance: ' + dot(N(a.ekspresi)), cam && 'Camera: ' + dot(N(cam)), SC.ratioOf(b).en + '.', 'No text on screen.'])}

VOICE-OVER / DIALOG SCRIPT (${SC.langOf(b).label}):
${lines.join('\n') || '(tanpa dialog — biarkan musik)'}

SUARA: ${chars.map((t) => `${t.nama}: ${G.voiceLine(t) || '-'}`).join(' | ') || '-'}
MUSIK: ${clean(a.musik) || '-'}   SFX: ${clean(a.sfx) || '-'}
TRANSISI: ${clean(a.transisi) || 'cut'}`,
    };
  };

  /* Semua isi Google Vids satu episode dalam satu teks (sekali salin). */
  G.vidsAll = (p, ep) => {
    const items = G.vidsEpisode(p, ep);
    return `GOOGLE VIDS — EPISODE ${ep.no}: ${clean(ep.judul)}
Cara pakai: (1) tempel bagian "HELP ME CREATE" di Vids → Help me create. (2) Untuk tiap scene, buat/ganti visual dengan VISUAL PROMPT-nya, lalu masukkan naskah ke AI voiceover.

===== HELP ME CREATE =====
${items[0].teks}

` + items.slice(1).map((x) => '===== ' + x.teks).join('\n\n');
  };
  G.vidsEpisode = (p, ep) => {
    const b = p.brief;
    const c = p.cerita;
    const out = [];
    out.push({
      judul: `Prompt "Help me create" — Episode ${ep.no}`,
      catatan: 'Tempel di Google Vids → Help me create. Lalu ganti tiap scene dengan klip/gambar dari daftar di bawah.',
      teks: `Create a ${b.rasio === '9:16' ? 'vertical 9:16' : b.rasio} short drama video titled "${clean(c.judul)} — Episode ${ep.no}: ${clean(ep.judul)}".
Genre: ${b.genre}. Audience: ${b.penonton}. Language of voice-over and on-screen text: ${SC.langOf(b).label}.
Story of this episode: ${clean(ep.ringkasan)}
End with this cliffhanger: ${clean(ep.hook_akhir)}
Visual style: ${G.styleLine(p)}
Make ${(ep.adegan || []).length || b.adeganPerEpisode} scenes, each ${b.durasiKlip} seconds or less, with an emotional voice-over script, subtle background music, and minimal on-screen text.`,
    });
    (ep.adegan || []).forEach((a) => out.push(G.vidsScene(p, a)));
    return out;
  };

  /* ---------- Komik ---------- */
  const SPACE = { top: 'at the top', 'top-left': 'in the top-left corner', 'top-right': 'in the top-right corner', bottom: 'at the bottom', left: 'on the left side', right: 'on the right side' };
  const SIZE = { kecil: 'small square', sedang: 'medium', besar: 'large', lebar: 'wide horizontal', penuh: 'full-page splash' };

  G.panelPrompt = (p, h, q) => {
    const b = p.brief;
    const lok = G.lokasi(p, q.lokasi_id);
    const chars = (q.tokoh_ids || []).map((id) => G.tokoh(p, id)).filter(Boolean);
    const L = [];
    L.push(`Single ${SIZE[q.ukuran] || ''} comic panel illustration. ${G.styleLine(p)}`);
    if (lok) L.push(`Location: ${dot(lok.deskripsi_visual)}${lok.pencahayaan ? ' Lighting: ' + dot(lok.pencahayaan) : ''}`);
    if (chars.length) { L.push('Characters (identical to their reference sheets):'); chars.forEach((t) => L.push('- ' + G.charLine(t))); }
    if (q.komposisi) L.push(`Composition: ${dot(G.names(p, q.komposisi))}`);
    L.push(`Action: ${dot(G.names(p, q.aksi))}`);
    if (q.ekspresi) L.push(`Expressions: ${dot(q.ekspresi)}`);
    if (q.kamera) L.push(`Camera angle: ${dot(q.kamera)}`);
    const bal = (q.balon || []).filter((x) => clean(x.teks));
    if (b.teksDiGambar && bal.length) {
      L.push('Draw these speech balloons with clean comic lettering, text exactly as written:');
      bal.forEach((x) => L.push(`- ${x.jenis} balloon from ${G.nama(p, x.tokoh_id)}: "${clean(x.teks)}"`));
      L.push(`No watermark, no extra text. ${G.negative(p).replace('no text, no subtitles, no captions, ', '')}.`);
    } else {
      L.push(`Leave clean empty space ${SPACE[q.ruang_balon] || 'at the top'} for speech balloons that will be added later.`);
      L.push(`${G.negative(p)}, no speech balloons, no lettering.`);
    }
    return L.join('\n');
  };

  G.pagePrompt = (p, ep, h) => {
    const b = p.brief;
    const L = [];
    L.push(`A complete ${b.formatKomik === 'webtoon' ? 'vertical webtoon scroll section' : 'comic book page'} with ${(h.panel || []).length} panels, clear black gutters between panels. ${G.styleLine(p)}`);
    if (h.layout) L.push(`Panel layout: ${dot(h.layout)}`);
    const ids = [...new Set((h.panel || []).flatMap((q) => q.tokoh_ids || []))];
    const chars = ids.map((id) => G.tokoh(p, id)).filter(Boolean);
    if (chars.length) { L.push('Characters (identical in every panel):'); chars.forEach((t) => L.push('- ' + G.charLine(t))); }
    (h.panel || []).forEach((q) => {
      const lok = G.lokasi(p, q.lokasi_id);
      L.push(`Panel ${q.no} (${SIZE[q.ukuran] || q.ukuran}): ${join([lok && lok.nama && 'at ' + lok.nama, q.komposisi, q.aksi, q.ekspresi, q.kamera], '. ')}.`);
      if (b.teksDiGambar) (q.balon || []).filter((x) => clean(x.teks)).forEach((x) => L.push(`  ${x.jenis} balloon (${G.nama(p, x.tokoh_id)}): "${clean(x.teks)}"`));
    });
    L.push(b.teksDiGambar ? 'Clean comic lettering, text exactly as written. No watermark.' : `Leave empty space in each panel for speech balloons. ${G.negative(p)}, no lettering.`);
    return L.join('\n');
  };

  G.lettering = (p, h) => (h.panel || []).map((q) => {
    const bal = (q.balon || []).filter((x) => clean(x.teks));
    return `Panel ${q.no}:\n` + (bal.length ? bal.map((x) => `  [${x.jenis}] ${x.tokoh_id ? G.nama(p, x.tokoh_id) + ': ' : ''}${clean(x.teks)}`).join('\n') : '  (tanpa teks)');
  }).join('\n');

  /* ---------- Langkah produksi ---------- */
  G.checklist = (p) => {
    const c = p.cerita || {};
    const v = p.brief.mode !== 'komik';
    const t = (c.tokoh || []).map((x) => x.nama || x.id).join(', ');
    const l = (c.lokasi || []).map((x) => x.nama || x.id).join(', ');
    const s = [
      `1. Buka Google Flow (labs.google/flow) dan buat proyek baru bernama "${clean(c.judul) || 'Proyek'}". Atur rasio ${p.brief.rasio}.`,
      `2. Buat gambar referensi tiap tokoh (${t || '-'}) dari tab "Tokoh & Lokasi" — mulai dari lembar karakter. Ulangi sampai wajah & baju pas, lalu SIMPAN sebagai Ingredient. Jangan ganti gambar ini di tengah produksi.`,
      `3. Buat background tiap lokasi (${l || '-'}) dan simpan juga sebagai Ingredient.`,
    ];
    if (v) {
      s.push(
        '4. Untuk setiap adegan: pilih mode "Ingredients to Video", lampirkan gambar tokoh + lokasi yang tertera, lalu tempel prompt klip Flow. Generate 2–4 variasi, pilih yang paling konsisten.',
        '5. Jika gerakan sulit dikontrol, buat dulu Frame awal & Frame akhir sebagai gambar, lalu pakai mode "Frames to Video".',
        '6. Susun klip berurutan di Scenebuilder Flow (atau unduh dan susun di Google Vids / CapCut). Gunakan "Extend" bila adegan butuh lebih panjang.',
        '7. Cek ulang: dialog sudah sesuai naskah? Jika suara tokoh berubah-ubah, ganti audio dialog dengan voice-over dari Google Vids atau rekaman sendiri.',
        '8. Versi Google Vids: tempel prompt "Help me create", lalu ganti tiap scene dengan klip dari Flow dan masukkan naskah voice-over.',
        '9. Hemat kuota gratis: uji prompt dengan 1 variasi dulu, baru perbanyak saat sudah yakin.',
      );
    } else {
      s.push(
        '4. Untuk setiap panel: lampirkan gambar referensi tokoh + lokasi, tempel prompt panel. Generate beberapa variasi dan pilih yang paling konsisten.',
        '5. Alternatif cepat: pakai "Prompt 1 halaman penuh" — satu gambar langsung berisi semua panel (konsistensi antar panel lebih baik, detail lebih kecil).',
        '6. Unduh gambar panel, buka tab "Susun Komik", unggah tiap panel. Balon kata otomatis dibuat dari naskah — geser posisinya bila perlu.',
        '7. Unduh halaman sebagai PNG. Untuk webtoon, pakai format vertikal agar langsung siap diunggah.',
        '8. Hemat kuota gratis: uji 1 panel dulu, baru lanjut setelah gaya dan tokoh sudah pas.',
      );
    }
    return s.join('\n');
  };

  /* ---------- Ekspor teks lengkap ---------- */
  G.allText = (p) => {
    const c = p.cerita;
    if (!c) return '';
    const v = p.brief.mode !== 'komik';
    const out = [];
    const H = (s) => out.push('\n' + '='.repeat(60) + '\n' + s + '\n' + '='.repeat(60));
    out.push(`${c.judul || 'Tanpa judul'}\n${c.logline || ''}\n\nSinopsis: ${(c.alur && c.alur.sinopsis) || ''}`);
    H('LANGKAH PRODUKSI'); out.push(G.checklist(p));
    H('TOKOH');
    (c.tokoh || []).forEach((t) => {
      out.push(`\n### ${t.id} ${t.nama} — ${t.peran}\nKunci visual: ${t.kunci_visual}\nSuara: ${G.voiceLine(t)}`);
      G.charPrompts(p, t).forEach((x) => out.push(`\n-- ${x.judul} --\n${x.teks}`));
    });
    H('LOKASI');
    (c.lokasi || []).forEach((l) => { out.push(`\n### ${l.id} ${l.nama}`); G.locPrompts(p, l).forEach((x) => out.push(x.teks)); });
    (c.episode || []).forEach((ep) => {
      H(`EPISODE ${ep.no}: ${ep.judul}`);
      out.push(`${ep.ringkasan}\nHook: ${ep.hook_akhir}`);
      if (v) {
        (ep.adegan || []).forEach((a) => {
          out.push(`\n--- Adegan ${a.no} (${a.durasi_detik}s) — Ingredients: ${[...(a.tokoh_ids || []), a.lokasi_id].filter(Boolean).join(', ')} ---\n${G.flowClip(p, ep, a)}`);
          const fa = G.framePrompt(p, a, 'awal'); if (fa) out.push(`\n[Frame awal]\n${fa}`);
          const fz = G.framePrompt(p, a, 'akhir'); if (fz) out.push(`\n[Frame akhir]\n${fz}`);
        });
        out.push('\n--- GOOGLE VIDS ---');
        G.vidsEpisode(p, ep).forEach((x) => out.push(`\n# ${x.judul}\n${x.teks}`));
      } else {
        (ep.halaman || []).forEach((h) => {
          out.push(`\n--- Halaman ${h.no} ---\n[Prompt 1 halaman penuh]\n${G.pagePrompt(p, ep, h)}`);
          (h.panel || []).forEach((q) => out.push(`\n[Panel ${q.no}]\n${G.panelPrompt(p, h, q)}`));
          out.push(`\n[Teks balon]\n${G.lettering(p, h)}`);
        });
      }
    });
    return out.join('\n');
  };
})();
