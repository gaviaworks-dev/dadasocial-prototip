/* Dada Mentor · Entegrasyonlar ve Ayarlar
   - Hesap ekleme sihirbazı: mecra → bağlantı (OAuth / bot token) → hesap ayarları → doğrulama → kaydet
   - Hesap işlemleri: test, yeniden bağla, ayarlar, etkin/pasif, varsayılan, kaldır (bekleyen gönderi varsa önce aktar ya da iptal)
   - Modül ayarları (kalıcı) · mecra kuralları (kayıttan, salt okunur)
   Kural: hesap yalnız bağlandığı modülde görünür; her değişiklik denetim izine yazılır. */
(function(){
  var M = window.MENTOR, T = window.MT; if(!M || !T) return;
  var V = T.V, m = T.MOD[T.mod], BAS = window.MENTOR_BASLANGIC || [];
  var esc, I, bildir, pik, pad, PL;
  var BAGLANTI = { x: 'OAuth 2.0', facebook: 'OAuth 2.0 · sayfa erişimi', instagram: 'OAuth (Meta) · işletme', telegram: 'Bot token · kanal', linkedin: 'OAuth 2.0 · şirket sayfası', threads: 'OAuth (Meta)', bluesky: 'OAuth · AT Protocol', 'youtube-shorts': 'OAuth (Google)', 'instagram-reels': 'Instagram hesabıyla', tiktok: 'OAuth · Content Posting API' };
  var IZIN = { x: ['Gönderi yayınlama', 'Medya yükleme', 'Hesap bilgisi'], facebook: ['Sayfada yayın', 'Sayfa yorumlarını okuma', 'Medya yükleme'], instagram: ['İçerik yayınlama', 'Yorum yönetimi', 'İşletme hesabı bilgisi'],
    linkedin: ['Şirket sayfasında yayın', 'Organizasyon bilgisi'], threads: ['İçerik yayınlama', 'Yanıt yönetimi'], bluesky: ['Gönderi oluşturma'], 'youtube-shorts': ['Video yükleme', 'Kanal bilgisi'], 'instagram-reels': ['Reels yayınlama'], tiktok: ['Video yayınlama'] };
  function bekleyen(h, pl){ return M.akis.filter(function(a){ return a.mod === m.id && a.pl === pl && a.hesap === h.ad && (a.durum === 'zamanlandi' || a.durum === 'bekletiliyor' || a.durum === 'taslak'); }); }
  function hesaplar(){ var l = []; Object.keys(m.hesaplar).forEach(function(pl){ m.hesaplar[pl].forEach(function(h){ l.push({ pl: pl, h: h }); }); });
    var sira = ((window.PANEL || {}).sosyal_platformlar || []).map(function(p){ return p.id; }); return l.sort(function(a, b){ return sira.indexOf(a.pl) - sira.indexOf(b.pl); }); }
  function hDegis(h, ek){ var d = (V.hesap.degis = V.hesap.degis || {}); d[h.id] = d[h.id] || {}; for(var k in ek){ d[h.id][k] = ek[k]; h[k] = ek[k]; } T.sakla(); }

  /* ---------- çizim ---------- */
  function kart(x){
    var h = x.h, pl = x.pl, hata = h.durum === 'hata', pasif = h.etkin === false, bk = bekleyen(h, pl).length;
    var st = pasif ? ['off', 'Pasif'] : hata ? ['warm', 'Sorunlu'] : ['ok', 'Sağlıklı'];
    return '<article class="kb-entegre" data-mt-saglik="' + (hata ? 'hata' : pasif ? 'pasif' : 'ok') + '"><div class="kb-entegre-bas"><span class="kb-entegre-ikon">' + I(pik(pl)) + '</span><div><b>' + esc(pad(pl)) + (h.varsayilan && m.hesaplar[pl].length > 1 ? ' <span class="etk">' + I('fa-solid fa-star') + 'varsayılan</span>' : '') + '</b><small>' + esc(h.ad) + ' · ' + esc(h.tutamac) + '</small></div>'
      + '<span class="pstat ' + st[0] + '">' + st[1] + '</span></div>'
      + '<dl><dt>Bağlantı</dt><dd>' + (BAGLANTI[pl] || 'OAuth') + '</dd><dt>Son başarılı</dt><dd>' + esc(h.son || '—') + '</dd><dt>Token</dt><dd' + (hata ? ' class="hata"' : '') + '>' + esc(h.token || 'geçerli') + '</dd><dt>Son hata</dt><dd' + (hata ? ' class="hata"' : '') + '>' + esc(h.hata || 'Hata yok') + '</dd><dt>Bekleyen</dt><dd>' + bk + ' gönderi' + (hata && bk ? ' · bağlanınca gider' : '') + '</dd></dl>'
      + '<div class="kb-entegre-alt"><button type="button" class="btn btn-ghost btn-sm" data-en="test" data-id="' + h.id + '">' + I('fa-solid fa-stethoscope') + 'Test Et</button>'
      + (hata ? '<button type="button" class="btn btn-acc btn-sm" data-en="bagla" data-id="' + h.id + '" data-mt-yetki="yonetir">' + I('fa-solid fa-link') + 'Yeniden Bağla</button>' : '')
      + '<button type="button" class="btn btn-ghost btn-sm" data-en="ayar" data-id="' + h.id + '" data-mt-yetki="yonetir">' + I('fa-solid fa-sliders') + 'Ayarlar</button>'
      + '<button type="button" class="ia-btn danger" data-en="kaldir" data-id="' + h.id + '" data-mt-yetki="yonetir" aria-label="Hesabı kaldır" title="Hesabı kaldır">' + I('fa-solid fa-trash') + '</button></div></article>';
  }
  function ciz(){
    var L = hesaplar(), kap = document.getElementById('enHesap');
    kap.innerHTML = L.length ? L.map(kart).join('') : '<div class="pnl-empty"><div class="pe-ico">' + I('fa-solid fa-plug') + '</div><h2>Bu modülde bağlı hesap yok</h2><p>İlk hesabı bağlayın; gönderiler yalnız bu modülün hesaplarına gider.</p><button type="button" class="pe-tag" data-en="ekle" data-mt-yetki="yonetir">' + I('fa-solid fa-plus') + 'Hesap Ekle</button></div>';
    var plList = (window.PANEL || {}).sosyal_platformlar || [];
    document.getElementById('enDiger').innerHTML = plList.map(function(p){ var n = (m.hesaplar[p.id] || []).length;
      return '<article class="kb-entegre' + (n ? '' : ' mt-bagli-degil') + '"><div class="kb-entegre-bas"><span class="kb-entegre-ikon">' + I(pik(p.id)) + '</span><div><b>' + esc(p.ad) + '</b><small>' + (BAGLANTI[p.id] || 'OAuth') + '</small></div><span class="pstat ' + (n ? 'ok' : 'off') + '">' + (n ? n + ' hesap' : 'Bağlı değil') + '</span></div>'
        + '<dl><dt>Tür</dt><dd>' + (p.tur === 'video' ? 'Video (9:16)' : 'Yazı + görsel') + '</dd><dt>Sınır</dt><dd>' + ((p.editor || {}).sinir || '—') + ' karakter</dd></dl>'
        + '<div class="kb-entegre-alt"><button type="button" class="btn btn-ghost btn-sm" data-en="ekle" data-pl="' + p.id + '" data-mt-yetki="yonetir">' + I('fa-solid fa-plus') + (n ? 'Hesap Ekle' : 'Bağla') + '</button></div></article>'; }).join('');
    var sorun = L.filter(function(x){ return x.h.durum === 'hata'; }), pasif = L.filter(function(x){ return x.h.etkin === false; });
    function c(cls, ic, n, l, d){ return '<div class="kpi-card ' + cls + '"><div class="kpi-ico">' + I(ic) + '</div><div><div class="kpi-num">' + n + '</div><div class="kpi-lbl">' + l + '</div><div class="kpi-delta flat">' + d + '</div></div></div>'; }
    document.getElementById('enKpi').innerHTML = c('ok', 'fa-solid fa-plug-circle-check', L.length - sorun.length - pasif.length, 'Sağlıklı Hesap', L.length + ' bağlı hesaptan') + c(sorun.length ? 'warm' : '', 'fa-solid fa-plug-circle-exclamation', sorun.length, 'Sorunlu Hesap', sorun.length ? 'gönderiler bekletiliyor' : 'sorun yok')
      + c('', 'fa-solid fa-toggle-off', pasif.length, 'Pasif Hesap', 'gönderi gitmez') + c('info', 'fa-solid fa-layer-group', plList.filter(function(p){ return !m.hesaplar[p.id]; }).length, 'Bağlanmamış Mecra', 'kayıtta hazır');
    var b = document.getElementById('enBant');
    b.hidden = !sorun.length; if(sorun.length) b.innerHTML = I('fa-solid fa-triangle-exclamation') + '<span><b>' + sorun.map(function(x){ return pad(x.pl) + ' (' + esc(x.h.ad) + ')'; }).join(', ') + ' bağlantısı sorunlu.</b> Gönderiler hazırlanıp zamanlanabilir; hesap yeniden bağlanınca sıradaki zamanda kendiliğinden gider.</span>';
    if(T.yetki) T.yetki(); if(T.menuSay) T.menuSay();
  }
  function bul(id){ var r = null; hesaplar().forEach(function(x){ if(x.h.id === id) r = x; }); return r; }

  /* ---------- hesap ekleme sihirbazı ---------- */
  var W = null;
  function adimlar(n){ return '<ol class="mt-sihirbaz">' + ['Mecra', 'Bağlantı', 'Ayarlar', 'Doğrulama'].map(function(a, i){ return '<li class="' + (i + 1 < n ? 'is-bitti' : i + 1 === n ? 'is-on' : '') + '"><span>' + (i + 1 < n ? I('fa-solid fa-check') : i + 1) + '</span>' + a + '</li>'; }).join('') + '</ol>'; }
  function sihirbaz(){
    var pl = W.pl, p = PL[pl] || {}, g = '', c = '';
    if(W.adim === 1){
      g = adimlar(1) + '<p class="fhint">Hesap <b>' + esc(m.ad) + '</b> modülüne bağlanır; başka modül bu hesabı görmez.</p><div class="mt-mecra-sec">' + ((window.PANEL || {}).sosyal_platformlar || []).map(function(x){ var n = (m.hesaplar[x.id] || []).length;
        return '<button type="button" class="mt-mecra-kart' + (W.pl === x.id ? ' is-on' : '') + '" data-sh-pl="' + x.id + '">' + I(pik(x.id)) + '<b>' + esc(x.ad) + '</b><small>' + (n ? n + ' hesap bağlı' : (x.tur === 'video' ? 'video' : 'yazı + görsel')) + '</small></button>'; }).join('') + '</div>';
      c = '<button type="button" class="btn btn-acc btn-sm" data-sh="ileri">' + I('fa-solid fa-arrow-right') + 'Devam</button>';
    } else if(W.adim === 2){
      g = adimlar(2) + '<div class="kb-hesap-kutu"><span class="kb-entegre-ikon">' + I(pik(pl)) + '</span><div><b>' + esc(p.ad) + '</b><span>' + (BAGLANTI[pl] || 'OAuth') + '</span></div></div>';
      if(pl === 'telegram'){
        g += '<div class="kb-fs"><div class="kb-fs-tt">Bot bilgileri</div>' + T.alan('shToken', 'Bot token', W.token, { zorunlu: 1, tip: 'password', yer: '123456789:AA…', ipucu: 'BotFather\'dan alınır; kaydedildikten sonra maskeli gösterilir.' })
          + T.alan('shKanal', 'Kanal kullanıcı adı', W.kanal, { zorunlu: 1, yer: '@kanaladi', ipucu: 'Bot bu kanala yönetici olarak eklenmiş olmalı.' }) + '</div>';
      } else {
        g += '<div class="kb-fs"><div class="kb-fs-tt">Mecrada oturum açın</div><p class="fhint">' + esc(p.ad) + ' kendi giriş penceresini açar; şifreniz panelde tutulmaz. Verilecek izinler:</p><ul class="mt-izinler">' + (IZIN[pl] || ['Yayın']).map(function(z){ return '<li>' + I(W.yetki ? 'fa-solid fa-circle-check' : 'fa-regular fa-circle') + z + '</li>'; }).join('') + '</ul>'
          + (pl === 'instagram' || pl === 'instagram-reels' ? '<div class="kb-bant bilgi">' + I('fa-solid fa-circle-info') + '<span>Instagram işletme hesabı ve ona bağlı bir Facebook sayfası gerekir.</span></div>' : '')
          + (W.yetki ? '<div class="kb-bant">' + I('fa-solid fa-circle-check') + '<span><b>İzin verildi.</b> Hesap: ' + esc(W.tut) + '</span></div>' : '<button type="button" class="btn btn-acc btn-sm" data-sh="oauth">' + I('fa-solid fa-right-to-bracket') + esc(p.ad) + ' ile Oturum Aç</button>') + '</div>';
      }
      c = '<button type="button" class="btn btn-ghost btn-sm" data-sh="geri">' + I('fa-solid fa-arrow-left') + 'Geri</button><button type="button" class="btn btn-acc btn-sm" data-sh="ileri">' + I('fa-solid fa-arrow-right') + 'Devam</button>';
    } else if(W.adim === 3){
      var var_ = (m.hesaplar[pl] || []).length;
      g = adimlar(3) + '<div class="kb-fs"><div class="kb-fs-tt">Hesap</div>' + T.alan('shAd', 'Görünen ad', W.ad || m.ad, { zorunlu: 1, ipucu: 'Gönderi ekranında ve önizlemede görünür.' }) + T.alan('shTut', 'Tutamaç / sayfa', W.tut, { yer: '@hesap' }) + '</div>'
        + '<div class="kb-fs"><div class="kb-fs-tt">Varsayılanlar</div>' + T.anahtar('shVars', 'Bu mecranın varsayılan hesabı', var_ ? 'Bu mecrada ' + var_ + ' hesap daha var; gönderilerde önce bu seçili gelir' : 'Bu mecradaki ilk hesap; otomatik varsayılan', !var_ || W.vars)
        + T.anahtar('shAcik', 'Yeni gönderilerde “Bu Platformda Paylaş” açık gelsin', '', W.acik !== false)
        + T.alan('shMin', 'Minimum aralık (dakika)', W.min || 10, { sayi: 1, ipucu: 'Aynı hesaba bundan sık gönderi yapılmaz.' }) + T.alan('shGun', 'Günlük üst sınır', W.gun || 8, { sayi: 1 }) + '</div>';
      c = '<button type="button" class="btn btn-ghost btn-sm" data-sh="geri">' + I('fa-solid fa-arrow-left') + 'Geri</button><button type="button" class="btn btn-acc btn-sm" data-sh="ileri">' + I('fa-solid fa-arrow-right') + 'Devam</button>';
    } else {
      g = adimlar(4) + '<div class="kb-fs"><div class="kb-fs-tt">Bağlantı doğrulaması</div><p class="fhint">Test gönderisi atılmadan kontrol edilir.</p><ul class="mt-izinler" id="shDog">' + ['Token geçerli', 'Yayın izni var', 'Medya yükleme izni var', 'Hız sınırı uygun'].map(function(z, i){ return '<li data-dog="' + i + '">' + I('fa-solid fa-spinner fa-spin') + z + '</li>'; }).join('') + '</ul></div>'
        + '<dl class="kb-ozet-dl"><dt>Modül</dt><dd>' + esc(m.ad) + '</dd><dt>Mecra</dt><dd>' + I(pik(pl)) + ' ' + esc(p.ad) + '</dd><dt>Hesap</dt><dd>' + esc(W.ad) + ' · ' + esc(W.tut) + '</dd><dt>Sıklık</dt><dd>en az ' + esc(W.min) + ' dk · günde en çok ' + esc(W.gun) + '</dd></dl>';
      c = '<button type="button" class="btn btn-ghost btn-sm" data-sh="geri">' + I('fa-solid fa-arrow-left') + 'Geri</button><button type="button" class="btn btn-acc btn-sm" data-sh="kaydet" id="shKaydet" disabled>' + I('fa-solid fa-floppy-disk') + 'Hesabı Kaydet</button>';
      setTimeout(function(){ var lis = document.querySelectorAll('#shDog li'); lis.forEach(function(li, i){ setTimeout(function(){ li.querySelector('i').className = 'fa-solid fa-circle-check'; li.classList.add('is-ok'); if(i === lis.length - 1){ var k = document.getElementById('shKaydet'); if(k) k.disabled = false; } }, 350 * (i + 1)); }); }, 60);
    }
    T.ac('Hesap Ekle' + (pl ? ' · ' + (PL[pl] || {}).ad : ''), esc(m.ad) + ' modülüne bağlanır', g, c);
    if(window.kbSecimKur) window.kbSecimKur(document.body);
  }
  function ileri(){
    if(W.adim === 1){ if(!W.pl){ bildir('Bir mecra seçin', 'hata'); return; } W.adim = 2; }
    else if(W.adim === 2){
      if(W.pl === 'telegram'){ W.token = T.deger('shToken'); W.kanal = T.deger('shKanal');
        if(!/^\d{6,}:[A-Za-z0-9_-]{20,}$/.test(W.token)) return T.hata('shToken', 'Bot token biçimi hatalı: sayı, iki nokta, en az 20 karakter');
        if(!/^@[A-Za-z0-9_]{4,}$/.test(W.kanal)) return T.hata('shKanal', 'Kanal kullanıcı adı @ ile başlamalı (en az 5 karakter)');
        W.tut = W.kanal + ' · kanal'; W.yetki = true; }
      if(!W.yetki){ bildir('Önce ' + (PL[W.pl] || {}).ad + ' ile oturum açın', 'hata'); return; }
      W.adim = 3; }
    else if(W.adim === 3){ W.ad = T.deger('shAd'); W.tut = T.deger('shTut') || W.tut; W.vars = T.deger('shVars'); W.acik = T.deger('shAcik'); W.min = T.deger('shMin'); W.gun = T.deger('shGun');
      if(!W.ad) return T.hata('shAd', 'Görünen ad zorunlu');
      if(!/^\d+$/.test(W.min) || +W.min < 1) return T.hata('shMin', 'Minimum aralık 1 ya da daha büyük bir sayı olmalı');
      if(!/^\d+$/.test(W.gun) || +W.gun < 1) return T.hata('shGun', 'Günlük üst sınır 1 ya da daha büyük bir sayı olmalı');
      W.adim = 4; }
    sihirbaz();
  }
  function kaydetHesap(){
    var h = { mod: m.id, pl: W.pl, id: T.yeniId('h'), ad: W.ad, tutamac: W.tut, dil: m.id === 'campus' ? 'en' : 'tr', durum: 'ok', varsayilan: 0, son: '—', token: W.pl === 'telegram' ? 'süresiz (bot) · ' + W.token.slice(0, 4) + '••••' : '60 gün kaldı', hata: 'Hata yok', min: +W.min, gunluk: +W.gun, varsayilanKapali: !W.acik, etkin: true };
    (V.hesap.ekle = V.hesap.ekle || []).push(h);
    var l = m.hesaplar[W.pl] = m.hesaplar[W.pl] || []; l.push(h);
    if(W.vars || l.length === 1){ (V.hesap.varsayilan = V.hesap.varsayilan || {})[m.id + ':' + W.pl] = h.id; l.forEach(function(x){ x.varsayilan = x === h ? 1 : 0; }); }
    T.iz('Hesap eklendi', pad(W.pl) + ' · ' + h.ad + ' (' + h.tutamac + ')', '—', 'Bağlı'); T.kapat(); ciz();
    bildir(pad(W.pl) + ' hesabı bağlandı: ' + h.ad + '. Gönderi ekranında bu modülde seçilebilir.');
  }

  /* ---------- hesap işlemleri ---------- */
  function ayar(x){
    var h = x.h;
    T.ac(pad(x.pl) + ' · ' + h.ad, 'Hesap ayarları · ' + esc(m.ad), '<div class="kb-fs"><div class="kb-fs-tt">Hesap</div>' + T.alan('haAd', 'Görünen ad', h.ad, { zorunlu: 1 }) + T.alan('haTut', 'Tutamaç / sayfa', h.tutamac) + '</div>'
      + '<div class="kb-fs"><div class="kb-fs-tt">Paylaşım</div>' + T.anahtar('haEtkin', 'Hesap etkin', 'Kapalıysa bu hesaba hiçbir gönderi gitmez; zamanlananlar bekletilir', h.etkin !== false)
      + T.anahtar('haVars', 'Bu mecranın varsayılan hesabı', 'Gönderilerde önce bu hesap seçili gelir', !!h.varsayilan) + T.anahtar('haAcik', 'Yeni gönderilerde “Bu Platformda Paylaş” açık gelsin', '', !h.varsayilanKapali) + '</div>'
      + '<div class="kb-fs"><div class="kb-fs-tt">Sıklık</div>' + T.alan('haMin', 'Minimum aralık (dakika)', h.min || 10, { sayi: 1 }) + T.alan('haGun', 'Günlük üst sınır', h.gunluk || 8, { sayi: 1 }) + '</div>',
      '<button type="button" class="btn btn-acc btn-sm" data-en="ayarKaydet" data-id="' + h.id + '">' + I('fa-solid fa-floppy-disk') + 'Kaydet</button>');
  }
  function ayarKaydet(x){
    var h = x.h, ad = T.deger('haAd'), min = T.deger('haMin'), gun = T.deger('haGun');
    if(!ad) return T.hata('haAd', 'Görünen ad zorunlu');
    if(!/^\d+$/.test(min) || +min < 1) return T.hata('haMin', 'Minimum aralık 1 ya da daha büyük bir sayı olmalı');
    if(!/^\d+$/.test(gun) || +gun < 1) return T.hata('haGun', 'Günlük üst sınır 1 ya da daha büyük bir sayı olmalı');
    var once = h.ad + (h.etkin === false ? ' · pasif' : ' · etkin'), etkin = T.deger('haEtkin');
    if(ad !== h.ad) M.akis.forEach(function(a){ if(a.mod === m.id && a.pl === x.pl && a.hesap === h.ad){ a.hesap = ad; ((V.akis.degis = V.akis.degis || {})[a.id] = V.akis.degis[a.id] || {}).hesap = ad; } });
    hDegis(h, { ad: ad, tutamac: T.deger('haTut'), etkin: etkin, varsayilanKapali: !T.deger('haAcik'), min: +min, gunluk: +gun });
    if(T.deger('haVars')){ (V.hesap.varsayilan = V.hesap.varsayilan || {})[m.id + ':' + x.pl] = h.id; m.hesaplar[x.pl].forEach(function(y){ y.varsayilan = y === h ? 1 : 0; }); T.sakla(); }
    T.iz('Hesap ayarları değişti', pad(x.pl) + ' · ' + ad, once, ad + (etkin ? ' · etkin' : ' · pasif')); T.kapat(); ciz(); bildir('Hesap ayarları kaydedildi; denetim izine yazıldı');
  }
  function bagla(x){
    T.ac('Yeniden Bağla · ' + pad(x.pl), esc(x.h.ad), '<div class="kb-fs"><p class="fhint">' + esc(pad(x.pl)) + ' giriş penceresi açılır; izinler yenilenir. Bekleyen gönderiler sıradaki zamanda kendiliğinden gider.</p><ul class="mt-izinler">' + (IZIN[x.pl] || ['Yayın']).map(function(z){ return '<li>' + I('fa-regular fa-circle') + z + '</li>'; }).join('') + '</ul></div>',
      '<button type="button" class="btn btn-acc btn-sm" data-en="baglaTamam" data-id="' + x.h.id + '">' + I('fa-solid fa-right-to-bracket') + esc(pad(x.pl)) + ' ile Oturum Aç</button>');
  }
  function baglaTamam(x){
    var b = bekleyen(x.h, x.pl);
    hDegis(x.h, { durum: 'ok', token: '60 gün kaldı', hata: 'Hata yok', son: T.simdiYaz() });
    b.forEach(function(a){ if(a.durum === 'bekletiliyor'){ a.durum = 'zamanlandi'; ((V.akis.degis = V.akis.degis || {})[a.id] = V.akis.degis[a.id] || {}).durum = 'zamanlandi'; } }); T.sakla();
    T.iz('Hesap yeniden bağlandı', pad(x.pl) + ' · ' + x.h.ad, 'Süresi doldu', 'Bağlı'); T.kapat(); ciz(); bildir(pad(x.pl) + ' yeniden bağlandı; bekleyen ' + b.length + ' gönderi sıradaki zamanda gidecek');
  }
  function kaldir(x){
    var b = bekleyen(x.h, x.pl), diger = (m.hesaplar[x.pl] || []).filter(function(y){ return y !== x.h; });
    var g = '<div class="kb-bant uyari">' + I('fa-solid fa-triangle-exclamation') + '<span><b>' + esc(x.h.ad) + '</b> bu modülden kaldırılacak. Bağlantı ve token silinir; geçmiş gönderiler Yayın Akışı\'nda kalır.</span></div>';
    if(b.length){ g += '<div class="kb-fs"><div class="kb-fs-tt">' + b.length + ' bekleyen gönderi</div><p class="fhint">Bekleyen gönderisi olan hesap doğrudan kaldırılamaz; önce ne olacağını seçin.</p>'
      + '<label class="kb-secenek"><input type="radio" name="kdSecim" value="aktar"' + (diger.length ? ' checked' : ' disabled') + '> Aynı mecradaki başka hesaba aktar' + (diger.length ? '' : ' <small class="muted">(başka hesap yok)</small>') + '</label>'
      + (diger.length ? T.secimHtml('kdHedef', 'Hedef hesap', diger.map(function(y){ return [y.id, y.ad + ' · ' + y.tutamac]; }), diger[0].id) : '')
      + '<label class="kb-secenek"><input type="radio" name="kdSecim" value="iptal"' + (diger.length ? '' : ' checked') + '> Bekleyen gönderileri iptal et</label></div>'; }
    T.ac('Hesabı Kaldır', pad(x.pl) + ' · ' + esc(x.h.ad), g, '<button type="button" class="btn btn-ghost btn-sm danger" data-en="kaldirTamam" data-id="' + x.h.id + '">' + I('fa-solid fa-trash') + 'Kaldır</button>');
  }
  function kaldirTamam(x){
    var b = bekleyen(x.h, x.pl), sec = (document.querySelector('input[name="kdSecim"]:checked') || {}).value, hedef = null;
    if(b.length && sec === 'aktar'){ var hid = T.deger('kdHedef'); hedef = (m.hesaplar[x.pl] || []).filter(function(y){ return y.id === hid; })[0]; }
    b.forEach(function(a){ var d = ((V.akis.degis = V.akis.degis || {})[a.id] = V.akis.degis[a.id] || {});
      if(hedef){ a.hesap = hedef.ad; d.hesap = hedef.ad; if(a.durum === 'bekletiliyor' && hedef.durum !== 'hata'){ a.durum = 'zamanlandi'; d.durum = 'zamanlandi'; } } else { a.durum = 'iptal'; d.durum = 'iptal'; a.not = 'Hesap kaldırıldığı için iptal'; d.not = a.not; } });
    (V.hesap.sil = V.hesap.sil || []).push(x.h.id);
    m.hesaplar[x.pl] = m.hesaplar[x.pl].filter(function(y){ return y !== x.h; }); if(!m.hesaplar[x.pl].length) delete m.hesaplar[x.pl]; else if(!m.hesaplar[x.pl].some(function(y){ return y.varsayilan; })) m.hesaplar[x.pl][0].varsayilan = 1;
    T.sakla(); T.iz('Hesap kaldırıldı', pad(x.pl) + ' · ' + x.h.ad, 'Bağlı', b.length ? (hedef ? b.length + ' gönderi ' + hedef.ad + ' hesabına aktarıldı' : b.length + ' gönderi iptal') : 'Kaldırıldı');
    T.kapat(); ciz(); bildir(pad(x.pl) + ' hesabı kaldırıldı' + (b.length ? (hedef ? '; bekleyenler ' + hedef.ad + ' hesabına aktarıldı' : '; bekleyenler iptal edildi') : ''));
  }

  /* ---------- modül ayarları ---------- */
  var AYAR = ['maAcik', 'maPencere', 'maGun', 'maAra', 'maAiMetin', 'maAiGorsel', 'maAiUret', 'maEtiket', 'maImza', 'maYasak'];
  function ayarYukle(){ var a = ((V.modul.ayar || {})[m.id]) || {}; AYAR.forEach(function(id){ var el = document.getElementById(id); if(!el || a[id] == null) return; if(el.type === 'checkbox') el.checked = a[id]; else el.value = a[id]; });
    var e2 = document.getElementById('maEtiket'); if(e2 && !e2.value) e2.value = '#' + m.ad.replace(/\s/g, ''); }
  function ayarKaydetModul(){
    var pen = T.deger('maPencere'), gun = T.deger('maGun'), ara = T.deger('maAra');
    if(!/^\d{2}[.:]\d{2}\s*[–-]\s*\d{2}[.:]\d{2}$/.test(pen)) return T.hata('maPencere', 'Yayın saat penceresi “08.00–22.00” biçiminde olmalı');
    if(!/^\d+$/.test(gun)) return T.hata('maGun', 'Günlük üst sınır sayı olmalı');
    if(ara && !/^\d+$/.test(ara)) return T.hata('maAra', 'Minimum aralık sayı olmalı ya da boş bırakılmalı');
    var a = {}; AYAR.forEach(function(id){ a[id] = T.deger(id); }); var once = JSON.stringify(((V.modul.ayar || {})[m.id]) || {}).length > 2 ? 'önceki ayar' : 'varsayılan';
    (V.modul.ayar = V.modul.ayar || {})[m.id] = a; T.sakla(); T.iz('Modül ayarları değişti', m.ad, once, 'pencere ' + pen + ' · günde ' + gun);
    bildir('Modül ayarları kaydedildi; denetim izine yazıldı');
  }

  document.addEventListener('click', function(e){
    var x, s = e.target.closest('[data-en]');
    if(s && !s.classList.contains('mt-kilitli')){ var k = s.getAttribute('data-en'), h = s.getAttribute('data-id') ? bul(s.getAttribute('data-id')) : null;
      if(k === 'ekle'){ W = { adim: s.getAttribute('data-pl') ? 2 : 1, pl: s.getAttribute('data-pl') || null, min: 10, gun: 8, acik: true }; sihirbaz(); }
      if(k === 'test'){ s.disabled = true; var eski = s.innerHTML; s.innerHTML = I('fa-solid fa-spinner fa-spin') + 'Test ediliyor';
        setTimeout(function(){ s.disabled = false; s.innerHTML = eski; if(h.h.durum === 'hata') bildir(pad(h.pl) + ' · ' + h.h.ad + ': test başarısız · ' + (h.h.hata || 'bağlantı hatası') + '; yeniden bağlayın', 'hata'); else if(h.h.etkin === false) bildir(pad(h.pl) + ' · ' + h.h.ad + ': bağlantı sağlıklı ama hesap pasif', 'bilgi'); else { hDegis(h.h, { son: h.h.son }); bildir(pad(h.pl) + ' · ' + h.h.ad + ': bağlantı sağlıklı · izinler tamam'); } }, 650); }
      if(k === 'bagla') bagla(h); if(k === 'baglaTamam') baglaTamam(h);
      if(k === 'ayar') ayar(h); if(k === 'ayarKaydet') ayarKaydet(h);
      if(k === 'kaldir') kaldir(h); if(k === 'kaldirTamam') kaldirTamam(h);
      if(k === 'hepsi') document.querySelectorAll('[data-en="test"]').forEach(function(b, i){ setTimeout(function(){ b.click(); }, i * 220); });
      if(k === 'ayarModul') ayarKaydetModul();
      return; }
    if((x = e.target.closest('[data-sh-pl]'))){ W.pl = x.getAttribute('data-sh-pl'); W.yetki = false; W.tut = ''; sihirbaz(); return; }
    if((x = e.target.closest('[data-sh]'))){ var a = x.getAttribute('data-sh');
      if(a === 'ileri') ileri(); if(a === 'geri'){ W.adim = Math.max(1, W.adim - 1); sihirbaz(); }
      if(a === 'oauth'){ x.disabled = true; x.innerHTML = I('fa-solid fa-spinner fa-spin') + 'Pencere açık…'; setTimeout(function(){ W.yetki = true; W.tut = '@' + m.id.replace('kids', 'gastrokids') + (W.pl === 'facebook' || W.pl === 'linkedin' ? ' · sayfa' : '') + ((m.hesaplar[W.pl] || []).length ? (m.hesaplar[W.pl].length + 1) : ''); W.ad = W.ad || m.ad; sihirbaz(); }, 800); }
      if(a === 'kaydet') kaydetHesap(); }
  });
  function bas(){ esc = T.esc; I = T.I; bildir = T.bildir; pik = T.pik; pad = T.pad; PL = T.PL; ciz(); ayarYukle();
    var tb = document.querySelector('#enKural tbody');
    if(tb) tb.innerHTML = ((window.PANEL || {}).sosyal_platformlar || []).map(function(p){ var ed = p.editor || {}; return '<tr><td><span class="mt-mecra-etk">' + I(pik(p.id)) + esc(p.ad) + '</span>' + (BAS.indexOf(p.id) > -1 ? ' <span class="etk ok">başlangıç</span>' : '') + '</td><td>' + (ed.sinir || '—') + (ed.link_uzunluk ? ' <small class="muted">bağlantı ' + ed.link_uzunluk + '</small>' : '') + '</td><td class="kb-gizle-m">' + (ed.etiket_siniri || '—') + '</td><td class="kb-gizle-m">' + (ed.kesim ? 'ilk ' + ed.kesim : '—') + '</td><td>' + (p.oranlar || []).join(' · ') + '</td></tr>'; }).join('');
  }
  if(document.readyState === 'complete') setTimeout(bas, 10); else window.addEventListener('load', function(){ setTimeout(bas, 10); });
})();
