/* Studio Cerita — contoh proyek lengkap (untuk mencoba tanpa Gemini). */
'use strict';
window.SC.sampleProject = function () {
  const SC = window.SC;
  const p = SC.blankProject('video');
  Object.assign(p.brief, {
    ide: 'Penjual bakso keliling di Malang ternyata pewaris perusahaan besar. Ibunya yang hilang 20 tahun lalu kembali sebagai pelanggan misterius.',
    genre: 'Drama keluarga', gaya: 'cinematic', rasio: '9:16', bahasa: 'id', jumlahEpisode: 2, adeganPerEpisode: 3,
    nada: 'haru, penuh rahasia', lokasiAwal: 'kampung di Malang, malam hari',
  });
  const raw = {
    judul: 'Bakso Terakhir untuk Ibu',
    logline: 'Seorang penjual bakso keliling menemukan bahwa pelanggan tua yang selalu datang tiap malam adalah ibunya yang hilang — dan ia membawa rahasia warisan keluarga.',
    tema: 'Keluarga lebih berharga dari harta',
    gaya_visual: {
      gaya: 'Photorealistic cinematic live-action look, natural skin texture, shallow depth of field, filmic color grading, subtle 35mm film grain',
      palet: 'warm tungsten oranges, deep teal night shadows, steam-white highlights',
      pencahayaan: 'low-key night lighting from street lamps and the cart lantern, soft practical light',
      lensa: 'anamorphic 35mm and 50mm lenses, gentle bokeh',
      negatif: 'cartoon look, oversaturated colors, modern luxury cars in the village',
    },
    tokoh: [
      {
        id: 'C1', nama: 'Raka', peran: 'Protagonis', usia: '27', gender: 'laki-laki',
        kepribadian: 'Pekerja keras, ramah, menyimpan luka karena dibesarkan tanpa ibu.', tujuan: 'Ingin tahu kenapa ibunya pergi.',
        kunci_visual: 'Indonesian Javanese man, 27 years old, warm tan skin, oval face, short neat black hair with a slight side part, dark brown almond eyes, thin mustache stubble, slim athletic build, 170 cm; wears a faded mustard-yellow polo shirt, dark grey work pants, black rubber sandals, a white towel over his left shoulder, small scar above his right eyebrow.',
        wajah: 'warm tan skin, oval face, dark brown almond eyes, thin stubble', rambut: 'short neat black hair, slight side part', tubuh: 'slim athletic, 170 cm',
        pakaian: 'faded mustard-yellow polo shirt, dark grey work pants, black rubber sandals', aksesoris: 'white towel over left shoulder', ciri_khas: 'small scar above right eyebrow', ekspresi_khas: 'gentle half smile, tired eyes',
        suara: { tipe: 'warm young adult male', nada: 'medium-low', tempo: 'relaxed', aksen: 'East Javanese (Malang)', catatan: 'slightly husky' },
        cara_bicara: 'Sopan, suka bilang "monggo, Bu".',
      },
      {
        id: 'C2', nama: 'Bu Laras', peran: 'Ibu yang hilang', usia: '52', gender: 'perempuan',
        kepribadian: 'Tenang, penuh penyesalan, elegan.', tujuan: 'Ingin menebus kesalahan tanpa membuat Raka terluka.',
        kunci_visual: 'Indonesian woman, 52 years old, light olive skin, soft round face with fine smile lines, gentle dark eyes, shoulder-length wavy black hair with grey streaks tied in a low bun, petite build, 155 cm; wears an elegant cream silk headscarf loosely draped, a dark navy long cardigan over a cream blouse, a long brown batik skirt, a thin gold bracelet on her right wrist, a small mole under her left eye.',
        wajah: 'light olive skin, soft round face, smile lines', rambut: 'wavy black hair with grey streaks, low bun', tubuh: 'petite, 155 cm',
        pakaian: 'navy long cardigan, cream blouse, brown batik skirt, cream silk headscarf', aksesoris: 'thin gold bracelet', ciri_khas: 'small mole under left eye', ekspresi_khas: 'teary eyes hidden behind a calm smile',
        suara: { tipe: 'soft mature female', nada: 'medium', tempo: 'slow and careful', aksen: 'refined Javanese', catatan: 'slightly trembling when emotional' },
        cara_bicara: 'Lembut, banyak jeda.',
      },
    ],
    lokasi: [
      { id: 'L1', nama: 'Gang kampung Malang', deskripsi_visual: 'Narrow village alley in Malang at night, wet cracked asphalt reflecting light, low brick houses with green wooden doors and potted plants, tangled electric cables overhead, a single warm street lamp, a blue wooden bakso cart with a glass display and a steaming aluminium pot.', waktu: 'malam', cuaca: 'habis hujan', pencahayaan: 'warm street lamp and cart lantern, cool blue moonlight fill', suasana: 'sepi, hangat', properti: 'bakso cart, plastic stools, wet puddles, hanging lantern', ambience: 'distant motorbikes, dripping water, crickets, soft clinking of bowls' },
      { id: 'L2', nama: 'Rumah kontrakan Raka', deskripsi_visual: 'Small modest rented room, pale green peeling walls, a thin mattress on the floor, a wooden shelf with an old framed photo of a young mother holding a baby, a small window with a faded floral curtain, a single bare bulb.', waktu: 'malam', cuaca: '-', pencahayaan: 'single bare tungsten bulb, deep shadows', suasana: 'sunyi, sendu', properti: 'old framed photo, rice cooker, folded clothes', ambience: 'ticking wall clock, faint TV from neighbors' },
    ],
    alur: { sinopsis: 'Raka berjualan bakso tiap malam. Seorang ibu elegan selalu memesan bakso tanpa seledri — persis kebiasaan ibunya. Ketika Raka menemukan gelang emas yang sama dengan di foto lama, rahasia keluarga mulai terbuka.', babak: [{ nama: 'Pertemuan', ringkasan: 'Pelanggan misterius muncul.' }, { nama: 'Pengungkapan', ringkasan: 'Raka menemukan bukti.' }] },
    episode: [
      { no: 1, judul: 'Tanpa Seledri', ringkasan: 'Malam hujan, Bu Laras memesan bakso tanpa seledri. Raka teringat ibunya. Saat Bu Laras pergi, ia meninggalkan gelang emas.', hook_akhir: 'Raka mencocokkan gelang itu dengan foto ibunya — sama persis.' },
      { no: 2, judul: 'Gelang yang Tertinggal', ringkasan: 'Raka mencari Bu Laras ke seluruh kampung.', hook_akhir: 'Seorang pria berjas datang: "Kamu pewaris yang kami cari."' },
    ],
  };
  SC.mergeAnswer(p, raw);
  SC.mergeAnswer(p, {
    episode_no: 1,
    adegan: [
      { no: 1, lokasi_id: 'L1', tokoh_ids: ['C1'], durasi_detik: 8, tujuan: 'Hook: suasana malam & Raka',
        aksi: 'Raka ladles steaming bakso broth into a bowl at his cart, steam rising into the lamp light; he looks up as footsteps approach out of frame.',
        kamera: { shot: 'medium close-up', gerak: 'slow dolly in', sudut: 'eye level', lensa: '50mm, shallow depth of field' },
        ekspresi: 'tired but warm, curious glance', frame_awal: 'Raka at his blue bakso cart, ladle in hand, steam rising, wet alley behind him.', frame_akhir: 'Raka looking up toward camera left, steam between him and the lens.',
        dialog: [], narasi: 'Setiap malam, ada satu pelanggan yang selalu kutunggu.', sfx: 'ladle clinks on bowl, footsteps on wet asphalt', ambience: 'distant motorbikes, dripping water', musik: 'soft melancholic piano, sparse', transisi: 'cut' },
      { no: 2, lokasi_id: 'L1', tokoh_ids: ['C1', 'C2'], durasi_detik: 8, tujuan: 'Pesanan yang sama seperti ibunya',
        aksi: 'Bu Laras sits on a plastic stool and gently says her order; Raka pauses, his hand freezing above the jar of celery.',
        kamera: { shot: 'over-the-shoulder two-shot', gerak: 'static', sudut: 'eye level', lensa: '35mm' },
        ekspresi: 'Bu Laras calm with glistening eyes; Raka stunned, then forces a smile',
        frame_awal: 'Bu Laras seated at the cart, Raka behind it holding a bowl.', frame_akhir: 'Raka frozen, hand above the celery jar, looking at her.',
        dialog: [{ tokoh_id: 'C2', teks: 'Satu ya, Nak. Tanpa seledri.', emosi: 'gentle, hiding sadness', cara: 'soft, slow' }, { tokoh_id: 'C1', teks: 'Ibu saya dulu juga begitu, Bu.', emosi: 'surprised, nostalgic', cara: 'quiet' }],
        narasi: '', sfx: 'stool creak', ambience: 'crickets, dripping water', musik: 'piano continues, a low string note enters', transisi: 'cut' },
      { no: 3, lokasi_id: 'L2', tokoh_ids: ['C1'], durasi_detik: 8, tujuan: 'Hook akhir',
        aksi: 'Raka holds a thin gold bracelet next to the old framed photo; camera reveals the same bracelet on the young mother in the photo. He slowly lowers himself to sit.',
        kamera: { shot: 'close-up insert then medium', gerak: 'slow push-in on the photo', sudut: 'slightly high angle', lensa: '85mm macro feel' },
        ekspresi: 'shocked, eyes filling with tears', frame_awal: 'Close-up of a gold bracelet held next to an old framed photo.', frame_akhir: 'Raka sitting on the mattress, photo in hand, tear on his cheek.',
        dialog: [{ tokoh_id: 'C1', teks: 'Ini… gelang Ibu.', emosi: 'shocked, breaking', cara: 'whispering, trembling' }],
        narasi: '', sfx: 'bracelet chime', ambience: 'ticking clock', musik: 'strings swell then cut to silence', transisi: 'smash cut to black' },
    ],
    halaman: [
      { no: 1, layout: 'row 1: one wide panel; row 2: two equal panels; row 3: one large panel', panel: [
        { no: 1, ukuran: 'lebar', lokasi_id: 'L1', tokoh_ids: ['C1'], komposisi: 'Wide establishing view of the wet alley, Raka small at his glowing cart on the right', aksi: 'Raka stirs the steaming pot under the street lamp', ekspresi: 'tired, calm', kamera: 'high angle wide shot', ruang_balon: 'top-left', balon: [{ tokoh_id: '', jenis: 'narasi', teks: 'Malang, malam selepas hujan.' }] },
        { no: 2, ukuran: 'sedang', lokasi_id: 'L1', tokoh_ids: ['C2'], komposisi: 'Bu Laras sitting on a plastic stool, cart lantern lighting her face', aksi: 'She folds her hands on her lap and orders', ekspresi: 'gentle smile, sad eyes', kamera: 'medium shot, eye level', ruang_balon: 'top', balon: [{ tokoh_id: 'C2', jenis: 'bicara', teks: 'Satu ya, Nak. Tanpa seledri.' }] },
        { no: 3, ukuran: 'sedang', lokasi_id: 'L1', tokoh_ids: ['C1'], komposisi: 'Close on Raka, hand frozen above the celery jar', aksi: 'Raka stops moving', ekspresi: 'stunned', kamera: 'close-up', ruang_balon: 'top-right', balon: [{ tokoh_id: 'C1', jenis: 'pikir', teks: 'Persis seperti Ibu…' }] },
        { no: 4, ukuran: 'besar', lokasi_id: 'L2', tokoh_ids: ['C1'], komposisi: 'Raka in his room holding a gold bracelet next to an old photo of a young mother wearing the same bracelet', aksi: 'He compares the bracelet with the photo', ekspresi: 'shocked, tears forming', kamera: 'over-the-shoulder close-up', ruang_balon: 'top', balon: [{ tokoh_id: 'C1', jenis: 'bisik', teks: 'Ini… gelang Ibu.' }, { tokoh_id: '', jenis: 'sfx', teks: 'deg!' }] },
      ] },
    ],
  });
  return p;
};
