/* Dada Mentor · Yorumlar: sakıncalıyı yakala (onay adımı yok).
   Mecralarda yorum yazıldığı an yayındadır. Otomatik Gizleme açıkken yasaklı etikete takılan yorum, etiketin davranışına göre
   mecrada gizlenir ya da yalnız işaretlenir ve İncelenecek sekmesine düşer (durum anahtarı "bekleyen"). Gizleme mecranın izin verdiği
   ölçüde uygulanır; izin vermeyen mecrada yorum yalnız işaretlenir. Ekip: gizli bırak (gizli), geri aç (yayinda), yanıtla, mecradan sil (cop;
   geri alınamaz, onay penceresi). Okur engelleme her zaman insan kararıdır. Hassas niyetli yoruma otomatik yanıt yok (Otomatik Yanıt ayrı).
   Saklama (MT.V.yorum): durum[id] · acilan[id] = 1 (gizlenip geri açılan) · gizleme[modül] = { acik, etiket: [[ad, 'gizle'|'isaretle']] }.
   Her işlem denetim izine yazılır (MT.iz). Sayılar sayfadaki yorum kayıtlarından sayılır (satırın data-yg işareti + saklanan durum). */
(function(){
  var T = window.MT; if(!T) return;
  var V = T.V.yorum; V.durum = V.durum || {}; V.acilan = V.acilan || {}; V.gizleme = V.gizleme || {};
  var VARS = [['Küfür', 'gizle'], ['Hakaret', 'gizle'], ['Nefret söylemi', 'gizle'], ['Tehdit', 'gizle'], ['Spam bağlantı', 'gizle'], ['Kişisel veri', 'isaretle']];
  var DAV = { gizle: 'Gizle', isaretle: 'Sadece işaretle' };
  function ad(k){ return (T.YDUR[k] || [0, k])[1]; }
  function liste(){ return document.querySelector('[data-liste-ad="yorum"]'); }
  function satir(id){ return document.querySelector('tr[data-satir="' + id + '"]'); }
  function satirlar(){ return Array.prototype.slice.call(document.querySelectorAll('tr[data-yorum][data-satir]')); }
  function isaretli(tr){ return tr && tr.getAttribute('data-yg') === 'isaretlendi'; }
  function ayar(){ var a = V.gizleme[T.mod]; return a ? { acik: a.acik !== false, etiket: a.etiket.map(function(x){ return x.slice(); }) } : { acik: true, etiket: VARS.map(function(x){ return x.slice(); }) }; }
  function ayarYaz(a){ V.gizleme[T.mod] = a; T.sakla(); }

  /* ---------- sayılar: kayıtlardan ---------- */
  function say(){ var g = 0, a = 0; satirlar().forEach(function(tr){ if(tr.getAttribute('data-yg') !== 'gizlendi') return; g++; if(V.acilan[tr.getAttribute('data-satir')]) a++; }); return { g: g, a: a }; }
  function ozetCiz(){
    var a = ayar(), s = say(), metin = s.g + ' gizlendi · ' + s.a + ' geri açıldı';
    var k = document.querySelector('[data-yg-kart]');
    if(k){ var o = k.querySelector('[data-yg-ozet]'), d = k.querySelector('[data-yg-durum]');
      if(o) o.textContent = (a.acik ? 'Açık' : 'Kapalı') + ' · yasaklı ' + a.etiket.length + ' etiket · ' + metin;
      if(d){ d.className = 'pstat ' + (a.acik ? 'ok' : 'off'); d.textContent = a.acik ? 'Açık' : 'Kapalı'; } }
    document.querySelectorAll('[data-yg-say]').forEach(function(el){ el.textContent = metin; });
  }

  /* ---------- satır: durum rozeti, işaret ve eylem adları ---------- */
  function satirCiz(tr){
    var id = tr.getAttribute('data-satir'), d = tr.getAttribute('data-durum'), st = tr.querySelector('[data-yr-durum]');
    if(st && T.YDUR[d]){ st.className = 'pstat ' + T.YDUR[d][0]; st.textContent = T.YDUR[d][1]; }
    var et = tr.getAttribute('data-yg-etiket'), is = tr.querySelector('[data-yg-isaret]');
    if(is && tr.getAttribute('data-yg') === 'gizlendi'){ var acik = !!V.acilan[id];
      is.className = 'etk' + (acik ? '' : ' wait'); is.title = 'Yasaklı etiket: ' + et + (acik ? ' · gizlendi, ekip geri açtı' : ' · mecrada gizlendi');
      is.innerHTML = T.I(acik ? 'fa-solid fa-eye' : 'fa-solid fa-eye-slash') + (acik ? 'Geri açıldı: ' : 'Gizlendi: ') + T.esc(et); }
    var isr = isaretli(tr) && d === 'bekleyen';
    [['birak', isr ? 'Gizle' : 'Gizli bırak'], ['ac', isr ? 'Yayında bırak' : 'Geri aç']].forEach(function(x){
      var b = tr.querySelector('[data-yr="' + x[0] + '"]'); if(b && !b.classList.contains('mt-kilitli')){ b.title = x[1]; b.setAttribute('aria-label', x[1]); } });
  }
  function yenile(){ var L = liste(); if(L) L.dispatchEvent(new CustomEvent('kb-liste-yenile')); if(T.menuSay) T.menuSay(); ozetCiz(); }

  /* ---------- durum değişikliği: kalıcı, denetim izli, geri alınabilir (mecradan silme hariç) ---------- */
  function uygula(tr, yeni, acildi){
    var id = tr.getAttribute('data-satir'), once = { d: tr.getAttribute('data-durum'), a: V.acilan[id] || 0 };
    V.durum[id] = yeni; if(acildi) V.acilan[id] = 1; else if(yeni !== 'yayinda') delete V.acilan[id];
    tr.setAttribute('data-durum', yeni); satirCiz(tr); return once;
  }
  function geriYukle(tr, once){ var id = tr.getAttribute('data-satir'); V.durum[id] = once.d; if(once.a) V.acilan[id] = 1; else delete V.acilan[id]; tr.setAttribute('data-durum', once.d); satirCiz(tr); }
  function durum(id, yeni, islem, bildirim, sec){
    sec = sec || {}; var tr = satir(id); if(!tr) return; var eski = tr.getAttribute('data-durum');
    var once = uygula(tr, yeni, sec.acildi); T.sakla();
    T.iz(islem, (tr.getAttribute('data-baslik') || '').slice(0, 80), ad(eski), ad(yeni));
    yenile(); T.kapat();
    T.bildir(bildirim, null, sec.geriYok ? null : function(){ geriYukle(tr, once); T.sakla(); T.iz('Geri alındı: ' + islem, (tr.getAttribute('data-baslik') || '').slice(0, 80), ad(yeni), ad(once.d)); yenile(); });
  }
  function silOnay(trs, bitti){
    var tek = trs.length === 1, b = tek ? trs[0].getAttribute('data-baslik') : '';
    window.kbOnay({ tehlike: true, ikon: 'fa-trash', baslik: tek ? 'Yorum mecradan silinsin mi?' : trs.length + ' yorum mecradan silinsin mi?',
      metin: (tek ? '“' + b + '” ' : 'Seçilen yorumlar ') + 'mecradan kalıcı olarak silinir; geri alınamaz. Kaydı Çöp sekmesinde kalır ve denetim izine yazılır.',
      evet: 'Mecradan Sil', evetIs: bitti });
  }

  /* ---------- tek yorum eylemleri (satır ve çekmece) ---------- */
  document.addEventListener('click', function(e){
    var b = e.target.closest('[data-yr]'); if(!b || b.classList.contains('mt-kilitli')) return;
    var k = b.getAttribute('data-yr'), id = b.getAttribute('data-id'), tr = id ? satir(id) : null;
    if(k === 'ayar') return ayarAc();
    if(id && !tr) return;
    if(k === 'gonder'){ var t = document.getElementById('yt' + id), v = t ? t.value.trim() : '';
      if(!v) return T.hata('yt' + id, 'Yanıt metni boş olamaz'); if(v.length > 1000) return T.hata('yt' + id, 'Yanıt en fazla 1000 karakter');
      var d0 = tr.getAttribute('data-durum');
      if(d0 === 'yanit' || (d0 === 'bekleyen' && isaretli(tr))) return durum(id, 'yayinda', 'Yoruma yanıt verildi', 'Yanıt gönderildi; yorum yayında');
      T.iz('Yoruma yanıt verildi', (tr.getAttribute('data-baslik') || '').slice(0, 80), ad(d0), ad(d0)); T.kapat();
      return T.bildir(d0 === 'bekleyen' ? 'Yanıt gönderildi; yorum gizli kalır, İncelenecek\'te kararınızı bekliyor' : 'Yanıt gönderildi'); }
    if(k === 'birak') return isaretli(tr) && tr.getAttribute('data-durum') === 'bekleyen'
      ? durum(id, 'gizli', 'İşaretli yorum gizlendi', 'Yorum mecrada gizlendi; geri açılabilir')
      : durum(id, 'gizli', 'Gizlenen yorum gizli bırakıldı', 'Yorum gizli kaldı; geri açılabilir');
    if(k === 'ac'){ var d1 = tr.getAttribute('data-durum');
      if(d1 === 'bekleyen' && isaretli(tr)) return durum(id, 'yayinda', 'İşaretli yorum yayında bırakıldı', 'Yorum yayında kaldı; işaret kaldırıldı');
      return durum(id, 'yayinda', 'Yorum geri açıldı', 'Yorum mecrada yeniden görünür', { acildi: true }); }
    if(k === 'sil') return silOnay([tr], function(){ durum(id, 'cop', 'Yorum mecradan silindi', 'Yorum mecradan silindi; kaydı Çöp\'te', { geriYok: true }); });
    if(k === 'gizle') return durum(id, 'gizli', 'Yorum gizlendi', 'Yorum gizlendi; geri açılabilir');
    if(k === 'spam') return durum(id, 'spam', 'Yorum spam işaretlendi', 'Spam olarak işaretlendi; mecrada gizlendi, geri açılabilir');
    if(k === 'engelle'){ var adx = (tr.getAttribute('data-baslik') || 'Okur').split(':')[0];
      return T.ac('Okuru engelle', adx, '<div class="kb-bant uyari">' + T.I('fa-solid fa-user-slash') + '<span><b>' + T.esc(adx) + '</b> bu modülün hesaplarına yeni yorum yazamaz. Mevcut yorumları gizlenir. Karar sizindir; denetim izine yazılır ve Ayarlar\'dan kaldırılabilir.</span></div>'
        + T.alan('yrNeden', 'Neden', '', { zorunlu: 1, yer: 'Örn. tekrarlayan hakaret' }), '<button type="button" class="btn btn-ghost btn-sm danger" data-yr="engelleTamam" data-id="' + id + '">' + T.I('fa-solid fa-user-slash') + 'Engelle</button>'); }
    if(k === 'engelleTamam'){ var n = T.deger('yrNeden'); if(!n) return T.hata('yrNeden', 'Engelleme nedeni zorunlu'); durum(id, 'gizli', 'Okur engellendi · ' + n, 'Okur engellendi; yorumları gizlendi'); }
  });

  /* ---------- toplu eylemler (seçili satırlar) ---------- */
  var TOPLU = {
    gizle: { kim: ['yayinda', 'yanit', 'bekleyen', 'spam'], yeni: 'gizli', islem: 'Toplu: yorum gizlendi', bildir: ' yorum gizlendi; geri açılabilir' },
    ac: { kim: ['bekleyen', 'gizli', 'spam'], yeni: 'yayinda', islem: 'Toplu: yorum geri açıldı', bildir: ' yorum mecrada yeniden görünür', acildi: true },
    spam: { kim: ['yayinda', 'yanit', 'bekleyen', 'gizli'], yeni: 'spam', islem: 'Toplu: yorum spam işaretlendi', bildir: ' yorum spam işaretlendi; geri açılabilir' },
    sil: { kim: ['yayinda', 'yanit', 'bekleyen', 'gizli', 'spam'], yeni: 'cop', islem: 'Toplu: yorum mecradan silindi', bildir: ' yorum mecradan silindi; kaydı Çöp\'te', geriYok: true }
  };
  document.addEventListener('click', function(e){
    var b = e.target.closest('[data-yr-toplu]'); if(!b || b.classList.contains('mt-kilitli')) return;
    var is = TOPLU[b.getAttribute('data-yr-toplu')], L = liste(); if(!is || !L) return;
    var trs = satirlar().filter(function(r){ var k = r.querySelector('.kb-onay-kutu'); return k && k.checked && r._kbGecti !== false && is.kim.indexOf(r.getAttribute('data-durum')) > -1; });
    if(!trs.length) return T.bildir('Seçilen yorumlarda bu işlem uygulanamaz', 'bilgi');
    function yap(){
      var onceler = trs.map(function(r){ var eski = r.getAttribute('data-durum'), ac = is.acildi && !(eski === 'bekleyen' && isaretli(r));
        var o = uygula(r, is.yeni, ac); T.iz(is.islem, (r.getAttribute('data-baslik') || '').slice(0, 80), ad(eski), ad(is.yeni)); return o; });
      T.sakla(); var tm = L.querySelector('[data-secim-temizle]'); if(tm) tm.click(); yenile();
      T.bildir(trs.length + is.bildir, null, is.geriYok ? null : function(){ trs.forEach(function(r, i){ geriYukle(r, onceler[i]); }); T.sakla(); T.iz('Geri alındı: ' + is.islem, trs.length + ' yorum', ad(is.yeni), '—'); yenile(); });
    }
    if(is.geriYok) silOnay(trs, yap); else yap();
  });

  /* ---------- Otomatik Gizleme çekmecesi ---------- */
  function etiketHtml(a){
    if(!a.etiket.length) return '<p class="fhint">Yasaklı etiket yok; otomatik gizleme hiçbir yoruma uygulanmaz.</p>';
    return a.etiket.map(function(x, i){
      return '<div class="yg-satir"><span class="yg-ad" title="' + T.esc(x[0]) + '">' + T.esc(x[0]) + '</span>'
        + T.secimHtml('ygD' + i, 'Davranış', [['gizle', DAV.gizle], ['isaretle', DAV.isaretle]], x[1])
        + '<button type="button" class="ia-btn" data-yg-kaldir="' + i + '" aria-label="Kaldır: ' + T.esc(x[0]) + '" title="Listeden kaldır">' + T.I('fa-solid fa-xmark') + '</button></div>';
    }).join('');
  }
  function etiketCiz(){ var el = document.querySelector('.kb-cekmece.open [data-yg-liste]'); if(!el) return; el.innerHTML = etiketHtml(ayar()); if(window.kbSecimKur) window.kbSecimKur(el); }
  function ayarAc(){
    var a = ayar(), s = say();
    T.ac('Otomatik Gizleme', 'Sakıncalı yorumu yakalar · onay adımı yok',
      '<div class="kb-fs"><div class="kb-fs-tt">Otomatik Gizleme</div>'
      + T.anahtar('ygAcik', 'Otomatik gizle', 'Yasaklı etikete takılan yorum, etiketin davranışına göre mecrada gizlenir ya da yalnız işaretlenir ve İncelenecek sekmesine düşer. Takılmayan yorum yayında kalır.', a.acik)
      + '<div class="kb-bant bilgi">' + T.I('fa-solid fa-circle-info') + '<span>Gizleme mecranın izin verdiği ölçüde uygulanır; izin vermeyen mecrada yorum yalnız işaretlenir.</span></div></div>'
      + '<div class="kb-fs"><div class="kb-fs-tt">Yasaklı Etiketler</div><div class="yg-liste" data-yg-liste>' + etiketHtml(a) + '</div>'
      + '<div class="yg-ekle"><label class="sr-only" for="ygYeni">Yeni yasaklı etiket</label><input class="finput" id="ygYeni" maxlength="40" placeholder="Etiket ekle" autocomplete="off"><button type="button" class="btn btn-ghost btn-sm" data-yg-ekle>' + T.I('fa-solid fa-plus') + 'Ekle</button></div>'
      + '<dl class="kb-ozet-dl"><dt>Bu modülde</dt><dd data-yg-say>' + s.g + ' gizlendi · ' + s.a + ' geri açıldı</dd></dl></div>');
  }
  /* anahtar: önce/sonra onayı, kalıcı, denetim izi */
  document.addEventListener('click', function(e){
    var i = e.target.closest('#ygAcik'); if(!i) return;
    e.preventDefault(); var yeni = !ayar().acik;
    window.kbOnay({ tehlike: !yeni, ikon: yeni ? 'fa-toggle-on' : 'fa-toggle-off', baslik: 'Otomatik gizleme ' + (yeni ? 'açılsın mı?' : 'kapatılsın mı?'),
      metin: 'Önce: ' + (yeni ? 'kapalı' : 'açık') + ' → Sonra: ' + (yeni ? 'açık' : 'kapalı') + '. ' + (yeni ? 'Yasaklı etikete takılan yeni yorum, etiketin davranışına göre mecrada gizlenir ya da işaretlenir.' : 'Yeni yorum gizlenmez; yasaklı etikete takılan yorum yalnız işaretlenip İncelenecek\'e düşer.') + ' Değişiklik denetim izine yazılır.',
      evet: yeni ? 'Aç' : 'Kapat',
      evetIs: function(){ var a = ayar(); a.acik = yeni; ayarYaz(a); i.checked = yeni; T.iz('Otomatik gizleme ' + (yeni ? 'açıldı' : 'kapatıldı'), 'Yorumlar', yeni ? 'Kapalı' : 'Açık', yeni ? 'Açık' : 'Kapalı'); ozetCiz();
        T.bildir('Otomatik gizleme ' + (yeni ? 'açıldı' : 'kapatıldı'), null, function(){ var b2 = ayar(); b2.acik = !yeni; ayarYaz(b2); var x = document.getElementById('ygAcik'); if(x) x.checked = !yeni; T.iz('Geri alındı: otomatik gizleme', 'Yorumlar', yeni ? 'Açık' : 'Kapalı', yeni ? 'Kapalı' : 'Açık'); ozetCiz(); }); } });
  }, true);
  /* etiket davranışı */
  document.addEventListener('kb-secim', function(e){
    var sc = e.target.closest && e.target.closest('[data-yg-liste] .kb-secim'); if(!sc) return;
    var i = +sc.id.slice(3), a = ayar(), x = a.etiket[i], v = e.detail && e.detail.deger; if(!x || !DAV[v] || x[1] === v) return;
    var eski = x[1]; x[1] = v; ayarYaz(a); T.iz('Yasaklı etiket davranışı değişti', x[0], DAV[eski], DAV[v]);
    T.bildir('“' + x[0] + '”: ' + DAV[v].toLocaleLowerCase('tr'), null, function(){ var b2 = ayar(); if(b2.etiket[i] && b2.etiket[i][0] === x[0]){ b2.etiket[i][1] = eski; ayarYaz(b2); T.iz('Geri alındı: yasaklı etiket davranışı', x[0], DAV[v], DAV[eski]); etiketCiz(); } });
  });
  /* etiket kaldır / ekle */
  function ekle(){
    var inp = document.getElementById('ygYeni'); if(!inp) return; var v = inp.value.trim().replace(/\s+/g, ' ');
    if(!v) return T.hata('ygYeni', 'Etiket adı boş olamaz'); if(v.length > 40) return T.hata('ygYeni', 'Etiket en fazla 40 karakter');
    var a = ayar(); if(a.etiket.some(function(x){ return x[0].toLocaleLowerCase('tr') === v.toLocaleLowerCase('tr'); })) return T.hata('ygYeni', 'Bu etiket zaten listede');
    a.etiket.push([v, 'gizle']); ayarYaz(a); T.iz('Yasaklı etiket eklendi', v, '—', DAV.gizle); inp.value = ''; etiketCiz(); ozetCiz();
    T.bildir('“' + v + '” yasaklı etiketlere eklendi (davranış: gizle)', null, function(){ var b2 = ayar(); b2.etiket = b2.etiket.filter(function(x){ return x[0] !== v; }); ayarYaz(b2); T.iz('Geri alındı: yasaklı etiket eklendi', v, DAV.gizle, '—'); etiketCiz(); ozetCiz(); });
  }
  document.addEventListener('click', function(e){
    if(e.target.closest('[data-yg-ekle]')) return ekle();
    var k = e.target.closest('[data-yg-kaldir]'); if(!k) return;
    var i = +k.getAttribute('data-yg-kaldir'), a = ayar(), x = a.etiket[i]; if(!x) return;
    a.etiket.splice(i, 1); ayarYaz(a); T.iz('Yasaklı etiket kaldırıldı', x[0], DAV[x[1]], '—'); etiketCiz(); ozetCiz();
    T.bildir('“' + x[0] + '” yasaklı etiketlerden kaldırıldı', null, function(){ var b2 = ayar(); b2.etiket.splice(Math.min(i, b2.etiket.length), 0, x); ayarYaz(b2); T.iz('Geri alındı: yasaklı etiket kaldırıldı', x[0], '—', DAV[x[1]]); etiketCiz(); ozetCiz(); });
  });
  document.addEventListener('keydown', function(e){ if(e.key === 'Enter' && e.target && e.target.id === 'ygYeni'){ e.preventDefault(); ekle(); } });

  /* ---------- yorum çekmecesi açılınca: güncel durum ve yalnız uygun eylemler ---------- */
  function cekmeceSenkron(){
    var c = document.querySelector('.kb-cekmece.open'); if(!c) return; var b = c.querySelector('[data-yr][data-id]'); if(!b) return;
    var tr = satir(b.getAttribute('data-id')); if(!tr) return; var d = tr.getAttribute('data-durum'), isr = isaretli(tr) && d === 'bekleyen';
    var dd = c.querySelector('[data-yr-dd]'); if(dd) dd.textContent = ad(d);
    var yd = c.querySelector('[data-yg-dd]'); if(yd && tr.getAttribute('data-yg') === 'gizlendi' && V.acilan[tr.getAttribute('data-satir')]) yd.textContent = tr.getAttribute('data-yg-etiket') + ' · gizlendi, geri açıldı';
    function gor(k, g, etk, ikon){ c.querySelectorAll('[data-yr="' + k + '"]').forEach(function(x){ x.hidden = !g; if(etk && x.classList.contains('btn')) x.innerHTML = T.I(ikon) + etk; }); }
    gor('gizle', ['gizli', 'cop'].indexOf(d) === -1, d === 'bekleyen' ? (isr ? 'Gizle' : 'Gizli Bırak') : 'Gizle', 'fa-solid fa-eye-slash');
    gor('ac', ['bekleyen', 'gizli', 'spam'].indexOf(d) > -1, isr ? 'Yayında Bırak' : 'Geri Aç', 'fa-solid fa-eye');
    gor('spam', ['spam', 'cop'].indexOf(d) === -1); gor('engelle', d !== 'cop'); gor('gonder', d !== 'cop');
  }
  document.addEventListener('click', function(e){ if(e.target.closest && e.target.closest('[data-tanim^="yr-"], tr[data-yorum]')) setTimeout(cekmeceSenkron, 60); });

  satirlar().forEach(satirCiz); ozetCiz();
})();

