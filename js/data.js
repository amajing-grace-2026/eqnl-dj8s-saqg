/* Studio Cerita — data model, preset, dan definisi field editor.
   Semua kunci data berbahasa Indonesia; isi deskripsi visual berbahasa Inggris
   (hasil Google Flow / Veo / Nano Banana lebih presisi dengan bahasa Inggris). */
'use strict';

const SC = window.SC = window.SC || {};

SC.STYLES = [
  { id: 'cinematic', label: 'Sinematik realistis', en: 'Photorealistic cinematic live-action look, natural skin texture, shallow depth of field, filmic color grading, 35mm film grain' },
  { id: 'anime', label: 'Anime', en: 'High-quality modern Japanese anime style, clean line art, cel shading, vibrant colors, expressive eyes, detailed painted backgrounds' },
  { id: 'donghua3d', label: '3D Donghua', en: 'Chinese 3D donghua animation style, semi-realistic stylized characters, flowing hair and cloth simulation, dramatic rim lighting, glossy rendering' },
  { id: '3dcartoon', label: '3D kartun stylized', en: 'Stylized 3D animated feature-film look, soft rounded shapes, subsurface skin shading, warm global illumination, appealing exaggerated proportions' },
  { id: 'webtoon', label: 'Webtoon / manhwa', en: 'Korean webtoon manhwa style, clean digital line art, soft cel shading, pastel-bright palette, glossy hair highlights' },
  { id: 'manga', label: 'Manga hitam-putih', en: 'Black and white Japanese manga style, crisp ink line art, screentone shading, dynamic speed lines, high contrast' },
  { id: 'comicus', label: 'Komik Barat', en: 'Western comic book style, bold ink outlines, flat colors with halftone dots, strong shadows, dynamic poses' },
  { id: 'watercolor', label: 'Cat air / buku cerita', en: "Children's storybook watercolor illustration, soft textured brush strokes, gentle pastel palette, paper texture" },
  { id: 'claymation', label: 'Clay / stop-motion', en: 'Claymation stop-motion look, handmade plasticine textures, visible fingerprints, miniature practical sets, soft studio lighting' },
  { id: 'custom', label: 'Tulis sendiri…', en: '' },
];

SC.GENRES = ['Drama keluarga', 'Romansa', 'Komedi', 'Aksi', 'Horor', 'Misteri / thriller', 'Fantasi', 'Kolosal / silat', 'Fiksi ilmiah', 'Religi / inspiratif', 'Anak-anak / edukasi', 'Slice of life', 'Balas dendam (dracin)', 'CEO / romansa kantor'];

SC.LANGS = [
  { id: 'id', label: 'Bahasa Indonesia', en: 'Indonesian (Bahasa Indonesia), natural everyday spoken style' },
  { id: 'en', label: 'English', en: 'English' },
  { id: 'jv', label: 'Bahasa Jawa', en: 'Javanese (ngoko, casual)' },
  { id: 'ms', label: 'Bahasa Melayu', en: 'Malay' },
];

SC.RATIOS = [
  { id: '9:16', label: '9:16 vertikal (TikTok/Reels/Shorts)', en: '9:16 vertical' },
  { id: '16:9', label: '16:9 horizontal (YouTube)', en: '16:9 widescreen' },
  { id: '1:1', label: '1:1 kotak', en: '1:1 square' },
  { id: '3:4', label: '3:4 potret (halaman komik)', en: '3:4 portrait' },
];

/* Rata-rata kecepatan bicara alami ≈ 2,5 kata/detik. Dipakai untuk peringatan dialog kepanjangan. */
SC.WORDS_PER_SEC = 2.5;

SC.uid = () => Math.random().toString(36).slice(2, 10);

SC.blankProject = (mode) => ({
  id: SC.uid(),
  dibuat: Date.now(),
  diubah: Date.now(),
  brief: {
    mode: mode || 'video',        // 'video' | 'komik'
    ide: '',
    genre: 'Drama keluarga',
    penonton: 'Dewasa muda 18-35 tahun, Indonesia',
    nada: '',
    gaya: 'cinematic',
    gayaCustom: '',
    rasio: '9:16',
    bahasa: 'id',
    durasiKlip: 8,
    jumlahEpisode: 3,
    adeganPerEpisode: 6,
    halamanPerEpisode: 4,
    panelPerHalaman: 4,
    formatKomik: 'halaman',       // 'halaman' | 'webtoon'
    teksDiGambar: false,
    tokohAwal: [],                // [{id, nama, deskripsi, punyaGambar, gambar(dataURL kecil)}]
    lokasiAwal: '',
    catatan: '',
  },
  cerita: null,                   // diisi dari hasil Gemini (story bible) atau mode manual
});

