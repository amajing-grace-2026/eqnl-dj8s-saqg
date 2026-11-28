/* Studio Cerita — Master Prompt untuk Gemini web (gratis) + pembaca jawaban JSON. */
'use strict';
(function () {
  const SC = window.SC;

  const visualRules = (b) => `- Every VISUAL field (kunci_visual, wajah, rambut, tubuh, pakaian, aksesoris, ciri_khas, deskripsi_visual, pencahayaan, properti, aksi, kamera, frame_awal, frame_akhir, komposisi, sfx, ambience, musik, gaya_visual) MUST be written in ENGLISH, concrete and visual (colors, materials, shapes, sizes, textures). No vague words like "beautiful" or "nice" without specifics.
- Dialogue, narration and speech-balloon text MUST be written in ${SC.langOf(b).en}.
- Story-level text (judul, logline, tema, sinopsis, ringkasan, kepribadian, tujuan) may be written in Indonesian.`;

  const consistencyRules = `CHARACTER CONSISTENCY RULES (very important, the images/videos will be generated shot by shot):
- Give every character an id (C1, C2, ...) and every location an id (L1, L2, ...).
- "kunci_visual" is a 45-75 word ENGLISH description that will be pasted VERBATIM into every image/video prompt. It must include: apparent age, gender, ethnicity and skin tone, face shape, eye shape and color, eyebrows, nose/lips if distinctive, hair (length, style, color, parting), body build and height, the MAIN OUTFIT with exact colors/materials/patterns, footwear, accessories, and ONE unique identifying mark. Do not mention emotions or actions inside kunci_visual.
- Characters keep the same outfit in every scene unless the story explicitly changes it.
- Make every character instantly distinguishable from the others by silhouette, hair and dominant outfit color.`;

  function briefBlock(b) {
    const lines = [];
    lines.push(`- Format: ${b.mode === 'komik' ? (b.formatKomik === 'webtoon' ? 'vertical-scroll WEBTOON comic' : 'printed COMIC pages') : 'short-form serialized DRAMA VIDEO generated clip by clip with Google Flow (Veo), each clip max ' + b.durasiKlip + ' seconds'}`);
    lines.push(`- Story idea (from the author, in Indonesian): ${b.ide || '(none given — invent an original, emotionally gripping story)'}`);
    lines.push(`- Genre: ${b.genre}`);
    lines.push(`- Target audience: ${b.penonton}`);
    if (b.nada) lines.push(`- Tone / mood: ${b.nada}`);
    lines.push(`- Visual style: ${SC.styleOf(b) || '(choose the best fitting style)'}`);
    lines.push(`- Aspect ratio: ${SC.ratioOf(b).en}`);
    lines.push(`- Dialogue language: ${SC.langOf(b).en}`);
    if (b.mode === 'komik') {
      lines.push(`- Number of episodes/chapters: ${b.jumlahEpisode}, about ${b.halamanPerEpisode} ${b.formatKomik === 'webtoon' ? 'scroll sections' : 'pages'} per episode, about ${b.panelPerHalaman} panels per page`);
    } else {
      lines.push(`- Number of episodes: ${b.jumlahEpisode}, about ${b.adeganPerEpisode} scenes (clips) per episode`);
    }
    if (b.lokasiAwal) lines.push(`- Settings / locations wanted: ${b.lokasiAwal}`);
    if (b.catatan) lines.push(`- Extra notes from the author: ${b.catatan}`);
    const t = (b.tokohAwal || []).filter((x) => x.nama || x.deskripsi);
    if (t.length) {
      lines.push(`- Characters the author already has (keep their names and look):`);
      t.forEach((x) => {
        lines.push(`  * ${x.nama || '(no name)'}: ${x.deskripsi || ''}${x.punyaGambar ? ' — A REFERENCE IMAGE OF THIS CHARACTER IS ATTACHED: describe the kunci_visual by carefully copying what you see in that image (face, hair, outfit, colors).' : ''}`);
      });
    }
    return lines.join('\n');
  }

  const bibleSchema = (b) => `{
  "judul": "string",
  "logline": "string, 1 sentence",
  "tema": "string",
  "gaya_visual": {
    "gaya": "EN, 1-2 sentences describing the exact art/film style",
    "palet": "EN, dominant color palette",
    "pencahayaan": "EN, overall lighting approach",
    "lensa": "EN, camera / lens look",
    "negatif": "EN, things to avoid (e.g. extra fingers, text, watermark, style drift)"
  },
  "tokoh": [
    {
      "id": "C1", "nama": "string", "peran": "string", "usia": "string", "gender": "string",
      "kepribadian": "string", "tujuan": "string",
      "kunci_visual": "EN, 45-75 words, see rules",
      "wajah": "EN", "rambut": "EN", "tubuh": "EN", "pakaian": "EN", "aksesoris": "EN",
      "ciri_khas": "EN", "ekspresi_khas": "EN",
      "suara": { "tipe": "EN e.g. warm young adult female", "nada": "EN pitch", "tempo": "EN pace", "aksen": "EN accent", "catatan": "EN texture e.g. slightly husky" },
      "cara_bicara": "string, speech habits / catchphrase"
    }
  ],
  "lokasi": [
    {
      "id": "L1", "nama": "string",
      "deskripsi_visual": "EN, 40-70 words, architecture, materials, colors, layout, set dressing",
      "waktu": "string", "cuaca": "string", "pencahayaan": "EN", "suasana": "string",
      "properti": "EN, key props", "ambience": "EN, background sounds"
    }
  ],
  "alur": {
    "sinopsis": "string, 1 paragraph",
    "babak": [ { "nama": "string", "ringkasan": "string" } ]
  },
  "episode": [
    { "no": 1, "judul": "string", "ringkasan": "string, 3-5 sentences", "hook_akhir": "string, the cliffhanger" }
  ]
}`;

  /* PROMPT 1 — Story Bible */
  SC.promptBible = function (p) {
    const b = p.brief;
    return `You are a senior showrunner, screenwriter, character designer and AI ${b.mode === 'komik' ? 'comic' : 'video'} prompt director. You write for creators who generate ${b.mode === 'komik' ? 'images with Google Flow / Gemini (Nano Banana)' : 'videos with Google Flow (Veo) and Google Vids'}.

PROJECT BRIEF
${briefBlock(b)}

TASK
Create the STORY BIBLE for this project: title, logline, visual style, all characters, all locations, the overall plot, and a list of ${b.jumlahEpisode} episodes. Do NOT write the scene-by-scene details yet (that comes later, one episode at a time).

STORY RULES
- Strong hook in the first seconds of episode 1, rising conflict, and a cliffhanger at the end of every episode.
- Keep the cast small and memorable (main characters + only the supporting characters that are needed).
- Locations should be reusable across episodes (fewer, richer locations give more consistent results).

${consistencyRules}

LANGUAGE RULES
${visualRules(b)}

OUTPUT FORMAT
Reply with ONLY one JSON code block (\`\`\`json ... \`\`\`), no explanation before or after, valid JSON (double quotes, no comments, no trailing commas), following exactly this structure:
${bibleSchema(b)}`;
  };

  /* Ringkasan bible yang dikirim lagi ke Gemini saat meminta detail episode. */
  function compactBible(c) {
    return JSON.stringify({
      judul: c.judul,
      gaya_visual: c.gaya_visual,
      tokoh: (c.tokoh || []).map((t) => ({ id: t.id, nama: t.nama, peran: t.peran, kunci_visual: t.kunci_visual, suara: t.suara, cara_bicara: t.cara_bicara })),
      lokasi: (c.lokasi || []).map((l) => ({ id: l.id, nama: l.nama, deskripsi_visual: l.deskripsi_visual, pencahayaan: l.pencahayaan, ambience: l.ambience })),
      sinopsis: c.alur && c.alur.sinopsis,
      episode: (c.episode || []).map((e) => ({ no: e.no, judul: e.judul, ringkasan: e.ringkasan, hook_akhir: e.hook_akhir })),
    }, null, 1);
  }

  /* PROMPT 2 — detail satu episode */
  SC.promptEpisode = function (p, no) {
    const b = p.brief;
    const c = p.cerita;
    const ep = (c.episode || []).find((e) => +e.no === +no) || { no };
    const maxWords = Math.round(b.durasiKlip * SC.WORDS_PER_SEC);
    const head = `You are continuing the same project. Here is the approved STORY BIBLE (JSON):
${compactBible(c)}

TASK
Write the full detailed breakdown of EPISODE ${no}${ep.judul ? ' "' + ep.judul + '"' : ''}.
Episode summary: ${ep.ringkasan || '(follow the bible)'}
It must end with this hook: ${ep.hook_akhir || '(a strong cliffhanger)'}
Use ONLY character ids and location ids from the bible. Never re-describe a character differently from its kunci_visual.

LANGUAGE RULES
${visualRules(b)}
`;
    if (b.mode === 'komik') {
      const unit = b.formatKomik === 'webtoon' ? 'scroll section' : 'page';
      return head + `
COMIC RULES
- About ${b.halamanPerEpisode} ${unit}s, about ${b.panelPerHalaman} panels per ${unit} (vary it for rhythm: use a big or wide panel for key moments).
- Each panel = ONE frozen moment. Describe composition (foreground/background, who is where, framing), the action, facial expressions and camera angle in English.
- "ruang_balon" = where in the panel the artist must leave empty space for speech balloons: top, top-left, top-right, bottom, left or right.
- Speech balloons: max 2 balloons per panel, max 20 words per balloon. jenis is one of: bicara (speech), pikir (thought), teriak (shout), bisik (whisper), narasi (caption box), sfx (sound effect lettering). Empty tokoh_id = narrator.
- "layout" describes the panel arrangement of the ${unit} in English (e.g. "row 1: one wide panel; row 2: two equal panels; row 3: one tall panel").

OUTPUT FORMAT
Reply with ONLY one JSON code block, valid JSON, exactly this structure:
{
  "episode_no": ${no},
  "halaman": [
    {
      "no": 1,
      "layout": "EN",
      "panel": [
        {
          "no": 1, "ukuran": "kecil|sedang|besar|lebar|penuh",
          "lokasi_id": "L1", "tokoh_ids": ["C1"],
          "komposisi": "EN", "aksi": "EN", "ekspresi": "EN", "kamera": "EN",
          "ruang_balon": "top",
          "balon": [ { "tokoh_id": "C1", "jenis": "bicara", "teks": "dialogue in ${SC.langOf(b).label}" } ]
        }
      ]
    }
  ]
}`;
    }
    return head + `
VIDEO RULES (each scene becomes ONE generated clip in Google Flow / Veo)
- About ${b.adeganPerEpisode} scenes. Each scene lasts at most ${b.durasiKlip} seconds ("durasi_detik").
- Dialogue per scene: max ${maxWords} words in total (natural speech ≈ 2.5 words per second), max 2 speakers, short punchy lines.
- One clear action per scene, physically simple enough for an AI video model (avoid complex fights, crowds, small hand interactions, text on screen).
- "aksi" = what happens second by second, in English, in present tense.
- "kamera": shot size (extreme close-up / close-up / medium / wide / establishing), movement (static, slow dolly in, pan left, handheld, orbit...), angle (eye level, low angle, high angle, over-the-shoulder), lens/focus.
- "frame_awal" and "frame_akhir" = still-image descriptions (EN) of the very first and very last frame, for Flow "Frames to Video".
- "ekspresi" = facial expression and body acting in English.
- "sfx", "ambience", "musik" in English (Veo generates audio). Music: genre, instruments, mood, intensity.
- "dialog": each line has tokoh_id, teks (in ${SC.langOf(b).label}), emosi (EN), cara (EN, how it is said: whispering, shouting, trembling...).
- "narasi" = optional voice-over line (in ${SC.langOf(b).label}), only if really needed.
- The first scene must hook the viewer within 2 seconds; the last scene delivers the episode hook.

OUTPUT FORMAT
Reply with ONLY one JSON code block, valid JSON, exactly this structure:
{
  "episode_no": ${no},
  "adegan": [
    {
      "no": 1, "lokasi_id": "L1", "tokoh_ids": ["C1", "C2"], "durasi_detik": ${b.durasiKlip},
      "tujuan": "string, purpose of the scene",
      "aksi": "EN",
      "kamera": { "shot": "EN", "gerak": "EN", "sudut": "EN", "lensa": "EN" },
      "ekspresi": "EN",
      "frame_awal": "EN", "frame_akhir": "EN",
      "dialog": [ { "tokoh_id": "C1", "teks": "...", "emosi": "EN", "cara": "EN" } ],
      "narasi": "",
      "sfx": "EN", "ambience": "EN", "musik": "EN",
      "transisi": "EN, e.g. hard cut / match cut on the cup"
    }
  ]
}`;
  };

  /* Prompt bantu bila jawaban Gemini terpotong. */
  SC.promptContinue = `Your previous JSON answer was cut off. Continue EXACTLY from the last character you wrote, without repeating anything and without any explanation, inside a json code block. I will join both parts myself.`;

  /* ---------- Pembaca jawaban ---------- */

  function cleanJsonText(raw) {
    let t = String(raw || '');
    t = t.replace(/```(?:json|JSON)?/g, '');                     // pagar kode (bisa lebih dari satu bila dilanjutkan)
    t = t.replace(/[“”„‟]/g, '"').replace(/[‘’]/g, "'");
    t = t.replace(/ /g, ' ');
    const a = t.indexOf('{');
    const z = t.lastIndexOf('}');
    if (a < 0 || z < a) throw new Error('Tidak menemukan JSON. Pastikan Anda menyalin seluruh jawaban Gemini (termasuk tanda { dan }).');
    t = t.slice(a, z + 1);
    t = t.replace(/,\s*([}\]])/g, '$1');                         // koma terakhir
    return t;
  }

  SC.parseAnswer = function (raw) {
    const t = cleanJsonText(raw);
    try {
      return JSON.parse(t);
    } catch (e) {
      // Coba tutup kurung yang belum tertutup (jawaban terpotong)
      const fixed = closeBrackets(t);
      try { const o = JSON.parse(fixed); o.__terpotong = true; return o; } catch (_) { /* lanjut */ }
      throw new Error('JSON tidak valid: ' + e.message + '. Jika jawaban Gemini terpotong, minta Gemini melanjutkan, lalu tempel kedua bagian berurutan di kotak yang sama.');
    }
  };

  function closeBrackets(t) {
    const stack = [];
    let inStr = false, esc = false;
    for (const ch of t) {
      if (inStr) { if (esc) esc = false; else if (ch === '\\') esc = true; else if (ch === '"') inStr = false; continue; }
      if (ch === '"') inStr = true;
      else if (ch === '{' || ch === '[') stack.push(ch);
      else if (ch === '}' || ch === ']') stack.pop();
    }
    let out = t;
    if (inStr) out += '"';
    out = out.replace(/,\s*$/, '');
    while (stack.length) out += stack.pop() === '{' ? '}' : ']';
    return out.replace(/,\s*([}\]])/g, '$1');
  }

  const arr = (x) => (Array.isArray(x) ? x : x == null ? [] : [x]);

  function normAdegan(a, i) {
    const d = SC.blankAdegan(i + 1);
    const o = Object.assign(d, a);
    o.no = +a.no || i + 1;
    o.tokoh_ids = arr(a.tokoh_ids).map(String);
    o.kamera = Object.assign({ shot: '', gerak: '', sudut: '', lensa: '' }, typeof a.kamera === 'string' ? { shot: a.kamera } : a.kamera);
    o.dialog = arr(a.dialog).map((x) => Object.assign(SC.blankDialog(), x));
    ['sfx', 'ambience', 'musik'].forEach((k) => { if (Array.isArray(o[k])) o[k] = o[k].join(', '); });
    o.durasi_detik = +a.durasi_detik || d.durasi_detik;
    return o;
  }
  function normHalaman(h, i) {
    const o = Object.assign(SC.blankHalaman(i + 1), h);
    o.no = +h.no || i + 1;
    o.panel = arr(h.panel).map((p, j) => {
      const q = Object.assign(SC.blankPanel(j + 1), p);
      q.no = +p.no || j + 1;
      q.tokoh_ids = arr(p.tokoh_ids).map(String);
      q.balon = arr(p.balon).map((x) => Object.assign(SC.blankBalon(), x));
      return q;
    });
    return o;
  }

  /* Gabungkan hasil Gemini ke proyek. Mengembalikan pesan ringkas. */
  SC.mergeAnswer = function (p, obj) {
    if (obj.tokoh || obj.judul || obj.lokasi) {
      const old = p.cerita;
      const c = Object.assign(SC.blankStory(), obj);
      delete c.__terpotong;
      c.gaya_visual = Object.assign(SC.blankStory().gaya_visual, obj.gaya_visual || {});
      c.tokoh = arr(obj.tokoh).map((t, i) => {
        const x = Object.assign(SC.blankTokoh(i + 1), t);
        x.suara = Object.assign(SC.blankTokoh(1).suara, typeof t.suara === 'string' ? { tipe: t.suara } : t.suara);
        return x;
      });
      c.lokasi = arr(obj.lokasi).map((l, i) => Object.assign(SC.blankLokasi(i + 1), l));
      c.alur = Object.assign({ sinopsis: '', babak: [] }, obj.alur || {});
      c.alur.babak = arr(c.alur.babak);
      c.episode = arr(obj.episode).map((e, i) => {
        const x = Object.assign(SC.blankEpisode(i + 1), e);
        x.no = +e.no || i + 1;
        // pertahankan detail adegan/halaman lama bila episodenya sama
        const prev = old && (old.episode || []).find((q) => +q.no === x.no);
        x.adegan = arr(e.adegan).length ? arr(e.adegan).map(normAdegan) : (prev ? prev.adegan : []);
        x.halaman = arr(e.halaman).length ? arr(e.halaman).map(normHalaman) : (prev ? prev.halaman : []);
        return x;
      });
      // simpan gambar referensi milik penulis
      (p.brief.tokohAwal || []).forEach((ta) => {
        if (!ta.gambar) return;
        const m = c.tokoh.find((t) => t.nama && ta.nama && t.nama.toLowerCase().includes(ta.nama.toLowerCase()));
        if (m) m.gambar = ta.gambar;
      });
      p.cerita = c;
      return { jenis: 'bible', pesan: `Story bible masuk: ${c.tokoh.length} tokoh, ${c.lokasi.length} lokasi, ${c.episode.length} episode.`, terpotong: !!obj.__terpotong };
    }
    const no = +(obj.episode_no || obj.no || 0);
    if (obj.adegan || obj.halaman) {
      if (!p.cerita) p.cerita = SC.blankStory();
      if (!no) throw new Error('Jawaban tidak menyebut "episode_no".');
      let ep = p.cerita.episode.find((e) => +e.no === no);
      if (!ep) { ep = SC.blankEpisode(no); p.cerita.episode.push(ep); p.cerita.episode.sort((a, b) => a.no - b.no); }
      if (obj.adegan) ep.adegan = arr(obj.adegan).map(normAdegan);
      if (obj.halaman) ep.halaman = arr(obj.halaman).map(normHalaman);
      const n = obj.adegan ? ep.adegan.length + ' adegan' : ep.halaman.length + ' halaman / ' + ep.halaman.reduce((s, h) => s + h.panel.length, 0) + ' panel';
      return { jenis: 'episode', no, pesan: `Episode ${no} masuk: ${n}.`, terpotong: !!obj.__terpotong };
    }
    throw new Error('Format jawaban tidak dikenali. Gunakan prompt dari aplikasi ini agar Gemini menjawab dengan format yang benar.');
  };
})();