/* v2 · Yanıt alanı: hazır yanıt kalıpları tek tıkla metne gelir, AI ile yeniden yazdırılabilir; gönderen yine insandır. */
(function(){
  var T = window.MT; if(!T) return;
  var HAZIR = [['Teşekkür', 'Teşekkürler! Afiyet olsun, yeni tarifler yolda.'], ['Tarif bağlantısı', 'Tarifin tamamı burada: {baglanti}'], ['Bilgi', 'Ayrıntılar tarifte: {sure}, {porsiyon}. Takıldığınız yer olursa yazın.'], ['Uzmana yönlendir', 'Sorunuz için teşekkürler. Kişisel sağlık ve beslenme konularında bir uzmana danışmanızı öneririz.']];
  function kur(){
    document.querySelectorAll('.kb-cekmece.open textarea[id^="yt"]').forEach(function(ta){
      if(ta.dataset.hz) return; ta.dataset.hz = '1'; ta.rows = 3;
      var d = document.createElement('div'); d.className = 'yr-hazir';
      d.innerHTML = HAZIR.map(function(h, i){ return '<button type="button" class="chip" data-yr-hazir="' + i + '">' + h[0] + '</button>'; }).join('') + '<button type="button" class="chip" data-yr-ai>' + T.I('fa-solid fa-wand-magic-sparkles') + 'AI ile yeniden yaz</button>';
      ta.parentNode.insertBefore(d, ta);
      d.addEventListener('click', function(e){
        var b = e.target.closest('[data-yr-hazir]'); if(b){ ta.value = HAZIR[+b.getAttribute('data-yr-hazir')][1]; ta.focus(); return; }
        if(e.target.closest('[data-yr-ai]')){ T.bildir('Prototip: gerçek sistemde AI, yorumu ve gönderiyi okuyup bu metni yeniden yazar', 'bilgi'); }
      });
    });
  }
  document.addEventListener('click', function(){ setTimeout(kur, 80); setTimeout(kur, 400); });
})();