/* Kerangka cerita kosong untuk mode manual. */
SC.blankStory = () => ({
  judul: '', logline: '', tema: '',
  gaya_visual: { gaya: '', palet: '', pencahayaan: '', lensa: '', negatif: '' },
  tokoh: [SC.blankTokoh(1)],
  lokasi: [SC.blankLokasi(1)],
  alur: { sinopsis: '', babak: [{ nama: 'Awal', ringkasan: '' }] },
  episode: [SC.blankEpisode(1)],
});
SC.blankTokoh = (n) => ({ id: 'C' + n, nama: '', peran: '', usia: '', gender: '', kepribadian: '', tujuan: '', kunci_visual: '', wajah: '', rambut: '', tubuh: '', pakaian: '', aksesoris: '', ciri_khas: '', ekspresi_khas: '', suara: { tipe: '', nada: '', tempo: '', aksen: '', catatan: '' }, cara_bicara: '' });
SC.blankLokasi = (n) => ({ id: 'L' + n, nama: '', deskripsi_visual: '', waktu: '', cuaca: '', pencahayaan: '', suasana: '', properti: '', ambience: '' });
SC.blankEpisode = (n) => ({ no: n, judul: '', ringkasan: '', hook_akhir: '', adegan: [], halaman: [] });
SC.blankAdegan = (n) => ({ no: n, lokasi_id: '', tokoh_ids: [], durasi_detik: 8, tujuan: '', aksi: '', kamera: { shot: '', gerak: '', sudut: '', lensa: '' }, ekspresi: '', frame_awal: '', frame_akhir: '', dialog: [], narasi: '', sfx: '', musik: '', ambience: '', transisi: '' });
SC.blankDialog = () => ({ tokoh_id: '', teks: '', emosi: '', cara: '' });
SC.blankHalaman = (n) => ({ no: n, layout: '', panel: [SC.blankPanel(1)] });
SC.blankPanel = (n) => ({ no: n, ukuran: 'sedang', lokasi_id: '', tokoh_ids: [], komposisi: '', aksi: '', ekspresi: '', kamera: '', ruang_balon: 'top', balon: [] });
SC.blankBalon = () => ({ tokoh_id: '', jenis: 'bicara', teks: '' });

/* Definisi field untuk editor berbasis skema.
   tipe: text | area | num | select | ids (multi id tokoh) | id1 (satu id) */
