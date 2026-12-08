/* Dada Mentor v2 · Kural Kitabı ekranı (kurallar.html) ve Gönderi ekranındaki canlı kural denetimi.
   İkisi de window.MENTOR_KURAL verisini okur; backend aynı yapıyı esas alır. */
(function(){
  var K = window.MENTOR_KURAL; if(!K) return;
  function esc(t){ return String(t == null ? '' : t).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function I(c){ return '<i class="' + c + '" aria-hidden="true"></i>'; }
  var DUR = { denetim: ['ok', 'Panel kısmen denetliyor'], veri: ['info', 'Panelde veri'], yok: ['wait', 'Panelde henüz yok'] };

  /* ---------- Kural Kitabı ekranı ---------- */
  /* Salt okunur sunum: özet şeridi + durum süzgeci, bütün sekmelerde arama, yapışkan sekme çubuğu, içindekiler,
     blok kartları (standart .ptable; uzun hücre iki satırda kesilir, satıra tıklayınca açılır), mecra karşılaştırması,
     yasak ifadeler ve hashtag setleri etiket (chip) olarak. Veri ve kural metinleri MENTOR_KURAL'dan aynen okunur.
     Her kural satırı ekranda tek bir [data-kr-sat] öğesidir (sayım: blokların sat uzunluklarının toplamı). */
  /* PDF sayfa numaraları ("Sosyal Medya İçerik Durumları", 27 sayfa); yalnız bu ekranda kullanılır, veri dosyasına yazılmaz */
  var SAYFA = {
    'Kararlar': '1, 5', 'Instagram haftalık ızgara': '5–6', 'Saat çıkış noktası': '9',
    'Instagram': '9–10', 'Facebook': '10–11', 'X': '11–12', 'Telegram': '12–13', 'LinkedIn': '13–14', 'YouTube': '14–15', 'Pinterest': '15–16', 'NSosyal': '16',
    'Marka sesi': '17', 'Marka ve ürün adları': '17–18', 'Görsel üzerindeki metin': '18', 'Açıklama iskeleti': '19', 'Dil ve noktalama': '20', 'Ölçü birimleri': '21',
    'Sağlık ve beslenme dili': '22', 'AI dili': '22', 'Emoji': '23', 'Hashtag': '23', 'Hashtag setleri': '23–24', 'Video metni (Reels, Shorts, story)': '24', 'Erişilebilirlik': '24', 'Özel durumların dili': '24',
    'Yorum ve mesaj cevapları': '25', 'Çağrı kütüphanesi': '25', 'Yasaklar': '25–26', 'Yayın öncesi kontrol listesi': '26',
    'Ortak alanlar (tüm durumlar)': '26', 'Mecra alanları (her gönderide 8 ayrı)': '26', 'Duruma özel alanlar': '26–27', 'Panel kuralları': '27', 'Açık konular': '27'
  };
  var MEC_IK = { x: 'fa-brands fa-x-twitter', nsosyal: 'fa-solid fa-n', instagram: 'fa-brands fa-instagram', facebook: 'fa-brands fa-facebook', telegram: 'fa-brands fa-telegram', linkedin: 'fa-brands fa-linkedin', youtube: 'fa-brands fa-youtube', pinterest: 'fa-brands fa-pinterest' };
  var YASAK_AD = { saglik: ['Sağlık ve beslenme', '22'], ai: ['AI dili', '22'], abarti: ['Abartı ve tıklama tuzağı', '25'], etiket: ['Genel etiket', '23'] };
  var CIP = { 'Hashtag setleri': 'etiket', 'Yasaklar': 'yasak' };
  var DURAD = { denetim: ['Denetlenen', 'Panelde denetlenen'], veri: ['Veri', 'Veri olarak duran'], yok: ['Henüz yok', 'Panelde henüz olmayan'] };

  function kitap(){
    var kok = document.getElementById('krKok'); if(!kok) return;
    var BOY = window.KR_SAYFA_BOY || 20;
    var S = { g: K.GRUP[0].id, q: '', d: '', sf: {}, acik: {} };
    function kucuk(t){ return String(t == null ? '' : t).toLocaleLowerCase('tr'); }
    /* blok modeli: her satır bir kez hazırlanır */
    var M = K.GRUP.map(function(g){ return { g: g, blok: g.blok.map(function(b, i){
      return { b: b, key: g.id + '-' + i, ad: kucuk(b.ad), sat: b.sat.map(function(s, j){ return { h: Array.isArray(s) ? s : [String(j + 1), s], m: kucuk(Array.isArray(s) ? s.join(' ') : s) }; }) };
    }) }; });
    var top = 0, say = { denetim: [0, 0], veri: [0, 0], yok: [0, 0] };
    M.forEach(function(x){ x.blok.forEach(function(o){ top += o.sat.length; say[o.b.d][0] += o.sat.length; say[o.b.d][1]++; }); });

    function isik(t, q){
      t = String(t == null ? '' : t); if(!q) return esc(t);
      var k = kucuk(t); if(k.length !== t.length) return esc(t);
      var o = '', i = 0, j; while((j = k.indexOf(q, i)) >= 0){ o += esc(t.slice(i, j)) + '<mark class="krk-isik">' + esc(t.slice(j, j + q.length)) + '</mark>'; i = j + q.length; }
      return o + esc(t.slice(i));
    }
    function yasakEs(q){ var r = {}; Object.keys(K.YASAK).forEach(function(k){ var w = K.YASAK[k].filter(function(x){ return !q || kucuk(x).indexOf(q) >= 0; }); if(w.length) r[k] = w; }); return r; }
    /* süzgeç + arama sonrası görünen bloklar ve satır sıraları */
    function gorunur(x, q){
      return x.blok.map(function(o){
        if(S.d && o.b.d !== S.d) return null;
        var idx = []; o.sat.forEach(function(s, j){ if(!q || o.ad.indexOf(q) >= 0 || s.m.indexOf(q) >= 0) idx.push(j); });
        var ek = CIP[o.b.ad] === 'yasak' && q && Object.keys(yasakEs(q)).length;
        return idx.length || ek ? { o: o, idx: idx } : null;
      }).filter(Boolean);
    }
    function sayi(n){ return Number(n).toLocaleString('tr-TR'); }
    function aralik(a){ if(!a) return '<span class="krk-bos">—</span>'; return a[0] === a[1] ? (a[0] ? sayi(a[0]) : '<span class="krk-bos">Yok</span>') : sayi(a[0]) + '–' + sayi(a[1]); }
    function varyok(v, evet, yasak){ return v ? '<span class="krk-var">' + I('fa-solid fa-check') + (evet || 'Var') + '</span>' : yasak ? '<span class="krk-yok">' + I('fa-solid fa-xmark') + 'Yasak</span>' : '<span class="krk-bos">Yok</span>'; }
    function bas(id, ad, sf, sag){ return '<div class="pc-head"><h2 class="pc-title">' + esc(ad) + '</h2><span class="krk-meta">' + (sf ? '<span class="krk-sf">s. ' + esc(sf) + '</span>' : '') + sag + '</span></div>'; }
    function durum(d){ var x = DUR[d]; return '<span class="pstat ' + x[0] + '">' + x[1] + '</span>'; }

    /* mecra karşılaştırması: satır SINIR alanı, sütun mecra; telefonda mecra mecra kart */
    function karsilastir(){
      var ks = Object.keys(K.SINIR), mecB = {}; M.forEach(function(x){ x.blok.forEach(function(o){ mecB[o.b.ad] = o.b; }); });
      var R = [
        ['Karakter sınırı', function(L){ return sayi(L.metin); }],
        ['Hedef uzunluk', function(L){ return aralik(L.hedef); }],
        ['Hashtag', function(L){ return aralik(L.hashtag); }],
        ['Emoji', function(L){ return aralik(L.emoji); }],
        ['Link', function(L){ return varyok(L.link, '', true); }],
        ['#dadagastro', function(L){ return varyok(L.etiket, 'Zorunlu'); }],
        ['Başlık sınırı', function(L){ return L.baslik ? sayi(L.baslik) : '<span class="krk-bos">—</span>'; }],
        ['Gönderi ekranı', function(L){ var b = mecB[L.ad]; return b ? (b.d === 'denetim' ? '<span class="pstat ok">Denetleniyor</span>' : '<span class="pstat wait">Henüz yok</span>') : '—'; }]
      ];
      var mec = function(k){ var L = K.SINIR[k]; return '<span class="mt-mecler krk-mec">' + I(MEC_IK[k] || 'fa-solid fa-share-nodes') + esc(L.ad) + '</span>'; };
      var tab = '<div class="ptable-wrap krk-kars-tablo"><table class="ptable"><colgroup><col class="krk-k-ilk">' + ks.map(function(){ return '<col>'; }).join('') + '</colgroup><thead><tr><th>Kural</th>' + ks.map(function(k){ return '<th>' + mec(k) + '<small>s. ' + esc(SAYFA[K.SINIR[k].ad] || '') + '</small></th>'; }).join('') + '</tr></thead><tbody data-v2s="1">'
        + R.map(function(r){ return '<tr><td>' + esc(r[0]) + '</td>' + ks.map(function(k){ return '<td>' + r[1](K.SINIR[k]) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
      var kart = '<div class="krk-kars-kart">' + ks.map(function(k){ return '<div class="krk-mk"><div class="krk-mk-bas">' + mec(k) + '<small>s. ' + esc(SAYFA[K.SINIR[k].ad] || '') + '</small></div><dl>' + R.map(function(r){ return '<dt>' + esc(r[0]) + '</dt><dd>' + r[1](K.SINIR[k]) + '</dd>'; }).join('') + '</dl></div>'; }).join('') + '</div>';
      return '<section class="pnl-card krk-blok krk-kars" id="krb-kars">' + bas('kars', 'Mecra karşılaştırması', '9–16', '<span class="krk-say">' + ks.length + ' mecra</span>') + tab + kart
        + '<p class="kr-not">' + I('fa-solid fa-circle-info') + '<span>Gönderi ekranındaki canlı denetimin kullandığı sınırlar; her mecranın bütün kuralları aşağıdaki kartlarda.</span></p></section>';
    }
    /* etiket (chip) satırı: hashtag'ler etiket, aradaki metin olduğu gibi */
    function etiketler(t, q){
      return String(t).split(/(#[\p{L}\d_]+)/u).map(function(p){
        if(!p) return ''; if(p.charAt(0) === '#') return '<span class="kb-cip krk-cip">' + isik(p, q) + '</span>';
        var z = p.trim(); if(!z || /^[,;]+$/.test(z)) return ''; return '<span class="krk-cip-ek">' + isik(z, q) + '</span>';
      }).join('');
    }
    function blokHtml(v, q){
      var o = v.o, b = o.b, tur = CIP[b.ad], sf = S.sf[o.key] || 1, n = v.idx.length, g = '';
      var sag = '<span class="krk-say">' + (q ? n + ' / ' + o.sat.length + ' kural' : o.sat.length + ' kural') + '</span>' + durum(b.d);
      g += '<section class="pnl-card krk-blok" id="krb-' + o.key + '" data-krb="' + o.key + '">' + bas(o.key, b.ad, SAYFA[b.ad], sag);
      if(tur === 'etiket'){
        g += '<div class="krk-cip-liste"><div class="krk-cip-bas"><span>' + esc(b.bas[0]) + '</span><span>' + esc(b.bas[1]) + '</span></div>'
          + v.idx.map(function(j){ var s = o.sat[j].h; return '<div class="krk-cip-satir" data-kr-sat><div class="krk-cip-ad">' + isik(s[0], q) + '</div><div class="krk-cip-deger">' + etiketler(s[1], q) + '</div></div>'; }).join('') + '</div>';
      } else if(tur === 'yasak'){
        var Y = yasakEs(q);
        g += '<div class="krk-cip-liste">' + (n ? '<div class="krk-cip-satir"><div class="krk-cip-ad">Yayında yapılmaz<small>' + n + ' kural</small></div><div class="krk-cip-deger">'
          + v.idx.map(function(j){ return '<span class="kb-cip krk-cip is-yasak" data-kr-sat>' + I('fa-solid fa-ban') + '<span>' + isik(o.sat[j].h[1], q) + '</span></span>'; }).join('') + '</div></div>' : '')
          + (Object.keys(Y).length ? '<div class="krk-cip-alt">' + I('fa-solid fa-clipboard-check') + 'Canlı denetimin yakaladığı ifadeler</div>'
          + Object.keys(Y).map(function(k){ var a = YASAK_AD[k] || [k, '']; return '<div class="krk-cip-satir"><div class="krk-cip-ad">' + esc(a[0]) + (a[1] ? '<small>s. ' + a[1] + '</small>' : '') + '</div><div class="krk-cip-deger">' + Y[k].map(function(w){ return '<span class="kb-cip krk-cip is-yasak">' + isik(w, q) + '</span>'; }).join('') + '</div></div>'; }).join('') : '') + '</div>';
      } else {
        var liste = b.tur !== 'tablo', bh = liste ? ['#', 'Kural'] : b.bas, ilk = liste ? 'krk-k-no' : bh.length >= 4 ? 'krk-k-dar' : 'krk-k-ilk';
        g += '<div class="ptable-wrap"><table class="ptable krk-tablo' + (liste ? ' is-liste' : '') + (bh.length >= 3 ? ' is-cok' : '') + '"><colgroup><col class="' + ilk + '">' + bh.slice(1).map(function(){ return '<col>'; }).join('') + '<col class="krk-k-ac"></colgroup><thead><tr>'
          + bh.map(function(h){ return '<th>' + esc(h) + '</th>'; }).join('') + '<th><span class="sr-only">Aç</span></th></tr></thead><tbody data-v2s="1">'
          + v.idx.map(function(j, x){ var r = o.sat[j], ac = q ? r.m.indexOf(q) >= 0 : S.acik[o.key + ':' + j];
              return '<tr data-kr-sat data-kr-r="' + o.key + ':' + j + '" class="' + (ac ? 'is-acik' : '') + (x < (sf - 1) * BOY || x >= sf * BOY ? ' v2-gizli' : '') + '">' + r.h.map(function(c, i){ return '<td data-th="' + esc(bh[i]) + '"><div class="krk-h">' + isik(c, q) + '</div></td>'; }).join('')
                + '<td class="krk-ac"><button type="button" class="ia-btn" aria-label="Satırı aç" aria-expanded="' + (ac ? 'true' : 'false') + '">' + I('fa-solid fa-chevron-down') + '</button></td></tr>'; }).join('')
          + '</tbody></table></div><div class="krk-sayfa">' + (window.V2Sayfa ? window.V2Sayfa(n, BOY, sf) : '') + '</div>';
      }
      if(b.not) g += '<p class="kr-not">' + I('fa-solid fa-circle-info') + '<span>' + isik(b.not, '') + '</span></p>';
      return g + '</section>';
    }
    function ozet(){
      var t = [['', top, 'Toplam kural', M.reduce(function(a, x){ return a + x.blok.length; }, 0) + ' bölüm', 'Toplam']].concat(['denetim', 'veri', 'yok'].map(function(d){ return [d, say[d][0], DURAD[d][1], say[d][1] + ' bölüm', DURAD[d][0]]; }));
      document.getElementById('krOzet').innerHTML = t.map(function(x){ return '<button type="button" class="krk-oz' + (S.d === x[0] ? ' is-on' : '') + '" data-kr-d="' + x[0] + '" aria-pressed="' + (S.d === x[0]) + '" title="' + (x[0] ? 'Yalnız bu durumdaki bölümleri göster' : esc(K.kaynak)) + ' · ' + x[3] + '"><b>' + x[1] + '</b><span class="krk-oz-uzun">' + esc(x[2]) + '</span><span class="krk-oz-kisa">' + esc(x[4]) + '</span></button>'; }).join('');
    }
    function olc(){
      kok.querySelectorAll('tr[data-kr-sat]:not(.v2-gizli)').forEach(function(tr){
        var a = tr.classList.contains('is-acik'); if(a) tr.classList.remove('is-acik');
        var u = Array.prototype.some.call(tr.querySelectorAll('.krk-h'), function(h){ return h.scrollHeight > h.clientHeight + 1; });
        if(a) tr.classList.add('is-acik'); tr.classList.toggle('is-uzun', u);
      });
    }
    function ciz(atla){
      var q = kucuk(S.q).trim(), V = {}, cnt = {};
      M.forEach(function(x){ V[x.g.id] = gorunur(x, q); cnt[x.g.id] = V[x.g.id].reduce(function(a, v){ return a + v.idx.length; }, 0); });
      if(atla && q && !V[S.g].length){ var ilk = M.filter(function(x){ return V[x.g.id].length; })[0]; if(ilk) S.g = ilk.g.id; }
      document.getElementById('krSek').innerHTML = M.map(function(x){ var id = x.g.id; return '<button type="button" role="tab" aria-selected="' + (id === S.g) + '" class="chip' + (id === S.g ? ' is-on' : '') + (!V[id].length ? ' is-bos' : '') + '" data-kr-g="' + id + '">' + I(x.g.ikon) + esc(x.g.ad) + '<span class="ch-cnt">' + cnt[id] + '</span></button>'; }).join('');
      ozet(); var sek = document.getElementById('krSek'), on = sek.querySelector('.is-on'); if(on && (on.offsetLeft < sek.scrollLeft || on.offsetLeft + on.offsetWidth > sek.scrollLeft + sek.clientWidth)) sek.scrollLeft = on.offsetLeft - 16;
      var L = V[S.g], kars = S.g === 'mecra' && !q && !S.d, ic = L.map(function(v){ return '<button type="button" data-kr-ic="krb-' + v.o.key + '"><span>' + esc(v.o.b.ad) + '</span><small>' + v.idx.length + '</small></button>'; });
      var h = L.length ? (kars ? karsilastir() : '') + '<div class="krk-duzen' + (ic.length >= 4 ? ' has-ic' : '') + '">' + (ic.length >= 4 ? '<nav class="krk-ic" aria-label="Bu sekmedeki bölümler"><b>İçindekiler</b>' + ic.join('') + '</nav>' : '') + '<div class="krk-govde">' + L.map(function(v){ return blokHtml(v, q); }).join('') + '</div></div>'
        : '<section class="pnl-card"><div class="pnl-empty"><div class="pe-ico">' + I('fa-solid fa-magnifying-glass') + '</div><h2>' + (q ? 'Bu aramaya uyan kural yok' : 'Bu süzgece uyan kural yok') + '</h2><p>' + (q ? 'Başka bir kelime deneyin ya da aramayı temizleyin.' : 'Bu sekmede seçili durumda bölüm yok; başka sekmeye geçin ya da süzgeci kaldırın.') + '</p><button type="button" class="btn btn-ghost btn-sm" data-kr-temizle>' + I('fa-solid fa-xmark') + 'Aramayı ve süzgeci temizle</button></div></section>';
      kok.innerHTML = h; olc();
    }
    /* scrollIntoView kabuktaki taşması gizli kapları da kaydırıyor; yalnız pencere kaydırılır */
    function kaydir(el, nasil){ var bar = document.querySelector('.krk-sekbar'), ust = (document.querySelector('.pnl-top') || {}).offsetHeight || 64; window.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + window.scrollY - ust - (bar ? bar.offsetHeight : 0) - 12), behavior: nasil }); }
    function basaDon(){ var c = document.getElementById('krSekCapa'); if(!c) return; var top = document.querySelector('.pnl-top'), y = c.getBoundingClientRect().top - (top ? top.offsetHeight : 64); if(y < 0) window.scrollTo({ top: window.scrollY + y, behavior: 'instant' }); }
    document.addEventListener('click', function(e){
      var t = e.target; if(!t.closest || !t.closest('main')) return;
      var b = t.closest('[data-kr-g]'); if(b){ S.g = b.getAttribute('data-kr-g'); ciz(); basaDon(); return; }
      var d = t.closest('[data-kr-d]'); if(d){ var v = d.getAttribute('data-kr-d'); S.d = S.d === v ? '' : v; ciz(); return; }
      if(t.closest('[data-kr-temizle]')){ S.q = ''; S.d = ''; var a = document.getElementById('krAra'); if(a) a.value = ''; ciz(); return; }
      var ic = t.closest('[data-kr-ic]'); if(ic){ var hedef = document.getElementById(ic.getAttribute('data-kr-ic')); if(hedef) kaydir(hedef, 'smooth'); return; }
      var sy = t.closest('.krk-blok [data-v2-s]'); if(sy){ if(sy.disabled) return; var bl = sy.closest('[data-krb]'), key = bl.getAttribute('data-krb'); S.sf[key] = +sy.getAttribute('data-v2-s'); ciz(); var y = document.getElementById('krb-' + key); if(y && y.getBoundingClientRect().top < 0) kaydir(y, 'instant'); return; }
      var tr = t.closest('#krKok tr.is-uzun'); if(tr && !t.closest('a')){ var k = tr.getAttribute('data-kr-r'), ac = !tr.classList.contains('is-acik'); tr.classList.toggle('is-acik', ac); S.acik[k] = ac; var bt = tr.querySelector('.krk-ac .ia-btn'); if(bt) bt.setAttribute('aria-expanded', ac ? 'true' : 'false'); }
    });
    var ara = document.getElementById('krAra'), zam; if(ara) ara.addEventListener('input', function(){ clearTimeout(zam); zam = setTimeout(function(){ S.q = ara.value; S.sf = {}; ciz(true); }, 120); });
    var rz; window.addEventListener('resize', function(){ clearTimeout(rz); rz = setTimeout(olc, 150); });
    /* sekme çubuğu yapışınca alt çizgi; içindekilerde görünen bölüm işaretlenir */
    var capa = document.getElementById('krSekCapa'), bar = document.querySelector('.krk-sekbar');
    if(capa && bar && window.IntersectionObserver) new IntersectionObserver(function(en){ bar.classList.toggle('is-yapisik', !en[0].isIntersecting && en[0].boundingClientRect.top < 0); }, { rootMargin: '-65px 0px 0px 0px' }).observe(capa);
    var cr; window.addEventListener('scroll', function(){ if(cr) return; cr = requestAnimationFrame(function(){ cr = 0; var bs = kok.querySelectorAll('.krk-govde > .krk-blok'), on = null; bs.forEach(function(s){ if(s.getBoundingClientRect().top < 200) on = s.id; }); if(!on && bs[0]) on = bs[0].id; kok.querySelectorAll('[data-kr-ic]').forEach(function(x){ x.classList.toggle('is-on', x.getAttribute('data-kr-ic') === on); }); }); }, { passive: true });
    var kay = document.getElementById('krKaynak'); if(kay) kay.textContent = K.kaynak;
    ciz(); window.dispatchEvent(new Event('scroll'));
  }

  /* ---------- Gönderi ekranı: canlı kural denetimi ---------- */
  function denetim(){
    var oz = document.querySelector('[data-sosyal-onizle]'), ta = document.querySelector('main textarea'); if(!oz || !ta) return;
    var kutu = document.createElement('div'); kutu.id = 'krDenetim'; kutu.className = 'kr-denetim';
    var yer = ta.closest('.kb-editor, .frow') || ta; (yer.parentNode).insertBefore(kutu, yer.nextSibling);
    function mecra(){ var m = (oz.className.match(/\bp-([a-z-]+)/) || [])[1] || 'x'; return m.replace('instagram-reels', 'instagram').replace('youtube-shorts', 'youtube'); }
    function bak(){
      var pl = mecra(), L = K.SINIR[pl], t = ta.value || '', son = [], kilit = false;
      if(!L){ kutu.innerHTML = '<div class="kr-d-bas">' + I('fa-solid fa-clipboard-check') + 'Kural denetimi<small>Bu mecra içerik durumları dokümanında yok</small></div>'; return; }
      var etiket = t.match(/#[\p{L}\d_]+/gu) || [], emoji = t.match(/\p{Extended_Pictographic}/gu) || [], kucuk = t.toLocaleLowerCase('tr');
      var link = /(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|co|tr|app)(\/|\b))/i.test(t);
      function ekle(tur, m){ son.push([tur, m]); if(tur === 'hata') kilit = true; }
      ekle(t.length > L.metin ? 'hata' : 'ok', 'Uzunluk ' + t.length + ' / ' + L.metin + (t.length > L.metin ? ' · sınır aşıldı' : '') + (L.hedef ? ' · hedef ' + L.hedef[0] + '–' + L.hedef[1] : ''));
      if(!L.link) ekle(link ? 'hata' : 'ok', link ? L.ad + ' metninde link olmaz' + (pl === 'x' ? '; uygulamaya adla yönlendirin' : '; "profildeki bağlantıda" yazın') : 'Link yok');
      if(pl === 'instagram' && etiket.length > 5) ekle('hata', 'Hashtag ' + etiket.length + ' · Instagram\'da en fazla 5');
      else ekle(etiket.length < L.hashtag[0] || etiket.length > L.hashtag[1] ? 'uyari' : 'ok', 'Hashtag ' + etiket.length + ' · beklenen ' + (L.hashtag[0] === L.hashtag[1] ? L.hashtag[0] : L.hashtag[0] + '–' + L.hashtag[1]));
      if(L.etiket) ekle(kucuk.indexOf('#dadagastro') >= 0 ? 'ok' : 'uyari', kucuk.indexOf('#dadagastro') >= 0 ? '#dadagastro var' : '#dadagastro eksik');
      ekle(emoji.length < L.emoji[0] || emoji.length > L.emoji[1] ? 'uyari' : 'ok', 'Emoji ' + emoji.length + ' · beklenen ' + (L.emoji[0] === L.emoji[1] ? L.emoji[0] : L.emoji[0] + '–' + L.emoji[1]));
      var yas = []; Object.keys(K.YASAK).forEach(function(k){ K.YASAK[k].forEach(function(w){ if(kucuk.indexOf(w) >= 0) yas.push(w); }); });
      ekle(yas.length ? 'uyari' : 'ok', yas.length ? 'Yasak ifade: ' + yas.join(', ') : 'Yasak ifade yok');
      var unlem = (t.match(/!/g) || []).length; if(unlem > 1) ekle('uyari', 'Ünlem ' + unlem + ' · mesaj başına en fazla 1');
      if(/…|\.\.\./.test(t)) ekle('uyari', 'Üç nokta kullanılmaz');
      var duz = t.replace(/#[\p{L}\d_]+/gu, ''); if(/DadaGastro|dada gastro|DADA GASTRO/.test(duz)) ekle('uyari', 'Marka adı "Dada Gastro" yazılır');
      var buyuk = etiket.filter(function(h){ return h !== h.toLocaleLowerCase('tr'); }); if(buyuk.length) ekle('uyari', 'Hashtag küçük harfle yazılır: ' + buyuk.join(' '));
      var hata = son.filter(function(s){ return s[0] === 'hata'; }).length, uy = son.filter(function(s){ return s[0] === 'uyari'; }).length;
      var IK = { ok: 'fa-solid fa-circle-check', uyari: 'fa-solid fa-triangle-exclamation', hata: 'fa-solid fa-circle-xmark' };
      kutu.innerHTML = '<div class="kr-d-bas">' + I('fa-solid fa-clipboard-check') + 'Kural denetimi · ' + esc(L.ad) + '<small>' + (hata ? hata + ' ihlal · yayın kilitli' : uy ? uy + ' uyarı' : 'hepsi uygun') + '</small><a href="kurallar.html" class="kr-d-bag">Kural Kitabı' + I('fa-solid fa-arrow-right') + '</a></div><div class="kr-d-liste">' + son.map(function(s){ return '<span class="kr-d-' + s[0] + '">' + I(IK[s[0]]) + esc(s[1]) + '</span>'; }).join('') + '</div>';
      document.querySelectorAll('.kb-kaydet .btn-acc, .kb-kaydet [data-mt-yayin]').forEach(function(b){ b.disabled = kilit; b.classList.toggle('is-kilit', kilit); b.title = kilit ? 'Kural ihlali var: önce metni düzeltin' : ''; });
    }
    ta.addEventListener('input', bak); document.addEventListener('click', function(){ setTimeout(bak, 120); });
    new MutationObserver(function(){ setTimeout(bak, 60); }).observe(oz, { attributes: true, attributeFilter: ['class'] });
    bak();
  }
  function bas(){ kitap(); denetim(); }
  if(document.readyState === 'complete') setTimeout(bas, 150); else window.addEventListener('load', function(){ setTimeout(bas, 150); });
})();
