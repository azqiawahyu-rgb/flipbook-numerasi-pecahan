(function () {
  'use strict';
  var S = window.SOAL, N = S.length;
  var SEC = {
    pg: { L: 'A', name: 'Pilihan Ganda', c: '#1f8a8a', d: 'Pilih satu jawaban yang paling tepat.', from: 1, to: 7 },
    pgk: { L: 'B', name: 'Benar atau Salah', c: '#e0741c', d: 'Setiap soal punya 4 pernyataan. Tentukan benar atau salah untuk masing-masing.', from: 8, to: 15 },
    ur: { L: 'C', name: 'Uraian', c: '#7a4fb0', d: 'Jawab bagian a, b, dan c. Tuliskan langkah dan alasanmu.', from: 16, to: 18 }
  };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  /* ---------- state ---------- */
  var st = { nama: '', kelas: '', sekolah: '', ans: {}, ur: {}, done: false, auto: false, music: false, sfx: true, cur: 0 };
  try { var sv = JSON.parse(localStorage.getItem('fb-numerasi') || 'null'); if (sv) Object.assign(st, sv); } catch (e) {}
  function save() {
    try { localStorage.setItem('fb-numerasi', JSON.stringify(st)); } catch (e) {}
  }

  /* ---------- pages ---------- */
  var PAGES = [{ t: 'welcome' }, { t: 'cover' }, { t: 'petunjuk' }, { t: 'peta' }];
  var firstPage = {};
  ['pg', 'pgk', 'ur'].forEach(function (k) {
    PAGES.push({ t: 'divL', k: k }, { t: 'divR', k: k });
    S.filter(function (d) { return d.k === k; }).forEach(function (d) {
      firstPage[d.n] = PAGES.length;
      PAGES.push({ t: 'media', n: d.n }, { t: 'q', n: d.n });
    });
  });
  PAGES.push({ t: 'summary' }, { t: 'hasil' });

  var ICON = {
    spk: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/></svg>',
    mus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/></svg>',
    auto: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 5h14v10H9l-4 4V5z"/><path d="M9 9h6M9 12h4"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
    hand: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 13V5.5a1.5 1.5 0 013 0V11m0-1.5a1.5 1.5 0 013 0V11m0-.5a1.5 1.5 0 013 0V14a6 6 0 01-6 6h-1a6 6 0 01-5-3l-2.5-4a1.5 1.5 0 012.4-1.7L8 14"/></svg>',
    pen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l4-1 11-11-3-3L5 16l-1 4z"/></svg>'
  };
  function mascot() {
    return '<svg class="mascot" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="52" r="38" fill="#ffd166" stroke="#fff" stroke-width="4"/><path class="slice" d="M50 52L50 14A38 38 0 0 1 88 52Z" fill="#ff8f6b" stroke="#fff" stroke-width="4" stroke-linejoin="round"/><g class="eye"><circle cx="38" cy="58" r="4.6" fill="#17344f"/><circle cx="62" cy="58" r="4.6" fill="#17344f"/></g><path d="M40 70q10 9 20 0" fill="none" stroke="#17344f" stroke-width="3.5" stroke-linecap="round"/></svg>';
  }
  function logo() {
    return '<svg class="logo" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="none" stroke="#fff" stroke-width="4"/><path class="s" d="M50 50V6A44 44 0 0 1 94 50Z" fill="#ffd166"/><path class="s" d="M50 50H94A44 44 0 0 1 50 94Z" fill="#5fd0d0"/><path class="s" d="M50 50V94A44 44 0 0 1 6 50Z" fill="#ff8f6b"/><path class="s" d="M50 50H6A44 44 0 0 1 50 6Z" fill="#c4a0ee"/></svg>';
  }
  function speakBtn(label) {
    return '<button class="speak" data-act="speak" aria-label="' + label + '">' + ICON.spk + '<span>' + label + '</span><span class="w" aria-hidden="true"><i></i><i></i><i></i></span></button>';
  }
  function foot(i) { return '<div class="foot"><span>Numerasi dan Literasi Matematika</span><span>' + (i + 1) + '</span></div>'; }
  var ix = function (n) { return ' style="--i:' + n + '"'; };

  function build(i) {
    var p = PAGES[i], h = '', cls = '', style = '', n = '';
    switch (p.t) {
      case 'welcome':
        cls = 'welcome';
        h = '<div class="in"><div class="eyebrow" style="color:var(--sun)"' + ix(0) + '>Selamat datang</div><div class="h1 serif"' + ix(1) + '>Cara memakai buku soal ini</div>' +
          '<div class="how"' + ix(2) + '><div>' + ICON.hand + '<span>Balik halaman dengan tombol panah, tombol kiri dan kanan di keyboard, atau geser layar.</span></div>' +
          '<div>' + ICON.spk + '<span>Tekan <b>Dengarkan</b> pada halaman soal. Soal dibacakan, bagian yang dibaca menyala.</span></div>' +
          '<div>' + ICON.mus + '<span>Nyalakan musik di bagian atas jika ingin suasana lebih ceria.</span></div>' +
          '<div>' + ICON.play + '<span>Tombol <b>Buka media interaktif</b> membuka animasi atau peta di tab baru.</span></div>' +
          '<div>' + ICON.pen + '<span>Jawabanmu tersimpan otomatis. Lihat ringkasan di halaman terakhir.</span></div></div>' +
          '<div style="margin-top:auto;display:flex;justify-content:flex-end">' + mascot() + '</div></div>';
        break;
      case 'cover':
        cls = 'cover';
        h = '<div class="in"><div class="eyebrow" style="color:var(--sun)"' + ix(0) + '>Kuis kelas VI · ' + N + ' soal</div>' + '<div' + ix(1) + '>' + logo() + '</div>' +
          '<div class="h1 serif"' + ix(2) + '>Numerasi dan Literasi Matematika</div><div class="csub"' + ix(3) + '>Pecahan dan Operasinya. Amati gambar, dengarkan soal, lalu jawab.</div></div>' +
          '<div class="stack"><img src="' + S[1].img + '" alt=""><img src="' + S[3].img + '" alt=""><img src="' + S[10].img + '" alt=""></div>' +
          '<div class="tags"><span>7 Pilihan Ganda</span><span>8 Benar/Salah</span><span>3 Uraian</span></div>';
        break;
      case 'petunjuk':
        h = '<div class="in"><div class="eyebrow" style="color:var(--teal)"' + ix(0) + '>Petunjuk</div><div class="h1 serif"' + ix(1) + '>Siap mengerjakan?</div>' +
          '<div class="steps"' + ix(2) + '><div class="step"><div class="n">1</div><div><b>Amati</b><p>Lihat gambar atau putar animasi.</p></div></div>' +
          '<div class="step"><div class="n">2</div><div><b>Baca</b><p>Baca soal dengan teliti, atau tekan Dengarkan.</p></div></div>' +
          '<div class="step"><div class="n">3</div><div><b>Jawab</b><p>Pilih atau tuliskan jawabanmu. Pada uraian, tulis langkahmu.</p></div></div></div>' +
          '<div class="fields"' + ix(3) + '><label for="f-nama">Nama</label><input id="f-nama" data-f="nama" autocomplete="off" value="' + esc(st.nama) + '">' +
          '<label for="f-kelas">Kelas</label><input id="f-kelas" data-f="kelas" autocomplete="off" value="' + esc(st.kelas) + '">' +
          '<label for="f-sek">Nama Sekolah</label><input id="f-sek" data-f="sekolah" autocomplete="off" value="' + esc(st.sekolah) + '"></div>' +
          '<button class="go" data-act="start"' + ix(4) + '>Mulai mengerjakan</button></div>' + foot(i);
        break;
      case 'peta':
        h = '<div class="in"><div class="eyebrow" style="color:var(--teal)"' + ix(0) + '>Peta soal</div><div class="h1 serif"' + ix(1) + '>Tiga bagian, ' + N + ' soal</div><div class="secs"' + ix(2) + '>' +
          ['pg', 'pgk', 'ur'].map(function (k) { var s = SEC[k]; return '<button class="sc" data-go="' + s.from + '" style="background:' + s.c + '"><span class="big">' + s.from + '–' + s.to + '</span><span><b>Bagian ' + s.L + ' · ' + s.name + '</b><span>' + s.d + '</span></span></button>'; }).join('') +
          '</div><p class="p" style="margin-top:calc(var(--pu)*2)">Lihat angka pada gambar dengan teliti, lalu hubungkan dengan cerita pada soal.</p></div>' + foot(i);
        break;
      case 'divL': case 'divR': {
        var s = SEC[p.k]; cls = p.t; style = 'background:' + s.c + ' !important';
        if (p.t === 'divL') h = '<div class="in"><div class="eyebrow"' + ix(0) + '>Soal ' + s.from + '–' + s.to + '</div><div class="L">' + s.L + '</div></div>';
        else {
          var demo = p.k === 'pg' ? '<div class="demo"><div class="o">A</div><div class="o">B</div><div class="o">C</div><div class="o">D</div></div>' :
            p.k === 'pgk' ? '<div class="demo"><div class="tg"><b>Benar</b><b>Salah</b></div></div>' :
              '<div class="demo"><div class="pen"><i></i><i></i></div></div>';
          h = '<div class="in" style="justify-content:center"><div class="eyebrow"' + ix(0) + '>Bagian ' + s.L + '</div><div class="h1 serif"' + ix(1) + '>' + s.name + '</div><p class="p"' + ix(2) + '>' + s.d + '</p><div' + ix(3) + '>' + demo + '</div></div>';
        }
        break;
      }
      case 'media': {
        var d = S[p.n - 1], sc = SEC[d.k]; n = d.n; cls = 'media'; style = '--c:' + sc.c;
        var tl = d.stem.join(' ').length + (d.k === 'ur' ? 0 : 0);
        var fs = tl < 190 ? 'calc(var(--pu)*3.9)' : tl < 300 ? 'calc(var(--pu)*3.5)' : 'calc(var(--pu)*3.15)';
        var link = d.url ? '<a class="link" href="' + esc(d.url) + '" target="_blank" rel="noopener">' + ICON.play + '<span>Buka media interaktif</span><small>' + esc(d.url.replace(/^https?:\/\//, '').split('/')[0]) + '</small></a>' : '';
        h = '<div class="in" style="--fs:' + fs + '"><div class="qn"' + ix(0) + '><span class="no">' + d.n + '</span><span class="sec">Bagian ' + sc.L + ' · ' + sc.name + '</span></div>' +
          '<div class="instr" data-say="' + esc(d.instr) + '"' + ix(1) + '>' + esc(d.instr) + '</div>' +
          '<div class="frame"' + ix(2) + '><img src="' + d.img + '" alt="Gambar soal ' + d.n + '"></div>' + link +
          d.stem.map(function (t) { return '<div class="stem" data-say="' + esc(t) + '"' + ix(3) + '>' + esc(t) + '</div>'; }).join('') + '</div>' + foot(i);
        break;
      }
      case 'q': {
        var d = S[p.n - 1], sc = SEC[d.k]; n = d.n; cls = 'qp'; style = '--c:' + sc.c;
        if (st.done) { h = reviewHtml(d, sc, i); break; }
        var body = '';
        if (d.k === 'pg') body = '<div class="opts"' + ix(2) + '>' + d.opts.map(function (o) { return '<button class="opt" data-opt="' + o[0] + '" data-say="' + o[0] + '. ' + esc(o[1]) + '"><i>' + o[0] + '</i><span>' + esc(o[1]) + '</span></button>'; }).join('') + '</div>';
        else if (d.k === 'pgk') body = '<div class="sts"' + ix(2) + '>' + d.stmts.map(function (t, j) { return '<div class="st"><span class="no">' + (j + 1) + '</span><span class="tx" data-say="Pernyataan ' + (j + 1) + '. ' + esc(t) + '">' + esc(t) + '</span><div class="tf" data-j="' + j + '"><button data-tf="B">Benar</button><button data-tf="S">Salah</button></div></div>'; }).join('') + '</div>';
        else body = '<div class="sts ur"' + ix(2) + '>' + d.subs.map(function (t, j) { var L = 'abc'[j]; return '<div class="sub"><label for="u' + d.n + L + '"><b>' + L + '.</b><span data-say="Bagian ' + L + '. ' + esc(t) + '">' + esc(t) + '</span></label><textarea id="u' + d.n + L + '" data-u="' + L + '" rows="1" placeholder="Tulis jawabanmu di sini"></textarea></div>'; }).join('') + '</div>';
        var tips = ['Baca pelan-pelan, ya.', 'Cek lagi angka pada gambar.', 'Kamu pasti bisa!', 'Ubah pecahan jadi penyebut yang sama.'];
        h = '<div class="in"><div class="qn"' + ix(0) + '><span class="no" style="font-size:calc(var(--pu)*5)">Soal ' + d.n + '</span><span class="sec">dari ' + N + '</span>' + speakBtn('Dengarkan') + '</div>' +
          '<div class="ask' + (d.k === 'ur' ? ' ur' : '') + '" data-say="' + esc(d.ask) + '"' + ix(1) + '>' + esc(d.ask) + '</div>' + body +
          (d.k === 'ur' ? '' : '<div class="tip"' + ix(3) + '>' + mascot() + '<div class="bubble">' + tips[d.n % tips.length] + '</div></div>') + '</div>' + foot(i);
        break;
      }
      case 'summary':
        h = '<div class="in"><div class="eyebrow" style="color:var(--teal)"' + ix(0) + '>Ringkasan</div><div class="h1 serif"' + ix(1) + '>Hasil pengerjaanmu</div>' +
          '<div class="ring"' + ix(2) + '><svg viewBox="0 0 100 100"><circle class="t" cx="50" cy="50" r="42"/><circle class="v" cx="50" cy="50" r="42" stroke-dasharray="263.9" stroke-dashoffset="263.9"/></svg><b><span data-sum="cnt">0</span><small>dari ' + N + ' soal</small></b></div>' +
          '<div class="todo" data-sum="todo"' + ix(3) + '></div>' +
          '<div class="fin"' + ix(4) + '><button class="go" data-act="finish" data-sum="fin">' + (st.done ? 'Lihat nilai lagi' : 'Selesai, lihat nilai') + '</button><button class="btn2" data-act="copy">Salin hasil</button></div>' +
          '<textarea class="out" readonly data-sum="out" aria-label="Hasil dan jawabanmu"' + ix(5) + '></textarea></div>' + foot(i);
        break;
      case 'hasil':
        h = hasilHtml(i);
        break;
    }
    var el = document.createElement('div');
    el.className = 'pg ' + cls; el.dataset.p = i; if (n) el.dataset.n = n;
    if (style) el.style.cssText = style;
    el.innerHTML = h;
    syncPage(el);
    return el;
  }

  /* ---------- answers ---------- */
  function answered(d) {
    var a = st.ans[d.n]; if (!a) return false;
    if (d.k === 'pg') return !!a;
    if (d.k === 'pgk') return a.length === 4 && a.every(Boolean);
    return !!(a.a || a.b || a.c);
  }
  function syncPage(el) {
    var n = +el.dataset.n; if (!n) { syncSummary(el); return; }
    var d = S[n - 1], a = st.ans[n];
    $$('.opt', el).forEach(function (b) { b.classList.toggle('on', a === b.dataset.opt); });
    $$('.tf', el).forEach(function (t) { var v = a && a[+t.dataset.j]; if (v) t.dataset.v = v; else t.removeAttribute('data-v'); $$('button', t).forEach(function (b) { b.classList.toggle('act', b.dataset.tf === v); }); });
    $$('textarea[data-u]', el).forEach(function (t) { var v = (a && a[t.dataset.u]) || ''; if (t !== document.activeElement && t.value !== v) t.value = v; });
  }
  function summaryText() {
    var o = ['Nama: ' + (st.nama || '-'), 'Kelas: ' + (st.kelas || '-'), 'Sekolah: ' + (st.sekolah || '-')];
    if (st.done) { var g = grade(); o.push('NILAI: ' + g.nilai + ' (' + g.pred + ')', 'Skor: ' + g.total + '/' + g.max + ' | PG ' + g.pg + ' | Benar/Salah ' + g.pgk + ' | Uraian ' + g.ur + (g.pend ? ' | ' + g.pend + ' bagian uraian belum dinilai' : '')); }
    o.push('');
    S.forEach(function (d) {
      var a = st.ans[d.n], r = '-';
      if (d.k === 'pg') r = a || '-';
      else if (d.k === 'pgk') r = [0, 1, 2, 3].map(function (j) { return (j + 1) + (a && a[j] ? a[j] : '-'); }).join(' ');
      else r = ['a', 'b', 'c'].map(function (L) { return L + ') ' + ((a && a[L]) || '-') + (st.done ? ' [skor ' + (urScore(d, L) === null ? '?' : urScore(d, L)) + '/2]' : ''); }).join(' | ');
      o.push(d.n + '. ' + r + (st.done && d.k !== 'ur' ? '  => ' + (d.k === 'pg' ? pgScore(d) + '/1' : pgkScore(d) + '/4') : ''));
    });
    return o.join('\n');
  }
  function syncSummary(el) {
    var c = S.filter(answered).length;
    var cnt = $('[data-sum="cnt"]', el); if (!cnt) return;
    cnt.textContent = c;
    var v = $('.ring .v', el); if (v) setTimeout(function () { v.style.strokeDashoffset = 263.9 * (1 - c / N); }, 60);
    var todo = $('[data-sum="todo"]', el);
    var miss = S.filter(function (d) { return !answered(d); });
    todo.innerHTML = miss.length ? '<span>Belum dijawab:</span>' + miss.map(function (d) { return '<button data-go="' + d.n + '">' + d.n + '</button>'; }).join('') : '<b>Semua soal sudah dijawab.</b>';
    $('[data-sum="out"]', el).value = summaryText();
    var fb = $('[data-sum="fin"]', el); if (fb) fb.textContent = st.done ? 'Lihat nilai lagi' : (confirmFin && miss.length ? 'Masih ada ' + miss.length + ' soal kosong. Tekan lagi untuk menilai.' : 'Selesai, lihat nilai');
  }
  function refresh() {
    $$('.pg', book).forEach(function (e) { if (e.dataset.n || e.querySelector('[data-sum]')) syncPage(e); });
    var c = 0;
    $$('.chip', track).forEach(function (b) { var d = S[+b.dataset.n - 1]; var ok = answered(d); b.classList.toggle('done', ok && !st.done); if (ok) c++; var s = st.done ? itemState(d) : ''; b.classList.toggle('s-ok', s === 'ok'); b.classList.toggle('s-bad', s === 'bad'); b.classList.toggle('s-mid', s === 'mid'); });
    $('.prog .v').style.strokeDashoffset = 94.2 * (1 - c / N);
    $('.prog span').textContent = c + '/' + N + ' terjawab';
    save();
  }

  /* ---------- scoring ---------- */
  var MAXP = S.reduce(function (s, d) { return s + (d.k === 'pg' ? 1 : d.k === 'pgk' ? 4 : 6); }, 0);
  function norm(t) {
    return String(t || '').toLowerCase().replace(/(\d)([¼½¾⅛])/g, '$1 $2').replace(/¼/g, '1/4').replace(/½/g, '1/2').replace(/¾/g, '3/4').replace(/⅛/g, '1/8').replace(/(\d),(\d)/g, '$1.$2').replace(/m\s*[2²]\b/g, 'm').replace(/\s+/g, ' ').trim();
  }
  function lastNum(t) { var m = norm(t).match(/(\d+(?:\.\d+)?(?:\/\d+)?)(?![\s\S]*\d)/); return m ? m[1] : ''; }
  var CHK = {
    16: { a: function (t) { return lastNum(t) === '1' || /satu\s*km/.test(norm(t)); },
      b: function (t) { return lastNum(t) === '45' || /3\/4\s*jam/.test(norm(t)); },
      c: function (t) { var x = norm(t); return /tepat|\bya\b|sempat|awal|\b55\b/.test(x) && !/tidak (akan )?(tepat|tiba|sempat)|terlambat|telat/.test(x); } },
    17: { a: function (t) { return lastNum(t) === '10'; }, b: function (t) { return lastNum(t) === '10'; } },
    18: { b: function (t) { var x = norm(t); return ['5/4', '1.25'].indexOf(lastNum(t)) > -1 || /1\s*1\/4|satu seperempat|1\s*seperempat/.test(x); } }
  };
  function pgScore(d) { return st.ans[d.n] === d.key ? 1 : 0; }
  function pgkScore(d) { var a = st.ans[d.n] || []; return d.key.reduce(function (s, k, j) { return s + (a[j] === k ? 1 : 0); }, 0); }
  function suggest(d, L) {
    var t = ((st.ans[d.n] || {})[L] || '').trim();
    if (!t) return 0;
    var f = CHK[d.n] && CHK[d.n][L]; if (!f) return null;
    return f(t) ? (t.length > 10 ? 2 : 1) : 0;
  }
  function urScore(d, L) { var m = st.ur[d.n] && st.ur[d.n][L]; return (m === undefined || m === null) ? suggest(d, L) : m; }
  function grade() {
    var g = { pg: 0, pgk: 0, ur: 0, pend: 0 };
    S.forEach(function (d) {
      if (d.k === 'pg') g.pg += pgScore(d); else if (d.k === 'pgk') g.pgk += pgkScore(d);
      else ['a', 'b', 'c'].forEach(function (L) { var s = urScore(d, L); if (s === null) g.pend++; else g.ur += s; });
    });
    g.total = g.pg + g.pgk + g.ur; g.max = MAXP; g.nilai = Math.round(g.total / MAXP * 100);
    g.pred = g.nilai >= 81 ? 'Sangat baik' : g.nilai >= 61 ? 'Baik' : g.nilai >= 41 ? 'Cukup' : g.nilai >= 21 ? 'Kurang' : 'Sangat kurang';
    return g;
  }
  function itemState(d) {
    if (d.k === 'pg') return st.ans[d.n] ? (pgScore(d) ? 'ok' : 'bad') : 'bad';
    if (d.k === 'pgk') { var s = pgkScore(d); return s === 4 ? 'ok' : s === 0 ? 'bad' : 'mid'; }
    var t = 0, mx = 6, pend = false; ['a', 'b', 'c'].forEach(function (L) { var x = urScore(d, L); if (x === null) pend = true; else t += x; });
    return pend ? 'mid' : t >= 5 ? 'ok' : t === 0 ? 'bad' : 'mid';
  }
  var VAL = { B: 'Benar', S: 'Salah' };
  function reviewHtml(d, sc, i) {
    var a = st.ans[d.n], b = '', head = '<div class="qn"' + ix(0) + '><span class="no" style="font-size:calc(var(--pu)*5)">Soal ' + d.n + '</span><span class="sec">Pembahasan</span>' + speakBtn('Dengarkan') + '</div>';
    if (d.k === 'pg') {
      var okk = a === d.key;
      b = '<div class="ask" data-say="' + esc(d.ask) + '"' + ix(1) + '>' + esc(d.ask) + '</div><div class="opts"' + ix(2) + '>' +
        d.opts.map(function (o) { var c = o[0] === d.key ? ' ok' : (o[0] === a ? ' bad' : ''); return '<div class="opt' + c + '"><i>' + (c === ' ok' ? '✓' : c === ' bad' ? '✗' : o[0]) + '</i><span>' + esc(o[1]) + '</span></div>'; }).join('') + '</div>' +
        '<div class="rv ' + (okk ? 'ok' : 'bad') + '" data-say="' + (okk ? 'Jawabanmu benar. ' : (a ? 'Jawabanmu kurang tepat. ' : 'Kamu belum menjawab. ')) + 'Kunci jawaban ' + d.key + '. ' + esc(d.sol) + '"' + ix(3) + '><b>' + (okk ? 'Benar! +1 poin' : (a ? 'Belum tepat. Jawabanmu ' + a + ', kunci ' + d.key + '.' : 'Belum dijawab. Kunci ' + d.key + '.')) + '</b><span>' + esc(d.sol) + '</span></div>';
    } else if (d.k === 'pgk') {
      var arr = st.ans[d.n] || [];
      b = '<div class="ask" style="font-size:calc(var(--pu)*3.6)">Skor soal ini: ' + pgkScore(d) + ' dari 4</div><div class="sts rvs"' + ix(2) + '>' + d.stmts.map(function (t, j) {
        var ok = arr[j] === d.key[j];
        return '<div class="st ' + (ok ? 'ok' : 'bad') + '"><span class="no">' + (j + 1) + '</span><span class="tx"><span data-say="Pernyataan ' + (j + 1) + '. ' + esc(t) + '. Kunci ' + VAL[d.key[j]] + '. ' + esc(d.why[j]) + '">' + esc(t) + '</span><em class="why">' + esc(d.why[j]) + '</em></span>' +
          '<div class="kv"><b>' + (ok ? '✓' : '✗') + '</b><small>Kunci: ' + VAL[d.key[j]] + (arr[j] && !ok ? '<br>Kamu: ' + VAL[arr[j]] : (!arr[j] ? '<br>Kosong' : '')) + '</small></div></div>';
      }).join('') + '</div>';
    } else {
      b = '<div class="sts ur rvs"' + ix(2) + '>' + d.subs.map(function (t, j) {
        var L = 'abc'[j], ans = ((st.ans[d.n] || {})[L] || '').trim(), sg = suggest(d, L), ex = st.ur[d.n] && st.ur[d.n][L], cur = urScore(d, L);
        var btns = [0, 1, 2].map(function (v) { return '<button class="sc2' + (cur === v ? ' on' : '') + (ex === undefined || ex === null ? (sg === v ? ' sg' : '') : '') + '" data-sc="' + d.n + '|' + L + '|' + v + '">' + v + '</button>'; }).join('');
        var tag = ex !== undefined && ex !== null ? 'dinilai guru' : sg === null ? 'menunggu penilaian guru' : 'saran otomatis';
        return '<div class="sub"><div class="q"><b>' + L + '.</b><span data-say="Bagian ' + L + '. Kunci: ' + esc(d.keys[j]) + '. ' + esc(d.sols[j]) + '">' + esc(t) + '</span></div>' +
          '<div class="mine"><small>Jawabanmu</small>' + (ans ? esc(ans) : '<i>kosong</i>') + '</div>' +
          '<div class="key"><small>Kunci</small><b>' + esc(d.keys[j]) + '</b>. ' + esc(d.sols[j]) + '</div>' +
          '<div class="scrow"><small>Skor ' + tag + '</small>' + btns + '</div></div>';
      }).join('') + '</div>';
    }
    return '<div class="in">' + head + b + '</div>' + foot(i);
  }
  function hasilHtml(i) {
    if (!st.done) return '<div class="in" style="align-items:center;justify-content:center;text-align:center"><div class="lock">' + ICON.pen + '</div><div class="h1 serif" style="font-size:calc(var(--pu)*6.4)">Nilai belum dibuka</div><p class="p" style="max-width:calc(var(--pu)*62);color:var(--muted)">Selesaikan soal, lalu tekan <b>Selesai, lihat nilai</b> pada halaman sebelumnya.</p></div>' + foot(i);
    var g = grade(), col = g.nilai >= 81 ? '#2f9e5b' : g.nilai >= 61 ? '#1f8a8a' : g.nilai >= 41 ? '#e0a21c' : '#d0463c';
    function bar(lbl, v, m, c) { return '<div class="br"><span>' + lbl + '</span><div class="bt"><div class="bf" style="--w:' + (v / m * 100) + '%;background:' + c + '"></div></div><b>' + v + '/' + m + '</b></div>'; }
    var pgM = S.filter(function (d) { return d.k === 'pg'; }).length, pgkM = S.filter(function (d) { return d.k === 'pgk'; }).length * 4, urM = S.filter(function (d) { return d.k === 'ur'; }).length * 6;
    return '<div class="in"><div class="eyebrow" style="color:var(--teal)"' + ix(0) + '>Nilai</div>' +
      '<div class="nilai"' + ix(1) + ' style="--col:' + col + '"><div class="ring big"><svg viewBox="0 0 100 100"><circle class="t" cx="50" cy="50" r="42"/><circle class="v" cx="50" cy="50" r="42" stroke-dasharray="263.9" stroke-dashoffset="263.9" data-nv="' + g.nilai + '" style="stroke:' + col + '"/></svg><b><span data-count="' + g.nilai + '">0</span><small>dari 100</small></b></div>' +
      '<div class="pred"><b style="color:' + col + '">' + g.pred + '</b><span>' + (st.nama ? esc(st.nama) : 'Siswa') + '</span><span>Skor ' + g.total + ' dari ' + g.max + '</span></div></div>' +
      '<div class="bars"' + ix(2) + '>' + bar('A · Pilihan Ganda', g.pg, pgM, '#1f8a8a') + bar('B · Benar/Salah', g.pgk, pgkM, '#e0741c') + bar('C · Uraian', g.ur, urM, '#7a4fb0') + '</div>' +
      (g.pend ? '<p class="note"' + ix(3) + '>Nilai sementara. ' + g.pend + ' bagian uraian menunggu penilaian guru, dihitung 0 dulu. Skor uraian bisa diubah di halaman pembahasan.</p>' : '<p class="note"' + ix(3) + '>Skor uraian memakai saran otomatis dan penilaian guru. Guru dapat mengubahnya di halaman pembahasan.</p>') +
      '<div class="fin"' + ix(4) + '><button class="go" data-go="1">Lihat pembahasan</button><button class="btn2" data-act="copy">Salin hasil</button>' + (KIRIM ? '<button class="btn2" data-act="kirim">Kirim hasil ke guru</button>' : '') + '<button class="btn2 ghost" data-act="redo">Kerjakan ulang</button></div></div>' + foot(i);
  }
  function animateHasil(root) {
    $$('[data-count]', root).forEach(function (el) {
      var to = +el.dataset.count, t0 = null; el.textContent = 0;
      function f(t) { if (!t0) t0 = t; var p = Math.min(1, (t - t0) / 1100); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(f); }
      requestAnimationFrame(f);
    });
    $$('circle[data-nv]', root).forEach(function (c) { setTimeout(function () { c.style.strokeDashoffset = 263.9 * (1 - (+c.dataset.nv) / 100); }, 80); });
  }
  var KIRIM = (window.FB_CONFIG && window.FB_CONFIG.kirimUrl) || '';
  function payload() {
    var g = grade();
    return { waktu: new Date().toLocaleString('id-ID'), nama: st.nama || '', kelas: st.kelas || '', sekolah: st.sekolah || '', nilai: g.nilai, predikat: g.pred, skor: g.total, maks: g.max, pg: g.pg, pgk: g.pgk, uraian: g.ur, uraianBelum: g.pend,
      butir: S.map(function (d) { if (d.k === 'pg') return pgScore(d); if (d.k === 'pgk') return pgkScore(d); return ['a', 'b', 'c'].reduce(function (s, L) { var x = urScore(d, L); return s + (x === null ? 0 : x); }, 0); }),
      jawaban: summaryText() };
  }
  function kirim(manual) {
    if (!KIRIM) return;
    try {
      fetch(KIRIM, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload()) })
        .then(function () { toast('Hasil dikirim ke guru.'); }, function () { toast('Gagal mengirim. Periksa internet, lalu tekan Kirim hasil ke guru.'); });
    } catch (e) { toast('Gagal mengirim hasil.'); }
  }
  function finishNow() {
    st.done = true; save(); stopSpeech();
    var g = grade(); kirim();
    if (two) mount(); else { mount(); goto(st.cur + 1); }
    var hp = $$('.pg', book).filter(function (e) { return PAGES[+e.dataset.p].t === 'hasil'; })[0];
    if (hp) animateHasil(hp);
    if (g.nilai >= 61) { sfx('win'); burst(); } else sfx('ding');
  }
  var confirmFin = false, confirmRedo = false;
  function remountKeep() { var y = $$('.pg .in', book).map(function (e) { return e.scrollTop; }); mount(); refresh(); }

  /* ---------- layout and flipping ---------- */
  var book = $('#book'), stage = $('#stage'), track = $('#track'), two = true, pageW = 400, busy = false;
  function view() { return two ? [st.cur, st.cur + 1] : [null, st.cur]; }
  function layout() {
    var r = stage.getBoundingClientRect(), nt = r.width >= 820;
    var pw = nt ? Math.min((r.width - 70) / 2, (r.height - 10) / 1.25) : Math.min(r.width - 14, (r.height - 8) / 1.25);
    pageW = Math.max(160, pw);
    if (nt !== two) {
      two = nt;
      if (two) st.cur = st.cur - (st.cur % 2); else st.cur = Math.max(1, st.cur);
    }
    if (two && st.cur % 2) st.cur -= 1;
    book.className = 'book ' + (two ? 'two' : 'one');
    book.style.width = (two ? pageW * 2 : pageW) + 'px'; book.style.height = (pageW * 1.25) + 'px';
    book.style.setProperty('--pu', (pageW / 100) + 'px');
    mount();
  }
  function mount() {
    var keep = $$('.navbtn', book); book.innerHTML = '';
    var v = view();
    if (two) { var L = build(v[0]); L.classList.add('pgL', 'enter'); book.appendChild(L); }
    var R = build(v[1]); R.classList.add('pgR', 'enter'); book.appendChild(R);
    book.insertAdjacentHTML('beforeend', '<button class="navbtn prev" data-act="prev" aria-label="Halaman sebelumnya"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button><button class="navbtn next" data-act="next" aria-label="Halaman berikutnya"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></button>');
    nav(); refresh();
    var hp = $$('.pg', book).filter(function (e) { return PAGES[+e.dataset.p].t === 'hasil'; })[0]; if (hp && st.done) animateHasil(hp);
  }
  function nav() {
    var step = two ? 2 : 1, first = two ? 0 : 1;
    $('.prev', book).disabled = st.cur <= first;
    $('.next', book).disabled = st.cur + step >= PAGES.length;
    var cp = v2n();
    $$('.chip', track).forEach(function (b) { b.classList.toggle('now', +b.dataset.n === cp); });
    save();
  }
  function v2n() { var v = view(); for (var k = 0; k < 2; k++) { var p = PAGES[v[k]]; if (p && p.n) return p.n; } return 0; }
  function wrap(el, cls) { var f = document.createElement('div'); f.className = 'face ' + cls; f.appendChild(el); var sh = document.createElement('div'); sh.className = 'shade'; f.appendChild(sh); return f; }
  function blank() { var e = document.createElement('div'); e.className = 'pg blank'; return e; }

  function goto(target) {
    var step = two ? 2 : 1;
    if (busy || target === st.cur || target < (two ? 0 : 1) || target >= PAGES.length) return;
    if (two) target -= target % 2;
    var fwd = target > st.cur;
    if (Math.abs(target - st.cur) > step || matchMedia('(prefers-reduced-motion:reduce)').matches) { st.cur = target; stopSpeech(); mount(); afterFlip(); return; }
    busy = true; stopSpeech(); sfx('flip');
    var cur = st.cur, flap = document.createElement('div'); flap.className = 'flap';
    flap.style.width = pageW + 'px'; flap.style.height = '100%';
    var Lel = $('.pgL', book), Rel = $('.pgR', book), start, end;
    if (two && fwd) {
      flap.style.left = pageW + 'px'; flap.style.transformOrigin = 'left center';
      var f = build(cur + 1); f.classList.add('pgR'); var b = build(cur + 2); b.classList.add('pgL');
      flap.appendChild(wrap(f, 'front')); flap.appendChild(wrap(b, 'back'));
      var nr = build(cur + 3); nr.classList.add('pgR'); Rel.replaceWith(nr);
      start = 'rotateY(0deg)'; end = 'rotateY(-180deg)';
      st.cur = target;
      finish = function () { var nl = build(cur + 2); nl.classList.add('pgL'); Lel.replaceWith(nl); };
    } else if (two) {
      flap.style.left = '0px'; flap.style.transformOrigin = 'right center';
      var f2 = build(cur); f2.classList.add('pgL'); var b2 = build(cur - 1); b2.classList.add('pgR');
      flap.appendChild(wrap(f2, 'front')); flap.appendChild(wrap(b2, 'back'));
      var nl2 = build(cur - 2); nl2.classList.add('pgL'); Lel.replaceWith(nl2);
      start = 'rotateY(0deg)'; end = 'rotateY(180deg)';
      st.cur = target;
      finish = function () { var nr2 = build(cur - 1); nr2.classList.add('pgR'); Rel.replaceWith(nr2); };
    } else if (fwd) {
      flap.style.left = '0px'; flap.style.transformOrigin = 'left center';
      var f3 = build(cur); f3.classList.add('pgR'); flap.appendChild(wrap(f3, 'front')); flap.appendChild(wrap(blank(), 'back'));
      var nr3 = build(cur + 1); nr3.classList.add('pgR'); Rel.replaceWith(nr3);
      start = 'rotateY(0deg)'; end = 'rotateY(-180deg)'; st.cur = target; finish = function () {};
    } else {
      flap.style.left = '0px'; flap.style.transformOrigin = 'left center';
      var f4 = build(cur - 1); f4.classList.add('pgR'); flap.appendChild(wrap(f4, 'front')); flap.appendChild(wrap(blank(), 'back'));
      start = 'rotateY(-180deg)'; end = 'rotateY(0deg)'; st.cur = target;
      finish = function () { var nr4 = build(cur - 1); nr4.classList.add('pgR'); Rel.replaceWith(nr4); };
    }
    flap.style.transform = start; book.appendChild(flap);
    void flap.offsetWidth; flap.classList.add('go'); flap.style.transform = end;
    var done = false, fin = function () {
      if (done) return; done = true;
      finish(); flap.remove(); busy = false;
      $$('.pg', book).forEach(function (e) { e.classList.add('enter'); });
      afterFlip();
    };
    flap.addEventListener('transitionend', function (e) { if (e.target === flap) fin(); });
    setTimeout(fin, 1150);
    nav();
  }
  var finish = function () {};
  function afterFlip() {
    nav(); refresh();
    var v = view().map(function (i) { return PAGES[i]; });
    var hp = $$('.pg', book).filter(function (e) { return PAGES[+e.dataset.p].t === 'hasil'; })[0]; if (hp && st.done) animateHasil(hp);
    if (st.auto && v.some(function (p) { return p && p.t === 'q'; })) setTimeout(speakVisible, 350);
  }
  function next() { goto(st.cur + (two ? 2 : 1)); }
  function prev() { goto(st.cur - (two ? 2 : 1)); }
  function jump(n) { goto(firstPage[n]); }

  /* ---------- events ---------- */
  book.addEventListener('click', function (e) {
    var t = e.target.closest('[data-act],[data-opt],[data-tf],[data-go]'); if (!t) return;
    var pg = t.closest('.pg'), n = pg && +pg.dataset.n;
    if (t.dataset.sc) { var q = t.dataset.sc.split('|'); st.ur[+q[0]] = st.ur[+q[0]] || {}; st.ur[+q[0]][q[1]] = +q[2]; sfx('pop'); remountKeep(); return; }
    if (st.done && (t.dataset.opt || t.dataset.tf)) return;
    if (t.dataset.opt) { st.ans[n] = (st.ans[n] === t.dataset.opt) ? null : t.dataset.opt; sfx('pop'); refresh(); return; }
    if (t.dataset.tf) { var j = +t.closest('.tf').dataset.j; var a = st.ans[n] || [null, null, null, null]; a[j] = t.dataset.tf; st.ans[n] = a; sfx('pop'); refresh(); return; }
    if (t.dataset.go) { jump(+t.dataset.go); return; }
    var act = t.dataset.act;
    if (act === 'prev') prev(); else if (act === 'next') next();
    else if (act === 'start') next();
    else if (act === 'speak') { if (speaking) stopSpeech(); else speakVisible(); }
    else if (act === 'copy') copyOut();
    else if (act === 'kirim') kirim(true);
    else if (act === 'finish') {
      if (st.done) { goto(PAGES.length - (two ? 2 : 1)); return; }
      var miss = S.filter(function (d) { return !answered(d); }).length;
      if (miss && !confirmFin) { confirmFin = true; refresh(); return; }
      confirmFin = false; finishNow();
    } else if (act === 'redo') { if (!confirmRedo) { confirmRedo = true; t.textContent = 'Yakin? Tekan lagi untuk menghapus jawaban'; return; } confirmRedo = false; st.ans = {}; st.ur = {}; st.done = false; save(); goto(firstPage[1]); setTimeout(function () { mount(); }, 1200); }
  });
  book.addEventListener('input', function (e) {
    var t = e.target, pg = t.closest('.pg'); if (!pg) return;
    if (t.dataset.f) { st[t.dataset.f] = t.value; save(); return; }
    if (t.dataset.u) { var n = +pg.dataset.n, a = st.ans[n] || {}; a[t.dataset.u] = t.value; st.ans[n] = a; refresh(); }
  });
  function copyOut() {
    var txt = summaryText(), ta = $('[data-sum="out"]', book);
    var ok = function () { var b = $('[data-act="copy"]', book); if (b) { b.textContent = 'Tersalin'; setTimeout(function () { b.textContent = 'Salin jawabanku'; }, 1600); } sfx('ding'); };
    try { navigator.clipboard.writeText(txt).then(ok, function () { ta && ta.select(); }); } catch (e) { ta && ta.select(); }
  }
  document.addEventListener('keydown', function (e) {
    if (/INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
    if (e.key === 'ArrowRight') next(); else if (e.key === 'ArrowLeft') prev();
  });
  var sx = null;
  book.addEventListener('pointerdown', function (e) { if (!/INPUT|TEXTAREA|BUTTON|A/.test(e.target.tagName)) sx = e.clientX; });
  book.addEventListener('pointerup', function (e) { if (sx === null) return; var dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 60) (dx < 0 ? next : prev)(); });
  window.addEventListener('resize', function () { clearTimeout(window.__rz); window.__rz = setTimeout(function () { if (!busy) layout(); }, 120); });

  /* tracker */
  track.innerHTML = '<span class="legend">Loncat ke soal</span>' + S.map(function (d) { return '<button class="chip sec-' + d.k + '" data-n="' + d.n + '" aria-label="Soal ' + d.n + '">' + d.n + '</button>'; }).join('');
  track.addEventListener('click', function (e) { var b = e.target.closest('.chip'); if (b) jump(+b.dataset.n); });

  /* ---------- tools ---------- */
  function toggles() {
    $('#t-auto').setAttribute('aria-pressed', st.auto); $('#t-music').setAttribute('aria-pressed', st.music); $('#t-sfx').setAttribute('aria-pressed', st.sfx);
  }
  $('#t-auto').addEventListener('click', function () { st.auto = !st.auto; toggles(); save(); if (st.auto) speakVisible(); else stopSpeech(); });
  $('#t-music').addEventListener('click', function () { st.music = !st.music; toggles(); save(); st.music ? musicOn() : musicOff(); });
  $('#t-sfx').addEventListener('click', function () { st.sfx = !st.sfx; toggles(); save(); if (st.sfx) sfx('pop'); });

  /* ---------- sound (WebAudio) ---------- */
  var ac = null, master = null;
  function ctx() {
    if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = .7; master.connect(ac.destination); } catch (e) {} }
    if (ac && ac.state === 'suspended') ac.resume();
    return ac;
  }
  function tone(f, t0, dur, type, vol, f2) {
    var c = ac, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + .015); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + .05);
  }
  function sfx(k) {
    if (!st.sfx || !ctx()) return; var t = ac.currentTime;
    if (k === 'pop') { tone(520, t, .12, 'sine', .25, 900); }
    else if (k === 'ding') { tone(880, t, .35, 'triangle', .25); tone(1320, t + .09, .4, 'triangle', .2); }
    else if (k === 'flip') {
      var len = ac.sampleRate * .5, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
      var s = ac.createBufferSource(); s.buffer = buf; var bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = .8;
      bp.frequency.setValueAtTime(500, t); bp.frequency.exponentialRampToValueAtTime(3200, t + .45);
      var g = ac.createGain(); g.gain.value = .5; s.connect(bp); bp.connect(g); g.connect(master); s.start(t);
    } else if (k === 'win') { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, t + i * .12, .4, 'triangle', .22); }); }
  }
  var mTimer = null, mStep = 0, mNext = 0;
  var SC = [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33];
  var MEL = [0, 2, 4, 2, 5, 4, 2, 1, 0, 2, 4, 6, 5, 4, 2, 4, 3, 4, 5, 4, 2, 1, 0, 1, 2, 4, 2, 0, 1, 2, 1, -1];
  var BAS = [0, 0, 3, 3, 4, 4, 3, 0];
  function musicOn() {
    if (!ctx() || mTimer) return; mNext = ac.currentTime + .1;
    mTimer = setInterval(function () {
      while (mNext < ac.currentTime + .3) {
        var m = MEL[mStep % MEL.length];
        if (m >= 0) tone(SC[m], mNext, .3, 'triangle', .05);
        if (mStep % 4 === 0) tone(SC[BAS[(mStep / 4) % BAS.length | 0]] / 2, mNext, .5, 'sine', .07);
        mNext += .24; mStep++;
      }
    }, 90);
  }
  function musicOff() { clearInterval(mTimer); mTimer = null; }

  /* ---------- read aloud ---------- */
  var speaking = false, voice = null, segs = [], segI = 0;
  function pickVoice() {
    var vs = window.speechSynthesis ? speechSynthesis.getVoices() : [];
    voice = vs.filter(function (v) { return /^id/i.test(v.lang); })[0] || null;
  }
  if (window.speechSynthesis) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
  function sayText(s) {
    var fr = { '¼': 'satu per empat', '½': 'setengah', '¾': 'tiga per empat', '⅛': 'satu per delapan' };
    s = s.replace(/(\d)([¼½¾⅛])/g, function (m, a, b) { return a + ' dan ' + fr[b]; });
    s = s.replace(/[¼½¾⅛]/g, function (c) { return fr[c]; });
    s = s.replace(/(\d+)\/(\d+)/g, '$1 per $2').replace(/Rp\s?([\d.]+)/g, function (m, n) { return n.replace(/\./g, '') + ' rupiah'; });
    s = s.replace(/m²/g, 'meter persegi').replace(/\bkm\b/g, 'kilometer').replace(/\bkg\b/g, 'kilogram').replace(/×/g, ' kali ').replace(/=/g, ' sama dengan ').replace(/–/g, ' ke ');
    return s;
  }
  function stopSpeech() {
    speaking = false; segs = [];
    try { speechSynthesis.cancel(); } catch (e) {}
    $$('.say-on').forEach(function (e) { e.classList.remove('say-on'); });
    book.classList.remove('speaking');
  }
  function speakVisible() {
    if (!window.speechSynthesis) { toast('Perangkat ini belum mendukung suara bacaan.'); return; }
    stopSpeech(); ctx();
    segs = $$('.pg [data-say]', book).filter(function (e) { return !e.closest('.flap'); });
    if (!segs.length) return;
    if (!voice) pickVoice();
    speaking = true; book.classList.add('speaking'); segI = 0; nextSeg();
  }
  function nextSeg() {
    $$('.say-on').forEach(function (e) { e.classList.remove('say-on'); });
    if (!speaking || segI >= segs.length) { speaking = false; book.classList.remove('speaking'); return; }
    var el = segs[segI++]; el.classList.add('say-on');
    var u = new SpeechSynthesisUtterance(sayText(el.dataset.say)); u.lang = 'id-ID'; if (voice) u.voice = voice; u.rate = .9; u.pitch = 1.05;
    u.onend = function () { setTimeout(nextSeg, 120); }; u.onerror = function () { setTimeout(nextSeg, 50); };
    speechSynthesis.speak(u);
  }
  var tt = null;
  function toast(m) {
    var e = $('#toast'); e.textContent = m; e.hidden = false; clearTimeout(tt); tt = setTimeout(function () { e.hidden = true; }, 3200);
  }

  /* ---------- confetti ---------- */
  var cvs = $('#fx'), cx = cvs.getContext('2d'), parts = [], run = false;
  function confetti() { }
  function burst() {
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    var r = stage.getBoundingClientRect(); cvs.width = r.width; cvs.height = r.height;
    var cols = ['#ffd166', '#5fd0d0', '#ff8f6b', '#c4a0ee', '#ffffff'];
    parts = []; for (var i = 0; i < 150; i++) parts.push({ x: Math.random() * cvs.width, y: -20 - Math.random() * cvs.height * .5, vx: (Math.random() - .5) * 3, vy: 2 + Math.random() * 4, s: 5 + Math.random() * 7, c: cols[i % 5], a: Math.random() * 6, va: (Math.random() - .5) * .3 });
    if (!run) { run = true; requestAnimationFrame(tick); }
  }
  function tick() {
    cx.clearRect(0, 0, cvs.width, cvs.height); var alive = 0;
    parts.forEach(function (p) { p.x += p.vx; p.y += p.vy; p.a += p.va; if (p.y < cvs.height + 20) alive++; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.a); cx.fillStyle = p.c; cx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); cx.restore(); });
    if (alive) requestAnimationFrame(tick); else { run = false; cx.clearRect(0, 0, cvs.width, cvs.height); }
  }

  /* ---------- background ---------- */
  (function () {
    var bg = $('#bg'), cols = ['#ffd166', '#5fd0d0', '#ff8f6b', '#c4a0ee'], h = '';
    for (var i = 0; i < 16; i++) {
      var sz = 40 + Math.random() * 90, c = cols[i % 4];
      h += '<svg style="left:' + (Math.random() * 100) + '%;top:' + (Math.random() * 100) + '%;width:' + sz + 'px;height:' + sz + 'px;animation-duration:' + (14 + Math.random() * 16) + 's;animation-delay:-' + (Math.random() * 20) + 's" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="none" stroke="#fff" stroke-width="3"/><path d="M50 50V4A46 46 0 0 1 ' + (i % 2 ? '96 50' : '82 82') + 'Z" fill="' + c + '"/></svg>';
    }
    bg.innerHTML = h;
  })();

  /* ---------- boot ---------- */
  var booted = false;
  function start(d) {
    if (d && typeof d === 'object' && d.ans) Object.assign(st, d);
    toggles();
    if (st.music) st.music = false; /* browsers block autoplay; the viewer turns it on */
    toggles();
    two = stage.getBoundingClientRect().width >= 820;
    if (!two && st.cur < 1) st.cur = 1;
    layout();
    $('.prog .v').style.strokeDasharray = '94.2';
    booted = true;
  }
  start(null);
})();