SC.FIELDS = {
  cerita: [
    ['judul', 'Judul', 'text'],
    ['logline', 'Logline (1 kalimat inti cerita)', 'area'],
    ['tema', 'Tema / pesan', 'text'],
  ],
  gaya_visual: [
    ['gaya', 'Gaya visual (EN)', 'area'],
    ['palet', 'Palet warna (EN)', 'text'],
    ['pencahayaan', 'Pencahayaan umum (EN)', 'text'],
    ['lensa', 'Lensa / tampilan kamera (EN)', 'text'],
    ['negatif', 'Yang harus dihindari (EN)', 'text'],
  ],
  tokoh: [
    ['nama', 'Nama', 'text'],
    ['peran', 'Peran (protagonis, antagonis…)', 'text'],
    ['usia', 'Usia', 'text'],
    ['gender', 'Gender', 'text'],
    ['kepribadian', 'Kepribadian', 'area'],
    ['tujuan', 'Tujuan / konflik batin', 'area'],
    ['kunci_visual', 'KUNCI VISUAL (EN) — ditempel di setiap prompt', 'area', 'kunci'],
    ['wajah', 'Wajah & kulit (EN)', 'area'],
    ['rambut', 'Rambut (EN)', 'text'],
    ['tubuh', 'Tinggi & bentuk tubuh (EN)', 'text'],
    ['pakaian', 'Pakaian utama (EN)', 'area'],
    ['aksesoris', 'Aksesoris (EN)', 'text'],
    ['ciri_khas', 'Ciri khas (EN)', 'text'],
    ['ekspresi_khas', 'Ekspresi / gestur khas (EN)', 'text'],
    ['suara.tipe', 'Suara: tipe (EN, mis. warm young female)', 'text'],
    ['suara.nada', 'Suara: nada / pitch', 'text'],
    ['suara.tempo', 'Suara: tempo bicara', 'text'],
    ['suara.aksen', 'Suara: aksen / logat', 'text'],
    ['suara.catatan', 'Suara: catatan lain', 'text'],
    ['cara_bicara', 'Cara bicara / kata khas', 'text'],
  ],
  lokasi: [
    ['nama', 'Nama lokasi', 'text'],
    ['deskripsi_visual', 'Deskripsi visual (EN)', 'area', 'kunci'],
    ['waktu', 'Waktu', 'text'],
    ['cuaca', 'Cuaca', 'text'],
    ['pencahayaan', 'Pencahayaan (EN)', 'text'],
    ['suasana', 'Suasana / mood', 'text'],
    ['properti', 'Properti & detail (EN)', 'area'],
    ['ambience', 'Suara latar / ambience (EN)', 'text'],
  ],
  babak: [
    ['nama', 'Nama babak', 'text'],
    ['ringkasan', 'Ringkasan', 'area'],
  ],
  episode: [
    ['judul', 'Judul episode', 'text'],
    ['ringkasan', 'Ringkasan', 'area'],
    ['hook_akhir', 'Hook / cliffhanger di akhir', 'area'],
  ],
  adegan: [
    ['lokasi_id', 'Lokasi', 'lok'],
    ['tokoh_ids', 'Tokoh yang muncul', 'ids'],
    ['durasi_detik', 'Durasi (detik)', 'num'],
    ['tujuan', 'Tujuan adegan', 'text'],
    ['aksi', 'Aksi / apa yang terjadi (EN)', 'area', 'kunci'],
    ['kamera.shot', 'Kamera: ukuran shot (EN)', 'text'],
    ['kamera.gerak', 'Kamera: gerakan (EN)', 'text'],
    ['kamera.sudut', 'Kamera: sudut (EN)', 'text'],
    ['kamera.lensa', 'Kamera: lensa / fokus (EN)', 'text'],
    ['ekspresi', 'Ekspresi & akting (EN)', 'text'],
    ['frame_awal', 'Frame awal (EN)', 'area'],
    ['frame_akhir', 'Frame akhir (EN)', 'area'],
    ['narasi', 'Narasi / voice-over', 'area'],
    ['sfx', 'Efek suara / SFX (EN)', 'text'],
    ['ambience', 'Ambience (EN)', 'text'],
    ['musik', 'Musik (EN)', 'text'],
    ['transisi', 'Transisi ke adegan berikut', 'text'],
  ],
  dialog: [
    ['tokoh_id', 'Tokoh', 'id1'],
    ['teks', 'Kalimat', 'area'],
    ['emosi', 'Emosi (EN)', 'text'],
    ['cara', 'Cara mengucapkan (EN)', 'text'],
  ],
  halaman: [
    ['layout', 'Layout halaman', 'text'],
  ],
  panel: [
    ['ukuran', 'Ukuran panel', 'select', ['kecil', 'sedang', 'besar', 'lebar', 'penuh']],
    ['lokasi_id', 'Lokasi', 'lok'],
    ['tokoh_ids', 'Tokoh', 'ids'],
    ['komposisi', 'Komposisi (EN)', 'area'],
    ['aksi', 'Aksi (EN)', 'area', 'kunci'],
    ['ekspresi', 'Ekspresi (EN)', 'text'],
    ['kamera', 'Sudut kamera (EN)', 'text'],
    ['ruang_balon', 'Ruang kosong untuk balon', 'select', ['top', 'top-left', 'top-right', 'bottom', 'left', 'right']],
  ],
  balon: [
    ['tokoh_id', 'Tokoh (kosong = narator)', 'id1'],
    ['jenis', 'Jenis', 'select', ['bicara', 'pikir', 'teriak', 'bisik', 'narasi', 'sfx']],
    ['teks', 'Teks', 'area'],
  ],
};

/* Akses nilai bertingkat: get(obj, 'kamera.shot') */
SC.get = (o, path) => path.split('.').reduce((a, k) => (a == null ? undefined : a[k]), o);
SC.set = (o, path, v) => {
  const ks = path.split('.');
  let cur = o;
  for (let i = 0; i < ks.length - 1; i++) {
    if (cur[ks[i]] == null || typeof cur[ks[i]] !== 'object') cur[ks[i]] = {};
    cur = cur[ks[i]];
  }
  cur[ks[ks.length - 1]] = v;
};

SC.styleOf = (brief) => {
  if (brief.gaya === 'custom') return brief.gayaCustom || '';
  const s = SC.STYLES.find((x) => x.id === brief.gaya);
  return s ? s.en : '';
};
SC.langOf = (brief) => (SC.LANGS.find((x) => x.id === brief.bahasa) || SC.LANGS[0]);
SC.ratioOf = (brief) => (SC.RATIOS.find((x) => x.id === brief.rasio) || SC.RATIOS[0]);
