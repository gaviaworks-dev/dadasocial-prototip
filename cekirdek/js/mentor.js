/* Dada Mentor · ortak davranış: modül seçici, prototip kullanıcısı, modül yetkisi, dinamik çekmece, gönderi ekranı.
   Kurallar: her şey bir modüle aittir · kullanıcı yalnız yetkili modülleri görür · düğmeler gereken yetki seviyesini taşır (data-mt-yetki) ·
   her kayıt işlemi denetim izine yazılır. */
(function(){
  var M = window.MENTOR, T = window.MT; if(!M || !T) return;
  var MOD = T.MOD;
  var SEV = {}; M.seviye.forEach(function(s){ SEV[s[0]] = s[1]; });
  var BAS = window.MENTOR_BASLANGIC || [];
  var m = MOD[T.mod];
  var esc = function(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var I = function(c){ return '<i class="' + c + '" aria-hidden="true"></i>'; };
  var bildir = function(t, tur, geri){ if(window.kbBildir) window.kbBildir(t, geri || null, tur); };
  var GOR = '../../veri/gorsel/';
  var PL = {}; ((window.PANEL || {}).sosyal_platformlar || []).forEach(function(p){ PL[p.id] = p; });
  function pik(id){ return (PL[id] && PL[id].ikon) || 'fa-solid fa-share-nodes'; }
  function pad(id){ return (PL[id] && PL[id].ad) || id; }
  function zincir(x){ var z = [x]; while(x.ust && MOD[x.ust]){ x = MOD[x.ust]; z.unshift(x); } return z; }
  function derinlik(x){ return zincir(x).length - 1; }
  T.zincir = zincir; T.esc = esc; T.I = I; T.bildir = bildir; T.pik = pik; T.pad = pad; T.PL = PL; T.SEV = SEV;

  /* ---------- modül logosu: veride görsel yolu (x.logo, proje köküne göre) ya da yüklenen görsel (data:) ----------
     Karo = div + background-image + cover + center. Logosu olmayan modülde ad baş harfli nötr karo.
     Gastro Kids: x.logoYazi === 'kids' iken markanın "kids" yazı karosu (V2-KIDS… blokları, .fa-children işaretiyle). */
  var KOK = (function(){ try{ return new URL('../../', document.currentScript.src).href; }catch(e){ return '../../'; } })();
  T.logo = function(x){ var l = x && x.logo; if(!l) return ''; return /^(data:|https?:|blob:)/.test(l) ? l : KOK + l; };
  T.basHarf = function(ad){ var k = String(ad || '').trim().split(/\s+/).filter(Boolean); if(k.length > 1 && /^dada$/i.test(k[0])) k.shift(); return (k[0] || '?').charAt(0).toLocaleUpperCase('tr') + (k[1] ? k[1].charAt(0).toLocaleUpperCase('tr') : ''); };
  T.karo = function(x, sinif, ek){
    var c = 'mt-tile mt-logo' + (sinif ? ' ' + sinif : ''), u = T.logo(x); ek = ek ? ' ' + ek : '';
    if(x && x.logoYazi === 'kids' && !x.logo) return '<span class="' + c + '"' + ek + '><i class="mt-lg-i fa-children" hidden aria-hidden="true"></i></span>';
    if(u) return '<span class="' + c + '" style="background-image:url(\'' + esc(u) + '\')"' + ek + '></span>';
    return '<span class="' + c + ' mt-logo-yok"' + ek + '><b>' + esc(T.basHarf(x && x.ad)) + '</b></span>';
  };
  /* uyumluluk köprüsü: bu dosyanın dışında karoyu hâlâ I(x.ikon) ile çizen ekranlar (Yayın Akışı rozeti, yetki matrisi) için.
     x.ikon artık veri değil, sayılmayan (kaydedilmeyen) bir sınıf adıdır; karo görseli aşağıdaki üretilmiş stilden, yani yine x.logo'dan gelir. */
  T.logoKopru = function(){
    var css = '';
    M.moduller.forEach(function(x){
      Object.defineProperty(x, 'ikon', { configurable: true, enumerable: false, get: function(){ return 'mt-lg-i mt-lg-' + x.id + (x.logoYazi === 'kids' && !x.logo ? ' fa-children' : ''); }, set: function(){} });
      if(x.logoYazi === 'kids' && !x.logo) return;
      var s = '.mt-tile:has(>.mt-lg-' + x.id + ')', u = T.logo(x);
      css += u ? s + '{background:#EEEDEA url("' + u.replace(/["\\\n]/g, '') + '") center/cover no-repeat!important}'
        : s + '{background:#EEEDEA!important;color:#4A4741!important}' + s + '::after{content:"' + T.basHarf(x.ad).replace(/["\\]/g, '') + '";font-weight:800;font-size:.8em}';
    });
    var st = document.getElementById('mtLogoStil'); if(!st){ st = document.createElement('style'); st.id = 'mtLogoStil'; document.head.appendChild(st); }
    st.textContent = css;
  };
  T.logoKopru();

  /* ---------- dinamik çekmece: MT.ac(başlık, alt, gövde, altCubuk) ---------- */
  T.ac = function(baslik, alt, govde, cubuk){
    var t = document.getElementById('mtDinamik');
    if(!t){ t = document.createElement('template'); t.id = 'mtDinamik'; document.body.appendChild(t); }
    t.setAttribute('data-baslik', baslik); t.setAttribute('data-alt', alt || '');
    t.innerHTML = govde + (cubuk ? '<div class="kb-kap-alt-cubuk">' + cubuk + '</div>' : '');
    if(window.kbAc) window.kbAc('mtDinamik', 'cekmece'); setTimeout(function(){ yetki(); }, 20);
  };
  T.kapat = function(){ if(window.kbKapat) window.kbKapat(); };
  T.deger = function(id){ var el = document.getElementById(id); if(!el) return ''; if(el.classList.contains('kb-secim')) return el.dataset.deger || ''; if(el.type === 'checkbox') return el.checked; return (el.value || '').trim(); };
  T.secimHtml = function(id, etk, secenekler, secili, bos){
    var s = secenekler.filter(function(x){ return x[0] === secili; })[0];
    return '<div class="kb-secim' + (s ? ' is-dolu' : '') + '" id="' + id + '" data-deger="' + esc(s ? s[0] : '') + '" data-bos="' + esc(bos || 'Seçin') + '"><button type="button" class="kb-secim-btn" data-acilir="' + id + 'M" aria-expanded="false" aria-haspopup="listbox"><span class="ks-etk">' + etk + ':</span><span class="ks-deger">' + esc(s ? s[1] : (bos || 'Seçin')) + '</span>' + I('fa-solid fa-chevron-down') + '</button>'
      + '<div class="pnl-menu kb-secim-menu" id="' + id + 'M">' + (secenekler.length > 7 ? '<div class="kb-secim-ara"><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i><input type="search" placeholder="Ara" aria-label="Seçeneklerde ara"></div>' : '') + '<div class="kb-secim-liste" role="listbox">' + secenekler.map(function(x){ return '<button type="button" data-deger="' + esc(x[0]) + '" data-ad="' + esc(x[1]) + '"' + (x[0] === secili ? ' class="is-sec"' : '') + '>' + (x[2] ? I(x[2]) : '') + esc(x[1]) + '</button>'; }).join('') + '</div></div></div>';
  };
  T.hata = function(id, metin){ var el = document.getElementById(id); bildir(metin, 'hata'); if(el){ el.classList.add('is-hata'); try{ el.focus(); }catch(e){} setTimeout(function(){ el.classList.remove('is-hata'); }, 2400); } return false; };
  T.anahtar = function(id, etk, alt, acik){ return '<div class="toggle-row"><span>' + etk + (alt ? '<small>' + alt + '</small>' : '') + '</span><label class="toggle"><input type="checkbox" id="' + id + '"' + (acik ? ' checked' : '') + ' aria-label="' + esc(etk.replace(/<[^>]+>/g, '')) + '"><span class="toggle-track"></span><span class="toggle-thumb"></span></label></div>'; };
  T.alan = function(id, etk, deger, ek){ ek = ek || {}; return '<div class="frow"><label for="' + id + '">' + etk + (ek.zorunlu ? ' <span class="kb-zorunlu" aria-hidden="true">*</span>' : '') + '</label><input class="finput" id="' + id + '" value="' + esc(deger || '') + '"' + (ek.yer ? ' placeholder="' + esc(ek.yer) + '"' : '') + (ek.tip ? ' type="' + ek.tip + '"' : '') + (ek.sayi ? ' inputmode="numeric"' : '') + '>' + (ek.ipucu ? '<span class="fhint">' + ek.ipucu + '</span>' : '') + '</div>'; };

  /* ---------- sayaçlar (her sayfada güncel veriden) ---------- */
  T.sayac = function(mid){
    var mm = MOD[mid] || m, h = 0; Object.keys(mm.hesaplar).forEach(function(pl){ mm.hesaplar[pl].forEach(function(x){ if(x.durum === 'hata') h++; }); });
    var yd = (T.V.yorum.durum || {});
    return { akis: M.akis.filter(function(a){ return a.mod === mid && (a.durum === 'hata' || a.durum === 'bekletiliyor'); }).length,
      yorum: (M.yorumlar || []).filter(function(y){ var d = yd[y.id] || y.durum; return y.mod === mid && (d === 'bekleyen' || d === 'yanit'); }).length, saglik: h };
  };

  /* ---------- üst bar ---------- */
  function modulMenu(){
    var mn = document.getElementById('modulMenu'); if(!mn) return;
    var h = '<div class="pmenu-head"><b>Modül</b><span>' + T.izinli.length + ' modüle erişiminiz var · yalnız seçili modülün hesapları, kalıpları ve kuyruğu görünür</span></div><div class="mt-agac">';
    var sirali = []; (function ekle(ust){ M.moduller.filter(function(x){ return (x.ust || null) === ust; }).forEach(function(x){ sirali.push(x); ekle(x.id); }); })(null);
    sirali.forEach(function(x){
      if(T.izinli.indexOf(x.id) === -1) return;
      h += '<button type="button" role="menuitem" class="mt-mod-oge d' + Math.min(derinlik(x), 2) + (x.id === T.mod ? ' is-sec' : '') + '" data-modul-sec="' + x.id + '"' + (x.id === T.mod ? ' aria-current="true"' : '') + '>'
        + T.karo(x, 'k-sm') + '<span class="mt-mod-ad"><b>' + esc(x.ad) + '</b><small>' + (x.ust ? esc(MOD[x.ust].ad) + ' altında · ' : 'Ana çatı · ') + esc(SEV[T.kisi.yetki[x.id]]) + '</small></span>'
        + (x.id === T.mod ? I('fa-solid fa-check mt-mod-tik') : '') + '</button>';
    });
    mn.innerHTML = h + '</div>' + (T.kisi.admin ? '<div class="pmenu-div"></div><a href="moduller.html" class="mt-mod-yonet">' + I('fa-solid fa-sitemap') + 'Modülleri Yönet</a>' : '');
  }
  function kisiMenu(){
    var mn = document.getElementById('kisiMenu'); if(!mn) return;
    mn.innerHTML = '<div class="pmenu-head"><b>Prototip kullanıcı değiştirici</b><span>Seçilen kişi yalnız yetkili olduğu modülleri görür</span></div>'
      + M.personel.filter(function(p){ return p.aktif !== false; }).map(function(p){ var n = M.moduller.filter(function(x){ return (p.yetki[x.id] || 'yok') !== 'yok'; });
        return '<button type="button" role="menuitem" data-mt-kisi="' + p.id + '"' + (p.id === T.kisi.id ? ' class="is-sec"' : '') + '><span class="kb-ava k-sm">' + esc(p.bh) + '</span><span class="mt-mod-ad"><b>' + esc(p.ad) + '</b><small>' + esc(p.unvan) + ' · ' + (n.length === M.moduller.length ? 'bütün modüller' : n.length ? n.map(function(x){ return x.ad.replace('Dada ', ''); }).join(', ') : 'modül yok') + '</small></span></button>'; }).join('')
      + '<div class="pmenu-div"></div><button type="button" role="menuitem" class="danger" data-mt-sifirla>' + I('fa-solid fa-rotate-left') + 'Prototip verisini sıfırla</button>';
  }
  function baglam(){
    var z = zincir(m);
    document.querySelectorAll('[data-modul-ad]').forEach(function(el){ el.textContent = m.ad; });
    document.querySelectorAll('[data-modul-iz]').forEach(function(el){ el.textContent = z.length > 1 ? z.slice(0, -1).map(function(x){ return x.ad; }).join(' › ') : 'Ana çatı'; });
    document.querySelectorAll('[data-modul-ikon]').forEach(function(el){ var t = el.closest('.mt-tile'); if(t) t.setAttribute('data-modul-karo', ''); });
    document.querySelectorAll('[data-modul-karo]').forEach(function(el){ el.outerHTML = T.karo(m, '', 'data-modul-karo'); });
    document.querySelectorAll('[data-mt-kisi-ad]').forEach(function(el){ el.textContent = T.kisi.ad; });
    document.querySelectorAll('[data-mt-iz]').forEach(function(el){
      el.innerHTML = '<span class="mt-iz-yol">' /* logo yok: seçili marka üst çubuktaki seçicide zaten görünüyor */ + z.map(function(x, i){ return i === z.length - 1 ? '<b>' + esc(x.ad) + '</b>' : '<span>' + esc(x.ad) + '</span>' + I('fa-solid fa-chevron-right'); }).join('') + '</span>'
        + '<span class="mt-sev s-' + T.seviye + '" title="' + esc(M.seviye_ack[T.seviye]) + '">' + I('fa-solid fa-key') + esc(SEV[T.seviye]) + '</span>';
    });
    T.menuSay();
    document.querySelectorAll('[data-mt-admin]').forEach(function(a){ a.hidden = !T.kisi.admin; });
  }
  T.menuSay = function(){ var say = T.sayac(m.id);
    document.querySelectorAll('[data-mt-say]').forEach(function(a){ var n = say[a.getAttribute('data-mt-say')] || 0; var c = a.querySelector('.pl-cnt'); if(c) c.remove(); if(n){ var s = document.createElement('span'); s.className = 'pl-cnt'; s.textContent = n; a.appendChild(s); } }); };

  /* ---------- yetki ---------- */
  function yetki(kok){
    (kok || document).querySelectorAll('[data-mt-yetki]').forEach(function(el){
      var g = el.getAttribute('data-mt-yetki'); if(T.yeter(g) || el.classList.contains('mt-kilitli')) return;
      var not = 'Yetkiniz yok: bu işlem için bu modülde “' + SEV[g] + '” gerekir (sizde “' + SEV[T.seviye] + '”)';
      el.classList.add('is-pasif', 'mt-kilitli'); el.setAttribute('aria-disabled', 'true'); el.title = not; el.setAttribute('data-mt-kilit-not', not);
      if(el.tagName === 'INPUT') el.disabled = true; else if(el.tagName !== 'BUTTON'){ el.removeAttribute('href'); el.setAttribute('tabindex', '-1'); }
    });
    var bant = document.querySelector('[data-mt-yetki-bant]');
    if(bant && !T.yeter('yayinlar')){ bant.hidden = false; bant.querySelector('[data-mt-yetki-metin]').innerHTML = T.yeter('hazirlar')
      ? '<b>Bu modülde “Hazırlar” yetkiniz var.</b> Taslak hazırlayıp kaydedebilirsiniz; onaylayıp yayınlamak için “Yayınlar” yetkisi gerekir.'
      : '<b>Bu modülde yalnız “Görür” yetkiniz var.</b> İnceleyebilirsiniz; hazırlamak ya da yayınlamak için yöneticinizden yetki isteyin.'; }
  }
  T.yetki = yetki;

  /* ---------- gönderi ekranı ---------- */
  var durumK = { k: 0, p: 0, a: 0 };
  if(T.D.kalip){ var kp_ = String(T.D.kalip).split('-'); durumK.k = +kp_[0] || 0; durumK.p = +kp_[1] || 0; T.kaydet({ kalip: null }); }
  function secimK(id, etiket, secenekler, secili){ return T.secimHtml('mt' + id, etiket, secenekler.map(function(s){ return [s, s]; }), secili); }
  function aktifKalip(){ var K = m.konseptler[durumK.k] || m.konseptler[0]; if(!K) return null; var kp = K.kaliplar[durumK.p] || K.kaliplar[0]; return { K: K, kp: kp, at: kp && kp.alt ? (kp.alt[durumK.a] || kp.alt[0] || '') : '' }; }
  function kalipCiz(){
    var kap = document.getElementById('mtKalip'); if(!kap) return;
    var a = aktifKalip();
    if(!a || !a.kp){ kap.innerHTML = '<div class="kb-bant uyari">' + I('fa-solid fa-layer-group') + '<span><b>Bu modülde henüz kalıp yok.</b> Kütüphane\'den bir kalıp ekleyin ya da serbest gönderi hazırlayın.</span><a class="btn btn-ghost btn-sm kb-bant-eylem" href="kutuphane.html">' + I('fa-solid fa-plus') + 'Kalıp Ekle</a></div>'; return; }
    var K = a.K, kp = a.kp, at = a.at;
    kap.innerHTML = '<div class="mt-secimler">' + secimK('Konsept', 'Konsept', m.konseptler.map(function(x){ return x.ad; }), K.ad) + secimK('Kalip', 'Kalıp', K.kaliplar.map(function(x){ return x.ad; }), kp.ad) + (kp.alt && kp.alt.length ? secimK('Alt', 'Alt Tür', kp.alt, at) : '') + '</div>'
      + '<div class="kb-hesap-kutu"><span class="rcp-thumb" style="background-image:url(' + GOR + (m.gorsel || 'mentor.jpg') + ')"></span><div><b>' + esc(kp.ad) + (at ? ' · ' + esc(at) : '') + '</b><span><span class="kb-ai-etk">' + I('fa-solid fa-layer-group') + esc(K.ad) + '</span>' + esc(m.ad) + ' kütüphanesi · v' + (kp.surum || 1) + ' · görsel havuzu sırayla döner</span></div><a class="btn btn-ghost btn-sm" href="kutuphane.html">' + I('fa-solid fa-eye') + 'Kütüphanede Gör</a></div>';
    if(window.kbSecimKur) window.kbSecimKur(kap);
    kap.querySelectorAll('.kb-secim').forEach(function(sc){
      sc.addEventListener('kb-secim', function(e){
        var v = e.detail && e.detail.deger, t = sc.id;
        if(t === 'mtKonsept'){ durumK.k = Math.max(0, m.konseptler.map(function(x){ return x.ad; }).indexOf(v)); durumK.p = 0; durumK.a = 0; }
        if(t === 'mtKalip'){ durumK.p = Math.max(0, K.kaliplar.map(function(x){ return x.ad; }).indexOf(v)); durumK.a = 0; }
        if(t === 'mtAlt'){ durumK.a = Math.max(0, kp.alt.indexOf(v)); }
        kalipCiz(); bildir('Kalıp değişti: metin iskeleti ve görsel kuralları güncellendi');
      });
    });
  }
  function hesapV(pid){ var H = m.hesaplar[pid] || []; return H.filter(function(x){ return x.varsayilan; })[0] || H[0]; }
  function planCiz(){
    var kap = document.getElementById('mtPlan'); if(!kap) return;
    var zaman = document.querySelector('input[name="gnZaman"][data-ac]'), zamanli = zaman && zaman.checked;
    var h = BAS.map(function(pid){
      var b = document.querySelector('.kb-platform[data-platform="' + pid + '"]'), v = hesapV(pid);
      if(!v) return '<div class="toggle-row"><span>' + I(pik(pid)) + ' ' + pad(pid) + '<small>bu modülde hesap yok</small></span><a class="pstat off" href="entegrasyonlar.html">Bağla</a></div>';
      var kapali = b && b.dataset.paylasma === '1', hata = v.durum === 'hata' || v.etkin === false;
      var st = kapali ? ['off', 'Paylaşılmıyor', 'anahtar kapalı · metin ve kırpım saklanır'] : hata ? ['wait', 'Bekletilecek', esc(v.ad) + (v.etkin === false ? ' · hesap pasif' : ' · hesap bağlanınca')] : ['info', zamanli ? 'Zamanlandı' : 'Hazır', esc(v.ad) + (zamanli ? ' · seçilen zamanda' : ' · onaydan sonra hemen')];
      return '<div class="toggle-row"><span>' + I(pik(pid)) + ' ' + pad(pid) + '<small>' + st[2] + '</small></span><span class="pstat ' + st[0] + '">' + st[1] + '</span></div>';
    }).join('');
    var bagli = Object.keys(m.hesaplar).filter(function(p){ return BAS.indexOf(p) === -1; });
    bagli.forEach(function(pid){ var v = hesapV(pid); h += '<div class="toggle-row"><span>' + I(pik(pid)) + ' ' + pad(pid) + '<small>' + esc(v.ad) + ' · “Diğer” menüsünden</small></span><span class="pstat info">Bağlı</span></div>'; });
    var diger = ((window.PANEL || {}).sosyal_platformlar || []).filter(function(x){ return BAS.indexOf(x.id) === -1 && !m.hesaplar[x.id]; });
    if(diger.length) h += '<div class="toggle-row"><span>' + I('fa-solid fa-plus') + ' Diğer mecralar<small>' + diger.map(function(x){ return x.ad; }).join(', ') + ' · kayıtta hazır, bu modülde bağlanmadı</small></span><a class="pstat off" href="entegrasyonlar.html">' + diger.length + '</a></div>';
    h += '<div class="kb-surum"><span>Durum <b>AI taslağı · henüz onaylanmadı</b></span><a class="btn btn-ghost btn-sm v2-mecra-bagla" href="entegrasyonlar.html"><i class="fa-solid fa-plug" aria-hidden="true"></i>Mecra Bağla</a></div>';
    kap.innerHTML = h;
  }
  function kapaliGoster(){
    var b = document.querySelector('.kb-sosyal .kb-platform.is-on'); if(!b) return;
    var kapali = b.dataset.paylasma === '1';
    var y = document.querySelector('[data-mt-yayin]'), k = document.querySelector('[data-mt-kapali]');
    if(y) y.hidden = kapali; if(k) k.hidden = !kapali;
  }
  /* kaydedilen gönderi Yayın Akışı'na düşer (taslak / zamanlandı / gönderildi / bekletiliyor) */
  function kaydet(tur){
    var simdi = new Date(), p = function(n){ return (n < 10 ? '0' : '') + n; };
    var gun = simdi.getFullYear() + '-' + p(simdi.getMonth() + 1) + '-' + p(simdi.getDate()), saat = p(simdi.getHours()) + ':' + p(simdi.getMinutes());
    var zamanli = (document.querySelector('input[name="gnZaman"][data-ac]') || {}).checked;
    if(zamanli){ var td = (document.getElementById('gnTarih') || {}).dataset || {}, v = (td.deger || '').match(/(\d{4}-\d{2}-\d{2})\s+(\d{2})[.:](\d{2})/); if(v){ gun = v[1]; saat = v[2] + ':' + v[3]; } }
    var serbest = (document.querySelector('input[name="gnKaynak"][value="serbest"]') || {}).checked, a = aktifKalip();
    var baslik = serbest ? 'Serbest gönderi' : (m.baslik && durumK.k === 0 && durumK.p === 0 ? m.baslik : (a && a.kp ? a.kp.ad + (a.at ? ' · ' + a.at : '') : m.ad));
    var n = 0;
    document.querySelectorAll('.kb-sosyal .kb-platform:not(.kb-platform-diger)').forEach(function(b){
      var pid = b.dataset.platform, h = hesapV(pid); if(!h || b.dataset.paylasma === '1') return;
      var d = tur === 'taslak' ? 'taslak' : (h.durum === 'hata' || h.etkin === false) ? 'bekletiliyor' : zamanli ? 'zamanlandi' : 'gonderildi';
      var x = { id: T.yeniId('g'), mod: m.id, gun: gun, saat: saat, pl: pid, hesap: h.ad, baslik: baslik, kalip: serbest || !a ? 'Serbest' : a.kp.ad, konsept: serbest || !a ? 'Serbest' : a.K.ad, durum: d, ai: true, yeni: true };
      (T.V.akis.ekle = T.V.akis.ekle || []).push(x); M.akis.push(x); n++;
    });
    T.iz(tur === 'taslak' ? 'Taslak kaydedildi' : 'Gönderi onaylandı ve yayına alındı', baslik + ' · ' + n + ' mecra', '—', tur === 'taslak' ? 'Taslak' : (zamanli ? 'Zamanlandı ' + gun + ' ' + saat : 'Gönderildi'));
    T.menuSay();
    setTimeout(function(){ bildir(n + ' mecra Yayın Akışı\'na eklendi', null); }, 1200);
  }
  function gonderi(){
    var S = document.querySelector('.kb-sosyal'), ta = S && S.querySelector('[data-sosyal-metin]'); if(!S || !ta) return;
    window.PANEL.alan_adi = m.alan || 'dadamentor.com'; window.MENTOR_BASLIK = m.baslik || m.ad;
    document.querySelectorAll('[data-gorsel-hedef="sosyal"], [data-sosyal-onizle] .ksp-gorsel, [data-sosyal-onizle] .ksk-gorsel').forEach(function(el){ el.style.backgroundImage = 'url(' + GOR + (m.gorsel || 'mentor.jpg') + ')'; });
    kalipCiz();
    var btn = Array.prototype.slice.call(S.querySelectorAll('.kb-platform:not(.kb-platform-diger)'));
    btn.forEach(function(p){
      var pid = p.dataset.platform, H = m.hesaplar[pid];
      delete p.dataset.hesapId; delete p.dataset.paylasma; delete p.dataset.hesapNeden;
      var kay = PL[pid];
      if(kay && kay.oranlar) p.dataset.oranlar = kay.oranlar.map(function(o){ var px = (window.PANEL.sosyal_oranlar || []).filter(function(r){ return r.oran === o; })[0]; return o + (px ? '=' + px.px.join('×') : ''); }).join(',');
      if(H && H.length){ var v = H.filter(function(x){ return x.varsayilan; })[0] || H[0];
        p.dataset.hesaplar = JSON.stringify(H.map(function(x){ return { id: x.id, ad: x.ad, tutamac: x.tutamac, dil: x.dil || 'tr', durum: x.durum === 'hata' || x.etkin === false ? 'hata' : 'ok', varsayilan: x.varsayilan }; }));
        p.dataset.ad = v.ad; p.dataset.tutamac = v.tutamac; p.dataset.hesapDurum = v.durum === 'hata' || v.etkin === false ? 'hata' : 'ok';
        if(v.durum === 'hata') p.dataset.hesapNeden = 'Hesap bağlantısının süresi doldu; yeniden bağlanınca sıradaki zamanda gider';
        if(v.etkin === false) p.dataset.hesapNeden = 'Hesap pasif; Entegrasyonlar\'dan etkinleştirin';
        p.dataset.metin = (m.metin || {})[pid] || (m.metin || {}).facebook || ''; p.dataset.aiMetin = p.dataset.metin;
        if(v.varsayilanKapali) p.dataset.paylasma = '1';
      } else { delete p.dataset.hesaplar; p.dataset.ad = m.ad; p.dataset.tutamac = 'bu modülde bağlı hesap yok'; p.dataset.hesapDurum = 'ok'; p.dataset.paylasma = '1'; p.dataset.metin = ''; p.dataset.aiMetin = ''; }
    });
    btn.forEach(function(p){ if(p.classList.contains('is-video-yok')) return; p.click(); ta.value = p.dataset.metin; ta.dispatchEvent(new Event('input', { bubbles: true })); });
    var ilk = btn.filter(function(p){ return p.dataset.hesaplar && !p.classList.contains('is-video-yok'); })[0] || btn[0]; if(ilk) ilk.click();
    planCiz(); kapaliGoster();
    if(!Object.keys(m.hesaplar).length){ var bt = document.createElement('div'); bt.className = 'kb-bant uyari dash-row'; bt.innerHTML = I('fa-solid fa-plug') + '<span><b>' + esc(m.ad) + ' modülünde bağlı hesap yok.</b> Gönderi hazırlanabilir ama hiçbir mecraya gitmez; önce hesap bağlayın.</span><a class="btn btn-acc btn-sm kb-bant-eylem" href="entegrasyonlar.html">' + I('fa-solid fa-plus') + 'Hesap Ekle</a>';
      var fl = document.querySelector('.form-layout'); if(fl) fl.parentNode.insertBefore(bt, fl); }
    S.addEventListener('change', function(e){ if(e.target.matches('[data-sosyal-paylas]')) setTimeout(function(){ planCiz(); kapaliGoster(); }, 0); });
    S.addEventListener('click', function(e){ if(e.target.closest('.kb-platform')) setTimeout(kapaliGoster, 0); });
    document.addEventListener('change', function(e){ if(e.target.name === 'gnZaman') planCiz(); });
    document.querySelectorAll('.kb-kaydet [data-kaydet]').forEach(function(b){ b.addEventListener('click', function(){ if(b.disabled || b.classList.contains('mt-kilitli') || b.classList.contains('is-pasif') || b.getAttribute('aria-disabled') === 'true') return; kaydet(b.getAttribute('data-kaydet-tur') === 'taslak' ? 'taslak' : 'yayin'); }); });
    document.title = 'Gönderi oluştur · ' + m.ad + ' · Dada Mentor Yönetim Paneli';
    uretKur(S, ta, btn);
  }

  /* ---------- V2-URET · yeni gönderi boş açılır; kalıp seçilip "Üret"e basılınca AI metinleri kalıp iskeletinden yazar.
     "Yeniden Üret" yalnız üretilmiş taslakta (Havuz'dan ?taslak= ile gelen ya da Üret'e basılmış) görünür. Görsel AI ile çizilmez:
     kalıbın tasarımına kaynak içeriğin fotoğrafı yerleşir. Prototipte üretilen metin, kalıbın örnek metnidir. ---------- */
  function uretKur(S, ta, btn){
    var q = new URLSearchParams(location.search), taslak = q.get('taslak'), uretildi = !!taslak;
    var dug = S.querySelector('[data-sosyal-uret]'), bantAI = document.querySelector('.kb-bant.bilgi .fa-robot'), adim = document.querySelector('.mt-ai-adimlar');
    bantAI = bantAI && bantAI.closest('.kb-bant'); var adimRow = adim && adim.closest('.frow');
    var bantYeni = document.createElement('div'); bantYeni.className = 'kb-bant bilgi dash-row';
    bantYeni.innerHTML = I('fa-solid fa-wand-magic-sparkles') + '<span><b>Yeni gönderi · henüz üretilmedi.</b> Konsept, kalıp ve alt türü seçip <b>Gönderiyi Üret</b>\'e basın: AI her mecranın metnini kalıbın iskeletinden yazar; görsel, kalıbın tasarımına kaynağın kendi fotoğrafıyla yerleşir.</span>';
    if(bantAI) bantAI.parentNode.insertBefore(bantYeni, bantAI);
    var h1 = document.querySelector('.pnl-page-head h1'); if(h1 && taslak) h1.textContent = 'Taslağı Düzenle';
    /* asıl adım: kalıp seçiminin hemen altında büyük üretme kartı (üretilene kadar) */
    var kart = document.createElement('div'); kart.className = 'mt-uret-kart'; var kk = document.getElementById('mtKalip'); if(kk) kk.parentNode.insertBefore(kart, kk.nextSibling);
    function kartYaz(){ var a = aktifKalip(), n = btn.filter(function(p){ return p.dataset.aiMetin && p.dataset.paylasma !== '1' && !p.classList.contains('is-video-yok'); }).length;
      var ad = a && a.kp ? esc(a.kp.ad) + (a.at ? ' · ' + esc(a.at) : '') : '';
      kart.classList.toggle('is-uretildi', uretildi);
      kart.innerHTML = '<span class="mt-uret-ik">' + I(uretildi ? 'fa-solid fa-check' : 'fa-solid fa-wand-magic-sparkles') + '</span><div class="mt-uret-yazi"><b>' + (uretildi ? 'Gönderi üretildi' : 'Gönderiyi üret') + '</b><span>'
        + (!ad ? 'Önce bir kalıp seçin.' : uretildi ? ad + ' kalıbından ' + n + ' mecranın metni yazıldı, görsel kalıba yerleşti. Kalıbı ya da alt türü değiştirdiyseniz yeniden üretin; elle yaptığınız düzeltmelerin yerine yenisi yazılır.' : ad + ' kalıbından ' + n + ' mecranın metni yazılır; görsel kalıba kaynağın fotoğrafıyla yerleşir.') + '</span></div>'
        + '<button type="button" class="btn btn-acc mt-uret-dug" data-mt-uret>' + I(uretildi ? 'fa-solid fa-rotate' : 'fa-solid fa-wand-magic-sparkles') + (uretildi ? 'Tümünü Yeniden Üret' : 'Gönderiyi Üret') + '</button>'; }
    document.addEventListener('kb-secim', function(e){ if(['mtKonsept', 'mtKalip', 'mtAlt'].indexOf(e.target.id) > -1) setTimeout(kartYaz, 0); }); /* seçim kutusu yeniden çizilip kopar: kimlikten bakılır */
    function serbest(){ var r = document.querySelector('input[name="gnKaynak"]:checked'); return r && r.value === 'serbest'; }
    function hepsi(f){ var on = S.querySelector('.kb-platform.is-on'); btn.forEach(function(p){ if(p.classList.contains('is-video-yok')) return; p.click(); ta.value = f(p); ta.dispatchEvent(new Event('input', { bubbles: true })); }); if(on) on.click(); }
    function goster(){
      if(bantAI) bantAI.hidden = !uretildi; bantYeni.hidden = uretildi || serbest(); if(adimRow) adimRow.hidden = !uretildi;
      var kd = document.querySelector('.kb-kaydet .kk-durum'); if(kd) kd.innerHTML = uretildi ? I('fa-solid fa-robot') + '<span>AI taslağı · henüz onaylanmadı</span>' : serbest() ? I('fa-solid fa-pen-nib') + '<span>Serbest gönderi · metni her mecra için yazın</span>' : I('fa-solid fa-wand-magic-sparkles') + '<span>Yeni gönderi · henüz üretilmedi</span>';
      kart.hidden = serbest(); if(!kart.hidden) kartYaz();
      if(dug){ dug.hidden = serbest() || !uretildi; dug.innerHTML = I('fa-solid fa-wand-magic-sparkles') + 'Bu Mecrayı Yeniden Üret'; dug.classList.add('btn-acc'); dug.classList.remove('btn-ghost'); }
    }
    if(!uretildi) hepsi(function(){ return ''; });
    goster();
    document.addEventListener('change', function(e){ if(e.target.name === 'gnKaynak') goster(); });
    kart.addEventListener('click', function(e){ if(!e.target.closest('[data-mt-uret]')) return;
      if(!uretildi || !window.kbOnay) return uret();
      window.kbOnay({ ikon: 'fa-rotate', baslik: 'Bütün mecralar yeniden üretilsin mi?', metin: 'Her mecranın metni kalıptan yeniden yazılır; elle yaptığınız düzeltmelerin yerine yenisi gelir.', evet: 'Tümünü Yeniden Üret', evetIs: uret }); });
    if(dug) dug.addEventListener('click', function(e){
      if(uretildi) return; /* yeniden üretme: kitin kendi düğmesi (yalnız açık mecra) */
      e.preventDefault(); e.stopImmediatePropagation(); uret();
    }, true);
    function uret(){
      var a = aktifKalip(); if(!a || !a.kp){ bildir('Önce bir kalıp seçin; metin kalıbın iskeletinden üretilir', 'hata'); return; }
      var ikinci = uretildi; hepsi(function(p){ return p.dataset.aiMetin || ''; }); uretildi = true; goster();
      T.iz(uretildi && ikinci ? 'Gönderi yeniden üretildi' : 'Gönderi üretildi', a.kp.ad + (a.at ? ' · ' + a.at : ''), '—', 'AI metin · ' + btn.filter(function(p){ return p.dataset.aiMetin; }).length + ' mecra');
      bildir((ikinci ? 'Bütün mecraların metni ' + a.kp.ad + ' kalıbından yeniden üretildi' : 'Metinler ' + a.kp.ad + ' kalıbından üretildi; görsel kalıba yerleşti') + ' (AI · prototip)');
      var gm = document.getElementById('gnMetin'); if(gm) gm.closest('.frow').scrollIntoView({ behavior: 'smooth', block: 'center' });
    }  }

  /* ---------- tıklamalar ---------- */
  document.addEventListener('click', function(e){
    var kil = e.target.closest('.mt-kilitli'); if(kil){ e.preventDefault(); e.stopPropagation(); bildir(kil.getAttribute('data-mt-kilit-not'), 'bilgi'); return; }
    var b = e.target.closest('[data-modul-sec]'); if(b){ T.kaydet({ mod: b.getAttribute('data-modul-sec') }); location.reload(); return; }
    var k = e.target.closest('[data-mt-kisi]'); if(k){ T.kaydet({ kisi: k.getAttribute('data-mt-kisi'), mod: null }); location.reload(); return; }
    if(e.target.closest('[data-mt-sifirla]')){ T.sifirla(); location.reload(); return; }
    var kl = e.target.closest('[data-mt-kalip]'); if(kl){ T.kaydet({ kalip: kl.getAttribute('data-mt-kalip') }); }
    var bn = e.target.closest('[data-mt-bildir]'); if(bn){ bildir(bn.getAttribute('data-mt-bildir')); if(bn.closest('.kb-kap-alt-cubuk')) T.kapat(); }
    var a = e.target.closest('[data-mt-ai]'); if(a){
      var row = a.closest('[data-mt-ai-satir]'), st = row && row.querySelector('.pstat'), t = a.getAttribute('data-mt-ai');
      if(st){ st.className = 'pstat ' + (t === 'kabul' ? 'ok' : 'off'); st.textContent = t === 'kabul' ? 'Kabul edildi' : 'Geri alındı'; }
      row.querySelectorAll('[data-mt-ai]').forEach(function(x){ x.disabled = true; });
      T.iz('AI görsel adımı ' + (t === 'kabul' ? 'kabul edildi' : 'geri alındı'), row.querySelector('span').textContent.trim(), 'Önerildi', t === 'kabul' ? 'Kabul' : 'Geri alındı');
      bildir(t === 'kabul' ? 'AI adımı kabul edildi; denetim izine yazıldı' : 'AI adımı geri alındı; önceki hal geri geldi');
    }
    if(e.target.closest('[data-tanim]')) setTimeout(function(){ yetki(); }, 30);
  }, true);

  T.karoYenile = function(){ T.logoKopru(); modulMenu(); baglam(); };
  function bas(){ modulMenu(); kisiMenu(); baglam(); gonderi(); yetki(); }
  if(document.readyState === 'complete') setTimeout(bas, 0); else window.addEventListener('load', function(){ setTimeout(bas, 0); });
})();

/* V2-YENILE · Tarayıcının "Site yeniden yüklensin mi?" kutusu çıkmaz: kitin beforeunload uyarısı kbGecisOnayli ile susturulur.
   Klavyeyle yenileme (F5, Ctrl/⌘+R) kaydedilmemiş değişiklik varsa panelin kendi onay penceresini açar. Tarayıcının yenile
   düğmesi ve sekme kapatma sayfanın dışında kalır; orada pencere açılamaz, değişiklik sorulmadan bırakılır (vitrin prototipi). */
(function(){
  window.kbGecisOnayli = true;
  document.addEventListener('keydown', function(e){
    var yenile = e.key === 'F5' || ((e.metaKey || e.ctrlKey) && !e.altKey && (e.key === 'r' || e.key === 'R'));
    if(!yenile || !window.kbKirliVar || !window.kbKirliVar() || !window.kbGecisOnayla) return;
    e.preventDefault(); e.stopPropagation();
    window.kbGecisOnayla(function(){ location.reload(); });
  }, true);
})();
