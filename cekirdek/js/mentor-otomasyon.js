/* Dada Mentor v2 · Otomasyon Haritası: içerik hangi kapıdan girer, hangi aşamalardan geçer, şu an nerede bekler.
   Veri: MENTOR_KALIP (kapı t, kaynak), MENTOR_HAVUZ (İçerik Havuzu örnekleri), MENTOR.akis (Yayın Akışı), MENTOR.yorumlar, MENTOR_KURAL.
   Yeni rakam üretilmez: her sayı bu kayıtlardan sayılır. PDF'te olmayan adımlar (kapı, içerik seçimi, onay, otomatik yayın) "karar Yasin Bey'de" işaretlidir. */
(function(){
  var M = window.MENTOR, T = window.MT, K = window.MENTOR_KALIP, KR = window.MENTOR_KURAL; if(!M || !T || !K) return;
  var esc = T.esc, I = T.I, $ = function(id){ return document.getElementById(id); }, BOY = 10; /* satırlar iki katlı: 10 satır yan sütunla aynı boyda kalır */
  var KAPI = { olay: ['fa-solid fa-bolt', 'Olay', 'Sitede içerik yayınlanınca'], takvim: ['fa-solid fa-calendar-day', 'Takvim', 'Haftalık çizelgede zamanı gelince'], elle: ['fa-solid fa-hand', 'Elle', 'Ekip hazırlar'] };
  var KARAR = '<span class="ot-karar" title="Bu adım içerik durumları dokümanında (PDF) yok; prototip varsayımıdır">' + I('fa-solid fa-scale-balanced') + 'karar Yasin Bey\'de</span>';
  /* 8 aşama · pdf: dokümandaki karşılığı · kural: Kural Kitabı blokları [grup, blok adı] · ekran: ilgili sayfa */
  var AS = [
    { id: 'kaynak', ad: 'Kaynak', ik: 'fa-solid fa-database', ack: 'Site, uygulama ya da ekip içeriği verir', pdf: 'PDF s. 1–3 · durum tablosu', kural: [['karar', 'Kararlar']], ekran: ['kaynaklar.html', 'Kaynak Kuralları', 'fa-solid fa-diagram-project'] },
    { id: 'taslak', ad: 'Taslak', ik: 'fa-solid fa-inbox', ack: 'Durumun kuralıyla havuza taslak düşer', pdf: 'PDF s. 26 · ortak alanlar', karar: 'İçerik seçimi (takvim seçkilerinde hangi tarifin seçileceği) PDF\'te yok.', kural: [['panel', 'Ortak alanlar (tüm durumlar)'], ['panel', 'Duruma özel alanlar']], ekran: ['havuz.html', 'İçerik Havuzu', 'fa-solid fa-inbox'] },
    { id: 'ai', ad: 'AI Metin ve Kalıp', ik: 'fa-solid fa-wand-magic-sparkles', ack: 'Mecra metinleri yazılır, kalıp çizilir', pdf: 'PDF s. 17–24 · yazım ve dil', kural: [['yazim', '*'], ['dil', '*']], ekran: ['gonderi.html', 'Gönderi Oluştur', 'fa-solid fa-pen-to-square'], bos: 1 },
    { id: 'kural', ad: 'Kural Denetimi', ik: 'fa-solid fa-shield-halved', ack: 'Mecra sınırı ve yasak ifade denetlenir', pdf: 'PDF s. 9–16, 26–27', kural: [['yasak', '*'], ['panel', 'Panel kuralları'], ['mecra', '*']], ekran: ['kurallar.html', 'Kural Kitabı', 'fa-solid fa-book'], bos: 1 },
    { id: 'onay', ad: 'Onay ya da Otomatik', ik: 'fa-solid fa-user-check', ack: 'Editör onaylar ya da koşulla kendiliğinden geçer', pdf: '', karar: 'Onay akışı ve otomatik yayın PDF\'te yok; ekrandaki işleyiş prototip varsayımıdır.', kural: [['panel', 'Açık konular']], ekran: ['havuz.html', 'İçerik Havuzu', 'fa-solid fa-inbox'] },
    { id: 'zaman', ad: 'Zamanlama', ik: 'fa-solid fa-clock', ack: 'Takvimdeki gün ve saate yerleşir', pdf: 'PDF s. 5–9 · takvim', kural: [['karar', 'Instagram haftalık ızgara'], ['karar', 'Saat çıkış noktası']], ekran: ['akis.html', 'Yayın Akışı', 'fa-solid fa-calendar-check'] },
    { id: 'yayin', ad: 'Yayın', ik: 'fa-solid fa-paper-plane', ack: 'Mecraya gider; hata nedeniyle yazılır', pdf: 'PDF s. 9–16 · mecralar', kural: [['mecra', '*']], ekran: ['akis.html', 'Yayın Akışı', 'fa-solid fa-calendar-check'] },
    { id: 'yorum', ad: 'Yorum', ik: 'fa-solid fa-comments', ack: 'Gelen yorum yanıtlanır ya da ayıklanır', pdf: 'PDF s. 25 · yorum ve mesaj', kural: [['etki', '*']], ekran: ['yorumlar.html', 'Yorumlar', 'fa-solid fa-comments'] }
  ];
  var MEC = { x: ['X', 'fa-brands fa-x-twitter'], facebook: ['Facebook', 'fa-brands fa-facebook'], instagram: ['Instagram', 'fa-brands fa-instagram'], telegram: ['Telegram', 'fa-brands fa-telegram'], linkedin: ['LinkedIn', 'fa-brands fa-linkedin'], youtube: ['YouTube', 'fa-brands fa-youtube'], pinterest: ['Pinterest', 'fa-brands fa-pinterest'], nsosyal: ['NSosyal', 'fa-solid fa-n'] };
  var MAD = {}; Object.keys(MEC).forEach(function(k){ MAD[MEC[k][0]] = k; });
  /* Yorumlar sayfasının adlarıyla aynı: bekleyen = İncelenecek (otomatik gizlenen ya da işaretlenen), yanit = Yanıt bekliyor */
  var YDUR = { yayinda: 'Yayında', yanit: 'Yanıt bekliyor', bekleyen: 'İncelenecek', spam: 'Spam', gizli: 'Gizli', cop: 'Silindi' };
  function yorumHal(y){ var i = y.filter(function(x){ return x.durum === 'bekleyen'; }).length, b = y.filter(function(x){ return x.durum === 'yanit'; }).length;
    return [i ? i + ' incelenecek' : '', b ? b + ' yanıt bekliyor' : ''].filter(Boolean).join(' · '); }
  var S = { as: null, durum: '', ara: '', s: 1, sec: null };

  /* Türkçe arama: İ/I farkı eşleşmeyi bozmasın ("Instagram" → "instagram") */
  /* saat biçimi H.i: PDF verisindeki 12:00 ekranda 12.00 */
  function saat(x){ return String(x || '—').replace(/(\d{1,2}):(\d{2})/g, '$1.$2'); }
  function kucuk(x){ return String(x).toLocaleLowerCase('tr').replace(/ı/g, 'i'); }
  function iki(n){ return (n < 10 ? '0' : '') + n; }
  function akZaman(a){ var p = a.gun.split('-'); return p[2] + '.' + p[1] + '.' + p[0] + ' ' + a.saat.replace(':', '.'); }
  function anahtar(z){ var m = (z || '').match(/(\d{2})\.(\d{2})\.(\d{4})\s+(\d{2})\.(\d{2})/); return m ? m[3] + m[2] + m[1] + m[4] + m[5] : '0'; }
  function mecIk(k){ var x = MEC[k] || [k, 'fa-solid fa-share-nodes']; return '<span title="' + esc(x[0]) + '">' + I(x[1]) + '</span>'; }
  function kapiOf(durum){ var d = K.d[durum]; return d ? d.t : ''; }

  /* ---------- takip listesi: havuz ve akış kayıtları tek listede, aşama kaydın durumundan türetilir ---------- */
  function kayitlar(){
    var akis = M.akis.filter(function(a){ return a.mod === T.mod; }), ydur = (T.V.yorum && T.V.yorum.durum) || {};
    var yor = (M.yorumlar || []).filter(function(y){ return y.mod === T.mod && y.pl; }).map(function(y){ return { id: y.id, pl: y.pl, baslik: y.baslik, kim: y.kim, zaman: y.zaman, durum: ydur[y.id] || y.durum }; });
    function yorumlari(a){ return a.durum === 'gonderildi' ? yor.filter(function(y){ return y.pl === a.pl && y.baslik === a.baslik; }) : []; }
    function akisAsama(a){
      var y = yorumlari(a), bek = y.filter(function(x){ return x.durum === 'bekleyen' || x.durum === 'yanit'; }).length;
      if(a.durum === 'gonderildi' && y.length) return { as: 7, hal: bek ? yorumHal(y) : 'Yanıtlandı', cls: bek ? 'wait' : 'ok', giris: y.map(function(x){ return x.zaman; }).sort(function(p, q){ return anahtar(p) - anahtar(q); })[0], bek: bek };
      if(a.durum === 'gonderildi') return { as: 6, hal: 'Gönderildi', cls: 'ok', giris: akZaman(a) };
      if(a.durum === 'hata') return { as: 6, hal: 'Hata', cls: 'hata', giris: akZaman(a), hata: 1 };
      if(a.durum === 'iptal') return { as: 5, hal: 'İptal edildi', cls: 'off', giris: akZaman(a), dur: 1, girisNot: 'plan saati' };
      if(a.durum === 'bekletiliyor') return { as: 5, hal: 'Bekletiliyor', cls: 'wait', giris: akZaman(a), bek: 1, girisNot: 'plan saati' };
      if(a.durum === 'taslak') return { as: 4, hal: 'Onay bekliyor', cls: 'wait', giris: akZaman(a), bek: 1 };
      return { as: 5, hal: 'Zamanlandı', cls: 'info', giris: akZaman(a), bek: 1, girisNot: 'plan saati' };
    }
    var L = [];
    (window.MENTOR_HAVUZ || []).forEach(function(h){
      var bag = akis.filter(function(a){ return a.hv === h.id; }), r;
      if(bag.length){
        var en = bag.map(akisAsama).sort(function(p, q){ return q.as - p.as; })[0];
        r = { as: en.as, hal: en.hal, cls: en.cls, giris: en.giris, girisNot: en.girisNot, hata: bag.some(function(a){ return a.durum === 'hata'; }), bek: en.bek };
      } else if(h.hal === 'taslak') r = { as: 4, hal: 'Onay bekliyor', cls: 'wait', giris: h.zaman, bek: 1 };
      else if(h.hal === 'red') r = { as: 4, hal: 'Reddedildi', cls: 'off', giris: h.onay ? h.onay[1] : h.zaman, dur: 1 };
      else r = { as: 4, hal: 'Onaylandı', cls: 'ok', giris: h.onay ? h.onay[1] : h.zaman };
      r.id = 'h:' + h.id; r.tip = 'havuz'; r.h = h; r.bag = bag; r.durum = h.durum; r.baslik = h.baslik; r.kapi = h.tetik || kapiOf(h.durum);
      r.mec = bag.length ? bag.map(function(a){ return a.pl; }).filter(function(x, i, z){ return z.indexOf(x) === i; }) : ((K.d[h.durum] || {}).m || []).map(function(x){ return MAD[x] || x; });
      r.yor = []; bag.forEach(function(a){ r.yor = r.yor.concat(yorumlari(a)); });
      L.push(r);
    });
    akis.filter(function(a){ return !a.hv; }).forEach(function(a){
      var r = akisAsama(a); r.id = 'a:' + a.id; r.tip = 'akis'; r.a = a; r.bag = [a]; r.durum = a.kalip; r.baslik = a.baslik; r.kapi = kapiOf(a.kalip); r.mec = [a.pl]; r.yor = yorumlari(a);
      L.push(r);
    });
    /* iş önceliği: hata › onay bekliyor › yanıt bekliyor › en yakın plan › diğerleri en yeniden eskiye */
    L.forEach(function(r){ r.k = anahtar(r.giris); r.o = r.hata ? 0 : r.as === 4 && r.bek ? 1 : r.as === 7 && r.bek ? 2 : r.as === 5 && r.bek ? 3 : 4; });
    return L.sort(function(p, q){ if(p.o !== q.o) return p.o - q.o; var y = p.o === 3 ? 1 : -1; return p.k > q.k ? y : p.k < q.k ? -y : 0; });
  }

  /* ---------- giriş kapıları ---------- */
  function kapilar(){
    var g = { olay: [], takvim: [], elle: [] };
    Object.keys(K.d).forEach(function(ad){ var d = K.d[ad]; if(g[d.t]) g[d.t].push(d); });
    var sec = S.durum && K.d[S.durum];
    $('otKapi').innerHTML = '<div class="pc-head"><h2 class="pc-title">' + I('fa-solid fa-door-open') + 'Giriş Kapıları</h2><span class="ot-pc-sag">' + KARAR + '<span class="mt-pc-alt">' + Object.keys(K.d).length + ' durum · içerik üç kapıdan girer, sonra tek hat</span></span></div>'
      + '<div class="ot-kapilar">' + ['olay', 'takvim', 'elle'].map(function(t){
        var k = KAPI[t], kay = g[t].map(function(d){ return d.kaynak; }).filter(function(x, i, z){ return z.indexOf(x) === i; });
        var c = sec ? (sec.t === t ? ' is-on' : ' is-sonuk') : '';
        return '<div class="ot-kapi' + c + '"><div class="ot-kapi-bas"><span class="hv-tetik t-' + t + '">' + I(k[0]) + k[1] + '</span><b>' + g[t].length + ' durum</b><span class="ot-kapi-ack">' + k[2] + '</span></div>'
          + '<div class="ot-kapi-kay" title="' + esc(kay.join(', ')) + '">' + I('fa-solid fa-database') + esc(kay.join(' · ')) + '</div></div>';
      }).join('') + '</div>';
  }

  /* ---------- akış şeridi ---------- */
  function seritSay(L){
    var hv = (window.MENTOR_HAVUZ || []).filter(function(h){ return !S.durum || h.durum === S.durum; });
    return AS.map(function(a, i){
      var x = L.filter(function(r){ return r.as === i; }), bek = x.filter(function(r){ return r.bek; }).length, hata = x.filter(function(r){ return r.hata; }).length;
      var alt = [];
      if(i === 0){ var dd = S.durum && K.d[S.durum]; return { n: '—', alt: dd ? esc(dd.kaynak) : Object.keys(K.d).length + ' durum · 3 kapı' }; }
      if(i === 1) return { n: x.length, alt: hv.length + ' düştü · metin ve kalıpla onaya geçti' };
      if(a.bos) return { n: '—', alt: 'taslakla birlikte hazır gelir · ayrı kayıt yok' };
      if(i === 4){ var on = x.filter(function(r){ return r.hal === 'Onaylandı'; }).length, red = x.filter(function(r){ return r.hal === 'Reddedildi'; }).length;
        if(bek) alt.push('<span class="ot-bek">' + bek + ' bekliyor</span>'); if(on) alt.push(on + ' onaylandı'); if(red) alt.push(red + ' reddedildi'); }
      else if(i === 5){ var ip = x.filter(function(r){ return r.dur; }).length; if(bek) alt.push('<span class="ot-bek">' + bek + ' bekliyor</span>'); if(ip) alt.push(ip + ' iptal'); }
      else if(i === 6){ var gn = x.length - hata; if(gn) alt.push(gn + ' gönderildi'); }
      else if(i === 7){ var yy = []; x.forEach(function(r){ yy = yy.concat(r.yor); }); var yh = yorumHal(yy); if(yh) alt.push('<span class="ot-bek">' + yh + '</span>'); }
      if(hata) alt.push('<span class="ot-hata">' + hata + ' hata</span>');
      return { n: x.length, alt: alt.join(' · ') || (x.length ? (i === 7 ? 'yorumlar yanıtlandı' : 'bekleyen yok') : 'bu aşamada içerik yok') };
    });
  }
  function serit(L){
    var say = seritSay(L), dd = S.durum && K.d[S.durum];
    $('otSerit').innerHTML = '<div class="pc-head"><h2 class="pc-title">' + I('fa-solid fa-route') + 'Akış</h2><span class="mt-pc-alt">' + (dd ? 'Seçili durum: <b>' + esc(S.durum) + '</b> · ' : '') + 'kutuya tıklayınca takip listesi o aşamaya iner</span></div>'
      + '<ol class="ot-serit">' + AS.map(function(a, i){
        var c = (S.as === i ? ' is-on' : '') + (dd && i === 0 && dd.t === 'elle' ? ' is-sonuk' : '') + (dd && (i !== 0 || dd.t !== 'elle') ? ' is-yol' : '');
        return '<li class="ot-as' + c + '"><button type="button" class="ot-as-ana" data-ot-as="' + i + '" aria-pressed="' + (S.as === i) + '"><span class="ot-as-ust"><span class="ot-as-no">' + (i + 1) + '</span>' + I(a.ik) + (a.karar ? '<span class="ot-karar-ik" title="karar Yasin Bey\'de: ' + esc(a.karar) + '">' + I('fa-solid fa-scale-balanced') + '</span>' : '') + '</span>'
          + '<b class="ot-as-ad">' + a.ad + '</b><span class="ot-as-ack">' + a.ack + '</span><span class="ot-as-say">' + say[i].n + '</span><span class="ot-as-alt">' + say[i].alt + '</span></button>'
          + '<button type="button" class="ia-btn ot-as-bilgi" data-ot-cek="' + i + '" title="' + a.ad + ': kurallar ve örnekler" aria-label="' + a.ad + ' aşamasının ayrıntısı">' + I('fa-solid fa-circle-info') + '</button></li>';
      }).join('') + '</ol>'
      + '<div class="ot-lejant">' + I('fa-solid fa-scale-balanced') + '<span>PDF\'te olmayan adımlar: giriş kapısı, içerik seçimi, onay ve otomatik yayın · karar Yasin Bey\'de</span></div>'
      + '<div class="ot-dar-sat">' + '<span class="ot-dar-bas">' + I('fa-solid fa-route') + '<b>Akış</b></span><div class="ot-dar-l">' + AS.map(function(a, i){
          return '<button type="button" class="ot-dar-as' + (S.as === i ? ' is-on' : '') + '" data-ot-as="' + i + '" aria-pressed="' + (S.as === i) + '" title="' + a.ad + ' · ' + esc(say[i].alt.replace(/<[^>]+>/g, '')) + '"><span class="ot-as-no">' + (i + 1) + '</span><span class="ot-dar-ad">' + a.ad + '</span><b>' + say[i].n + '</b></button>';
        }).join('') + '</div><button type="button" class="ia-btn ot-dar-dug" data-ot-dar title="Akışı genişlet" aria-label="Akışı genişlet">' + I('fa-solid fa-chevron-down') + '</button></div>';
    var ac = $('otSerit').querySelector('.pc-head'); if(ac) ac.insertAdjacentHTML('beforeend', '<button type="button" class="ia-btn ot-dar-dug" data-ot-dar title="Akışı daralt ya da genişlet" aria-label="Akışı daralt ya da genişlet">' + I('fa-solid fa-chevron-up') + '</button>');
    yapis();
  }

  /* ---------- yapışık akış: şerit kartı üst barın altında yapışır; aşağı inince kendiliğinden daralır (tek satır),
     daraltma düğmesiyle elle açılıp kapanır. Akıştaki yeri (yükseklik) sabit kalır: daralınca fark alt boşluğa yazılır, sayfa zıplamaz. ---------- */
  var YH = 0, MB = 0, DH = 56, ELLE = null; /* YH: açık yükseklik · MB: kendi alt boşluğu · DH: dar satır yüksekliği · ELLE: false = yapışıkken elle açıldı */
  function yapis(){
    var sr = $('otSerit'), iz = $('otSeritIz'); if(!sr) return;
    if(!iz){ iz = document.createElement('div'); iz.id = 'otSeritIz'; iz.setAttribute('aria-hidden', 'true'); sr.parentNode.insertBefore(iz, sr); }
    var ustB = document.querySelector('.pnl-top'), ust = (ustB ? Math.max(0, ustB.getBoundingClientRect().bottom) : 0) + 8;
    if(!YH || (!sr.classList.contains('is-dar') && !sr.classList.contains('is-elle'))){ sr.classList.remove('is-dar', 'is-elle'); sr.style.marginBottom = ''; YH = sr.offsetHeight; MB = parseFloat(getComputedStyle(sr).marginBottom) || 0; }
    var gecti = iz.getBoundingClientRect().top + YH < ust + DH; /* kart üst barın altına çekildi: yerine tek satırlık yapışık akış gelir */
    if(!gecti || window.innerWidth <= 768) ELLE = null;
    var dar = gecti && ELLE !== false, elle = gecti && ELLE === false;
    sr.classList.toggle('is-dar', dar); sr.classList.toggle('is-elle', elle); sr.classList.toggle('is-yapisik', dar || elle);
    if(dar) DH = sr.offsetHeight || DH;
    if(elle){ YH = sr.offsetHeight; } /* elle açılan şerit içeriği değişmiş olabilir: ayrılan yer güncellenir */
    sr.style.marginBottom = dar ? MB + Math.max(0, YH - sr.offsetHeight) + 'px' : '';
    sr.querySelectorAll('.ot-dar-dug').forEach(function(b){ b.setAttribute('aria-expanded', String(!dar)); b.querySelector('i').className = 'fa-solid ' + (dar ? 'fa-chevron-down' : 'fa-chevron-up'); });
  }
  window.addEventListener('scroll', yapis, { passive: true }); window.addEventListener('resize', function(){ YH = 0; var sr = $('otSerit'); if(sr){ sr.classList.remove('is-dar'); sr.style.marginBottom = ''; } yapis(); });

  /* ---------- ilerleme göstergesi ---------- */
  function ilerle(r){
    return '<span class="ot-ilerle" aria-label="' + (r.as + 1) + '. aşama: ' + AS[r.as].ad + '">' + AS.map(function(a, i){
      var c = i < r.as ? 'is-gecti' : i === r.as ? (r.hata ? 'is-hata' : r.dur ? 'is-durdu' : 'is-simdi') : '';
      return '<i class="' + c + '" title="' + a.ad + '"></i>';
    }).join('') + '</span>';
  }
  function hal(r){ return '<span class="pstat ' + (r.cls === 'hata' ? 'warm ot-p-hata' : r.cls) + '">' + esc(r.hal) + '</span>'; }

  function liste(L){
    var g = L.filter(function(r){
      if(S.as !== null && r.as !== S.as) return false;
      if(S.ara){ var t = (r.baslik + ' ' + r.durum + ' ' + AS[r.as].ad + ' ' + r.hal + ' ' + r.mec.map(function(m){ return (MEC[m] || [m])[0]; }).join(' ')); if(kucuk(t).indexOf(S.ara) < 0) return false; }
      return true;
    });
    var tum = g.length, n = Math.max(1, Math.ceil(tum / BOY)); S.s = Math.min(S.s, n); g = g.slice((S.s - 1) * BOY, S.s * BOY);
    var cip = '';
    if(S.as !== null) cip += '<button type="button" class="chip is-on" data-ot-temizle="as">' + I(AS[S.as].ik) + AS[S.as].ad + I('fa-solid fa-xmark') + '</button>';
    if(S.durum) cip += '<button type="button" class="chip is-on" data-ot-temizle="durum">' + esc(S.durum) + I('fa-solid fa-xmark') + '</button>';
    $('otSuz').innerHTML = cip || '<span class="chip is-on">Bütün aşamalar</span>';
    $('otSay').textContent = tum + ' içerik';
    $('otGovde').innerHTML = g.length ? g.map(function(r){
      var k = KAPI[r.kapi];
      return '<tr class="ot-satir' + (S.sec === r.id ? ' is-sec' : '') + '" data-ot-sec="' + esc(r.id) + '" tabindex="0">'
        + '<td class="kb-ana"><div class="rcp-name ot-kisalt" title="' + esc(r.baslik) + '">' + esc(r.baslik) + '</div><div class="rcp-by"><span class="kb-ai-etk">' + I('fa-solid fa-layer-group') + esc(r.durum) + '</span><span class="ot-m-yalniz">' + hal(r) + '</span></div></td>'
        + '<td class="kb-gizle-m">' + (k ? '<span class="hv-tetik t-' + r.kapi + '">' + I(k[0]) + k[1] + '</span>' : '—') + '</td>'
        + '<td class="kb-gizle-m"><span class="mt-mecler">' + r.mec.map(mecIk).join('') + '</span></td>'
        + '<td>' + ilerle(r) + '<div class="rcp-by">' + AS[r.as].ad + '</div></td>'
        + '<td class="kb-gizle-m">' + hal(r) + '</td>'
        + '<td class="kb-gizle-m"><span class="kb-tarih">' + esc(r.giris || '—') + '</span>' + (r.girisNot ? '<div class="rcp-by">' + r.girisNot + '</div>' : '') + '</td></tr>';
    }).join('') : '<tr><td colspan="6"><div class="pnl-empty"><div class="pe-ico">' + I(S.as !== null ? AS[S.as].ik : 'fa-solid fa-route') + '</div><h2>Bu aşamada bekleyen içerik yok</h2><p>' + (S.as !== null && S.as < 4 ? 'Taslak düştüğü anda metni, kalıbı ve kural denetimiyle birlikte onaya geçer.' : 'Süzgeci kaldırın ya da aramayı kısaltın.') + '</p></div></td></tr>';
    $('otSayfa').innerHTML = window.V2Sayfa ? window.V2Sayfa(tum, BOY, S.s) : '';
  }

  /* ---------- bir gönderinin yolculuğu ---------- */
  function yolculuk(L){
    var r = L.filter(function(x){ return x.id === S.sec; })[0];
    if(!r){ $('otYol').innerHTML = '<div class="ot-bos">' + I('fa-solid fa-hand-pointer') + 'Takip listesinden bir içerik seçin; aşama aşama yolculuğu burada görünür.</div>'; return; }
    var O = [], ad = function(i){ return '<em>' + AS[i].ad + '</em>'; };
    function ek(i, z, kim, ne, c){ O.push({ i: i, z: z || '—', kim: kim || '—', ne: ne, c: c || 'is-gecti' }); }
    if(r.tip === 'havuz'){
      var h = r.h, d = K.d[h.durum] || {}, kk = { olay: 'Site', takvim: 'Takvim', elle: 'Ekip' }[h.tetik] || 'Site';
      ek(0, h.zaman, kk, esc(h.neden) + ' · ' + esc(d.kaynak || ''));
      ek(1, h.zaman, 'Sistem', 'Havuza taslak düştü · ' + esc(h.durum));
      ek(2, '', 'Sistem', 'Mecra metinleri ve ' + esc(d.fmt || 'kalıp') + ' taslakla birlikte hazır gelir · ayrı kayıt yok');
      ek(3, '', 'Sistem', 'Kural denetimi taslakla birlikte yapılır · ayrı kayıt yok');
      if(h.hal === 'taslak' && !r.bag.length) ek(4, '', '—', 'Onay bekliyor', 'is-simdi');
      else if(h.hal === 'red') ek(4, '', '—', 'Reddedildi; hiçbir mecraya gitmeyecek', 'is-durdu');
      else ek(4, h.onay ? h.onay[1] : '', h.onay ? h.onay[0] : '—', 'Onaylandı' + (h.onay ? '' : ' · kim ve ne zaman örnek veride yok'), r.bag.length ? 'is-gecti' : 'is-simdi');
      if(h.hal === 'onay' && !r.bag.length) ek(5, '', 'Sistem', 'Yayın Akışı\'nda plan saatine yerleşir · örnek veride plan kaydı yok', 'is-bekle');
    } else {
      ek(0, '', '—', 'Bu gönderinin havuz kaydı örnek veride yok; doğrudan Yayın Akışı\'nda · ' + (r.a.ai ? 'metni AI yazdı' : 'metni ekip yazdı'), 'is-bilinmez');
    }
    r.bag.slice().sort(function(p, q){ return anahtar(akZaman(p)) - anahtar(akZaman(q)); }).forEach(function(a){
      var m = (MEC[a.pl] || [a.pl])[0], z = akZaman(a);
      if(a.durum === 'iptal'){ ek(5, z, 'Ekip', m + ' · iptal edildi' + (a.not ? ' · ' + esc(a.not) : ''), 'is-durdu'); return; }
      if(a.durum === 'taslak'){ ek(4, '', '—', m + ' · onay bekliyor', 'is-simdi'); return; }
      var bitti = a.durum === 'gonderildi' || a.durum === 'hata';
      ek(5, z, 'Sistem', m + ' · ' + esc(a.hesap) + ' · ' + (bitti ? 'plan saatine yerleşti' : a.durum === 'bekletiliyor' ? 'bekletiliyor' : 'plan saatini bekliyor'), bitti ? 'is-gecti' : 'is-simdi');
      if(a.durum === 'gonderildi') ek(6, z, 'Sistem', m + ' · gönderildi');
      if(a.durum === 'hata') ek(6, z, 'Sistem', m + ' · ' + esc(a.hata || 'hata'), 'is-hata');
    });
    r.yor.slice().sort(function(p, q){ return anahtar(p.zaman) - anahtar(q.zaman); }).forEach(function(y){
      var on = y.durum === 'bekleyen' || y.durum === 'yanit';
      ek(7, y.zaman, esc(y.kim), (MEC[y.pl] || [y.pl])[0] + ' · yorum · ' + (YDUR[y.durum] || y.durum), on ? 'is-simdi' : 'is-gecti');
    });
    if(r.as === 6 && !r.hata && !r.yor.length) ek(7, '', '—', 'Henüz yorum yok', 'is-bekle');
    $('otYol').innerHTML = '<div class="ot-yol-bas"><b>' + esc(r.baslik) + '</b><span>' + esc(r.durum) + ' · ' + AS[r.as].ad + ' · ' + hal(r) + '</span></div>'
      + '<ol class="ot-yol">' + O.map(function(o){ return '<li class="' + o.c + '"><b>' + ad(o.i) + o.ne + '</b><span>' + esc(o.z) + ' · ' + o.kim + '</span></li>'; }).join('') + '</ol>';
  }

  /* ---------- seçili durum ---------- */
  function secili(){
    var d = S.durum && K.d[S.durum];
    if(!d){ $('otDur').innerHTML = '<div class="ot-bos">' + I('fa-solid fa-filter') + 'Üstteki seçiciden bir durum seçin; yolu şeritte vurgulanır, takip listesi o duruma iner.</div>'; return; }
    var k = KAPI[d.t], r = function(a, b){ return '<div><span>' + a + '</span><b>' + b + '</b></div>'; };
    $('otDur').innerHTML = '<div class="ot-yol-bas"><b>' + String(d.n).padStart(2, '0') + ' · ' + esc(S.durum) + '</b><span>' + esc(d.ne) + '</span></div><div class="sa-durum">'
      + r('Kapı', '<span class="hv-tetik t-' + d.t + '">' + I(k[0]) + k[1] + '</span>') + r('Kaynak', esc(d.kaynak)) + r('Format', esc(d.fmt))
      + r('Mecralar', '<span class="mt-mecler">' + d.m.map(function(x){ return mecIk(MAD[x] || x); }).join('') + '</span>') + r('Sıklık', esc(saat(d.sik))) + r('Instagram yeri', esc(saat(d.ig))) + r('Diğer saatler', esc(saat(d.dm))) + '</div>'
      + '<div class="ot-dur-not">' + KARAR + '<span>kapı · sıklık, yer ve saatler PDF s. 5–9</span></div>';
  }

  /* ---------- aşama çekmecesi ---------- */
  function cekmece(i){
    var a = AS[i], L = kayitlar().filter(function(r){ return r.as === i && (!S.durum || r.durum === S.durum); }), DUR = { denetim: ['ok', 'Panel kısmen denetliyor'], veri: ['info', 'Panelde veri'], yok: ['off', 'Panelde henüz yok'] };
    var bl = []; (KR ? KR.GRUP : []).forEach(function(g){ a.kural.forEach(function(k){ if(k[0] === g.id) g.blok.forEach(function(b){ if(k[1] === '*' || b.ad === k[1]) bl.push([g, b]); }); }); });
    var g = (a.karar ? '<div class="kb-bant uyari">' + I('fa-solid fa-scale-balanced') + '<span><b>Karar Yasin Bey\'de.</b> ' + a.karar + '</span></div>' : '')
      + '<div class="kb-fs"><div class="kb-fs-tt">Bu aşamadaki içerikler' + (L.length ? ' · ' + L.length : '') + '</div>'
      + (a.bos ? '<p class="fhint">Taslakla birlikte hazır gelir · ayrı kayıt yok.</p>' : L.length ? '<div class="sa-gecmis">' + L.slice(0, 5).map(function(r){ return '<div><b>' + esc(r.baslik) + '</b><span>' + esc(r.durum) + ' · ' + esc(r.hal) + ' · ' + esc(r.giris || '—') + '</span></div>'; }).join('') + '</div>' + (L.length > 5 ? '<p class="fhint">+' + (L.length - 5) + ' içerik takip listesinde</p>' : '') : '<p class="fhint">' + (i === 0 ? Object.keys(K.d).length + ' durumun kaynağı; kayıt aşaması değil.' : 'Bu aşamada bekleyen içerik yok.') + '</p>') + '</div>'
      + '<div class="kb-fs"><div class="kb-fs-tt">Uygulanan kurallar · Kural Kitabı' + (a.pdf ? ' · ' + a.pdf : '') + '</div>'
      + (bl.length ? '<div class="ot-kural">' + bl.map(function(x){ var dd = DUR[x[1].d] || ['off', '—']; return '<div><span>' + I(x[0].ikon) + esc(x[0].ad) + ' · <b>' + esc(x[1].ad) + '</b></span><span class="pstat ' + dd[0] + '">' + dd[1] + '</span></div>'; }).join('') + '</div>' : '<p class="fhint">PDF\'te bu aşamaya ait kural yok.</p>') + '</div>';
    var c = (i > 0 ? '<button type="button" class="btn btn-ghost btn-sm" data-ot-listele="' + i + '">' + I('fa-solid fa-list') + 'Listede Göster</button>' : '') + '<a class="btn btn-acc btn-sm" href="' + a.ekran[0] + '">' + I(a.ekran[2]) + a.ekran[1] + '</a>';
    T.ac((i + 1) + ' · ' + a.ad, a.ack, g, c);
  }

  function ciz(){
    var L = kayitlar(), Ld = S.durum ? L.filter(function(r){ return r.durum === S.durum; }) : L;
    if(S.sec === null && L.length){ var ilk = L.filter(function(r){ return r.tip === 'havuz' && r.bag.length; })[0] || L[0]; S.sec = ilk.id; }
    kapilar(); serit(Ld); liste(Ld); yolculuk(L); secili();
  }
  function secici(){
    var ad = Object.keys(K.d).sort(function(p, q){ return K.d[p].n - K.d[q].n; });
    $('otDurumKap').innerHTML = T.secimHtml('otDurum', 'Durum', [['', 'Bütün durumlar']].concat(ad.map(function(x){ return [x, String(K.d[x].n).padStart(2, '0') + ' · ' + x, (KAPI[K.d[x].t] || [])[0]]; })), S.durum, 'Bütün durumlar');
    if(window.kbSecimKur) window.kbSecimKur($('otDurumKap')); /* sonradan eklenen seçim kutusu kitin kurucusundan geçer */
  }
  document.addEventListener('kb-secim', function(e){ if(!e.target.closest || !e.target.closest('#otDurum')) return; S.durum = (e.detail && e.detail.deger) || ''; S.s = 1; ciz(); });
  document.addEventListener('click', function(e){
    var x = e.target.closest('[data-ot-as]'); if(x){ var i = +x.getAttribute('data-ot-as'); S.as = S.as === i ? null : i; S.s = 1; ciz();
      var sr = $('otSerit'), lk = $('otListeKart'); if(sr && lk && sr.classList.contains('is-dar')){ var t = lk.getBoundingClientRect().top - sr.getBoundingClientRect().bottom - 12; if(t < 0) scrollBy({ top: t, behavior: 'smooth' }); } /* dar akıştan süzünce liste başı görünür */
      return; }
    x = e.target.closest('[data-ot-cek]'); if(x){ cekmece(+x.getAttribute('data-ot-cek')); return; }
    x = e.target.closest('[data-ot-listele]'); if(x){ S.as = +x.getAttribute('data-ot-listele'); S.s = 1; T.kapat(); ciz(); var k = $('otListeKart'); if(k) k.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    x = e.target.closest('[data-ot-temizle]'); if(x){ if(x.getAttribute('data-ot-temizle') === 'as') S.as = null; else { S.durum = ''; secici(); } S.s = 1; ciz(); return; }
    x = e.target.closest('#otSayfa [data-v2-s]'); if(x){ S.s = +x.getAttribute('data-v2-s'); ciz(); return; }
    x = e.target.closest('[data-ot-dar]'); if(x){ var sr = $('otSerit'), iz = $('otSeritIz');
      if(sr.classList.contains('is-dar') && window.innerWidth <= 768){ var ub = document.querySelector('.pnl-top'); scrollBy({ top: iz.getBoundingClientRect().top - (ub ? ub.getBoundingClientRect().bottom : 0) - 8, behavior: 'smooth' }); return; } /* dar ekranda açık şerit ekranı kaplar: yerine gider */
      ELLE = sr.classList.contains('is-dar') ? false : null; yapis(); return; }
    x = e.target.closest('[data-ot-sec]'); if(x){ S.sec = x.getAttribute('data-ot-sec'); ciz(); if(window.innerWidth < 1400){ var y = $('otYolKart'); if(y) y.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }
  });
  document.addEventListener('keydown', function(e){ if(e.key === 'Enter' && e.target.matches && e.target.matches('[data-ot-sec]')) e.target.click(); });
  function bas(){
    if(!$('otSerit')) return;
    secici(); var a = $('otAra'); if(a) a.addEventListener('input', function(){ S.ara = kucuk(a.value.trim()); S.s = 1; ciz(); });
    ciz();
  }
  if(document.readyState === 'complete') setTimeout(bas, 10); else window.addEventListener('load', function(){ setTimeout(bas, 10); });
})();
