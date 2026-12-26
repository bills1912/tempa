/* Terapkan tema & mode tersimpan sebelum aplikasi dimuat (mencegah kedipan warna). Lihat src/lib/tema.ts. */
(function () {
  var tema = 'kobalt', mode = 'sistem';
  try {
    var v = JSON.parse(localStorage.getItem('tempa:tampilan') || 'null');
    if (v && /^(kobalt|bara|zamrud|anggrek|delima|grafit)$/.test(v.tema)) tema = v.tema;
    if (v && /^(terang|gelap|sistem)$/.test(v.mode)) mode = v.mode;
  } catch (e) { /* abaikan */ }
  var gelap = mode === 'gelap' || (mode === 'sistem' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  var el = document.documentElement;
  el.setAttribute('data-tema', tema);
  el.setAttribute('data-mode', gelap ? 'gelap' : 'terang');
  try {
    if (location.pathname === '/' && !/[?&](undangan|mulai)=/.test(location.search) && localStorage.getItem('tempa-sudah-masuk') !== '1') {
      el.setAttribute('data-sampul', localStorage.getItem('tempa-bahasa') === 'en' ? 'en' : 'id');
      var g = document.createElement('link');
      g.rel = 'preload'; g.as = 'image'; g.setAttribute('fetchpriority', 'high');
      g.href = '/img/mendarat/' + (window.matchMedia('(max-width: 767px)').matches ? 'hero-hp' : 'hero') + '.webp';
      document.head.appendChild(g);
      if (localStorage.getItem('tempa-gerak') === '0') el.setAttribute('data-sampul-diam', '');
    }
  } catch (e) { /* abaikan */ }
})();
