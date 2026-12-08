/* Dada Mentor · Modüller (yalnız Süper Admin)
   Modül ağacı, yeni modül ekleme (üst modül, logo, dil, alan adı, kalıp devralma), düzenleme, eklenen boş modülü kaldırma.
   Kural: hesap ve token hiçbir zaman devralınmaz; yalnız kalıp ve konseptler (açıksa) üst modülden gelir. Süper Admin yeni modülü otomatik yönetir. */
(function(){
  var M = window.MENTOR, T = window.MT; if(!M || !T) return;
  var V = T.V, esc, I, bildir;
  /* logo: çekmecede seçilen görsel Kaydet'e kadar burada bekler (kare kırpılmış, küçültülmüş data: adresi) */
  var LOGO = null, LOGO_EN = 192, LOGO_MB = 5;
  var GOR = [['mentor.jpg', 'Masa'], ['fit.jpg', 'Spor salonu'], ['diet.jpg', 'Salata'], ['gastro.jpg', 'Tabak'], ['gurme.jpg', 'Gurme tabak'], ['campus.jpg', 'Kampüs']];
  function sirali(){ var l = []; (function ekle(ust, d){ M.moduller.filter(function(x){ return (x.ust || null) === ust; }).forEach(function(x){ l.push({ m: x, d: d }); ekle(x.id, d + 1); }); })(null, 0); return l; }
  function say(mm){ var h = 0, k = 0; Object.keys(mm.hesaplar).forEach(function(p){ h += mm.hesaplar[p].length; }); mm.konseptler.forEach(function(c){ if(!c.devralinan) k += c.kaliplar.length; }); var u = M.personel.filter(function(p){ return (p.yetki[mm.id] || 'yok') !== 'yok'; }).length; return { h: h, k: k, u: u }; }
  /* Site bağlantısı ve eşitleme: marka sitesinden hangi içerik türleri havuza çekilir (prototip; gerçek bağlantı backend'de) */
  var TUR = ['Tarifler', 'Mutfak Sırları', 'Püf Noktaları', 'Malzemeler', 'Besin analizi', 'Şefler ve Yazarlar', 'Topluluk tarifleri', 'Videolar'];
  function site(mm){ V.modul.site = V.modul.site || {}; if(!V.modul.site[mm.id]) V.modul.site[mm.id] = mm.id === 'gastro' || mm.id === 'kids' ? { bagli: true, son: '07.12.2026 22.58', tur: TUR.slice(0, 6), uc: 'https://' + (mm.alan || 'ornek.com') + '/api/sosyal' } : { bagli: false, son: '', tur: [], uc: 'https://' + (mm.alan || 'ornek.com') + '/api/sosyal' }; return V.modul.site[mm.id]; }
  function siteDurum(mm, kisa){ if(!mm.ust) return 'Ana çatı · site bağlantısı yok'; var s0 = site(mm); return s0.bagli ? '<span class="pstat ok">Bağlı</span>' + (kisa ? ' ' : ' Son eşitleme ') + esc(s0.son) : '<span class="pstat off">Bağlanmadı</span>'; }
  function siteBolum(mm){ var s0 = site(mm);
    return '<div class="kb-fs" id="mdSite" data-id="' + mm.id + '"><div class="kb-fs-tt">Site Bağlantısı ve Eşitleme</div>'
      + '<div class="toggle-row"><span id="mdSiteDurum">' + siteDurum(mm) + '<small>İçerik bu siteden İçerik Havuzu\'na düşer; yayınlanan gönderinin bağlantısı bu siteye gider</small></span><a class="btn btn-ghost btn-sm" href="https://' + esc(mm.alan || '') + '" target="_blank" rel="noopener">' + I('fa-solid fa-arrow-up-right-from-square') + 'Siteyi Aç</a></div>'
      + T.alan('mdUc', 'Eşitleme adresi', s0.uc, { ipucu: 'Marka sitesinin içerik servisi; anahtar panelde gösterilmez' })
      + '<div class="frow"><label>Eşitlenen içerik türleri</label><div class="chips" style="flex-wrap:wrap">' + TUR.map(function(t){ return '<button type="button" class="chip' + (s0.tur.indexOf(t) >= 0 ? ' is-on' : '') + '" data-md-tur="' + t + '">' + t + '</button>'; }).join('') + '</div></div>'
      + '<div style="display:flex;gap:8px;flex-wrap:nowrap"><button type="button" class="btn btn-ghost btn-sm" data-md-site="test">' + I('fa-solid fa-stethoscope') + 'Bağlantıyı Test Et</button><button type="button" class="btn btn-ghost btn-sm" data-md-site="esitle">' + I('fa-solid fa-rotate') + 'Şimdi Eşitle</button><button type="button" class="btn btn-ghost btn-sm" data-md-site="kes">' + I('fa-solid fa-link-slash') + (s0.bagli ? 'Bağlantıyı Kes' : 'Bağla') + '</button></div></div>'; }
  document.addEventListener('click', function(e){
    var kok = document.getElementById('mdSite') || (e.target.closest && e.target.closest('#mdSite')); var x = e.target.closest('[data-md-tur]');
    if(x){ var k0 = x.closest('[id="mdSite"]'), mm0 = M.moduller.filter(function(m){ return m.id === k0.getAttribute('data-id'); })[0], s1 = site(mm0), t = x.getAttribute('data-md-tur'), i = s1.tur.indexOf(t); if(i >= 0) s1.tur.splice(i, 1); else s1.tur.push(t); x.classList.toggle('is-on'); T.sakla(); if(T.iz) T.iz('Eşitlenen içerik türü değişti', mm0.ad, i >= 0 ? t + ' açık' : t + ' kapalı', i >= 0 ? t + ' kapalı' : t + ' açık'); return; }
    x = e.target.closest('[data-md-site]'); if(!x) return;
    var k1 = x.closest('[id="mdSite"]'), mm = M.moduller.filter(function(m){ return m.id === k1.getAttribute('data-id'); })[0], s2 = site(mm), is = x.getAttribute('data-md-site'), simdi = '08.12.2026 00.14';
    if(is === 'test'){ T.bildir(s2.bagli ? mm.alan + ' yanıt verdi · bağlantı sağlıklı' : 'Önce siteyi bağlayın'); return; }
    if(is === 'esitle'){ if(!s2.bagli){ T.bildir('Önce siteyi bağlayın'); return; } s2.son = simdi; T.sakla(); if(T.iz) T.iz('Site eşitlendi', mm.ad, 'elle', s2.tur.length + ' içerik türü'); T.bildir('Eşitlendi · ' + s2.tur.length + ' içerik türü tarandı'); }
    if(is === 'kes'){ s2.bagli = !s2.bagli; if(s2.bagli){ s2.son = simdi; if(!s2.tur.length) s2.tur = TUR.slice(0, 3); } T.sakla(); if(T.iz) T.iz(s2.bagli ? 'Site bağlandı' : 'Site bağlantısı kesildi', mm.ad, s2.bagli ? 'Bağlı değil' : 'Bağlı', s2.bagli ? 'Bağlı' : 'Bağlı değil'); T.bildir(s2.bagli ? 'Site bağlandı' : 'Bağlantı kesildi; havuza yeni içerik düşmez'); x.lastChild.textContent = s2.bagli ? 'Bağlantıyı Kes' : 'Bağla'; }
    var d = k1.querySelector('#mdSiteDurum'); if(d) d.firstChild && (d.innerHTML = siteDurum(mm) + '<small>İçerik bu siteden İçerik Havuzu\'na düşer; yayınlanan gönderinin bağlantısı bu siteye gider</small>'); ciz();
  });
  function ciz(){
    document.getElementById('mdTablo').innerHTML = '<thead><tr><th class="kb-ana">Modül</th><th class="kb-gizle-m">Dil</th><th class="kb-gizle-m">Alan adı</th><th>Hesap</th><th class="kb-gizle-m">Kalıp</th><th class="kb-gizle-m">Kişi</th><th class="kb-gizle-t">Kalıp devralma</th><th><span class="sr-only">İşlemler</span></th></tr></thead><tbody>'
      + sirali().map(function(x){ var mm = x.m, s = say(mm), ekli = (V.modul.ekle || []).some(function(y){ return y.id === mm.id; });
        return '<tr><td class="kb-ana"><div class="rcp-cell" style="padding-left:' + x.d * 22 + 'px">' + T.karo(mm, 'k-sm') + '<div class="rcp-id"><div class="rcp-name">' + esc(mm.ad) + (mm.id === T.mod ? ' <span class="etk ok">seçili</span>' : '') + (ekli ? ' <span class="pstat info">Yeni</span>' : '') + '</div><div class="rcp-by">' + (mm.ust ? esc(T.zincir(mm).slice(0, -1).map(function(z){ return z.ad; }).join(' › ')) + ' altında' : 'Ana çatı') + '</div></div></div></td>'
          + '<td class="kb-gizle-m">' + (mm.dil || (mm.id === 'campus' ? 'EN' : 'TR')) + '</td><td class="kb-gizle-m">' + (mm.alan ? '<a class="rcp-name" href="https://' + esc(mm.alan) + '" target="_blank" rel="noopener" title="Siteyi yeni sekmede aç" style="display:inline-flex;gap:6px;align-items:center">' + esc(mm.alan) + ' ' + I('fa-solid fa-arrow-up-right-from-square') + '</a><div class="rcp-by">' + siteDurum(mm, 1) + '</div>' : '—') + '</td><td>' + s.h + '</td><td class="kb-gizle-m">' + s.k + '</td><td class="kb-gizle-m">' + s.u + '</td>'
          + '<td class="kb-gizle-t">' + (mm.ust ? (mm.devral ? '<span class="pstat ok">Açık</span>' : '<span class="pstat off">Kapalı</span>') : '<span class="muted">—</span>') + '</td>'
          + '<td><div class="row-acts"><button type="button" class="ia-btn" data-md="gec" data-id="' + mm.id + '" aria-label="Bu modüle geç" title="Bu modüle geç">' + I('fa-solid fa-arrow-right-to-bracket') + '</button><button type="button" class="ia-btn" data-md="duzenle" data-id="' + mm.id + '" aria-label="Düzenle" title="Düzenle">' + I('fa-solid fa-pen') + '</button>'
          + (ekli ? '<button type="button" class="ia-btn danger" data-md="sil" data-id="' + mm.id + '" aria-label="Kaldır" title="Kaldır">' + I('fa-solid fa-trash') + '</button>' : '') + '</div></td></tr>'; }).join('') + '</tbody>';
  }
  function form(mm){
    LOGO = null;
    var ust = M.moduller.filter(function(x){ return !mm || (x.id !== mm.id && T.zincir(x).indexOf(mm) === -1); }).map(function(x){ return [x.id, x.ad]; });
    T.ac(mm ? mm.ad : 'Yeni Modül', mm ? 'Modülü düzenle' : 'Modül kendi hesapları, kalıpları, kuyruğu ve yorumlarıyla izole çalışır',
      '<div class="kb-fs"><div class="kb-fs-tt">Modül</div>' + T.alan('mdAd', 'Modül adı', mm ? mm.ad : '', { zorunlu: 1, yer: 'Örn. Dada Yoga' })
      + logoKutu(mm)
      + '<div class="mt-secimler">' + (mm && !mm.ust ? '' : T.secimHtml('mdUst', 'Üst modül', ust, mm ? mm.ust : 'mentor'))
      + T.secimHtml('mdDil', 'Dil', [['TR', 'Türkçe'], ['EN', 'İngilizce']], mm ? (mm.dil || (mm.id === 'campus' ? 'EN' : 'TR')) : 'TR')
      + T.secimHtml('mdGor', 'Görsel', GOR, mm ? mm.gorsel : 'mentor.jpg') + '</div>'
      + T.alan('mdAlan', 'Alan adı', mm ? mm.alan : '', { yer: 'ornek.com', ipucu: 'Önizlemedeki bağlantı kartında görünür.' }) + '</div>'
      + (mm && mm.ust ? siteBolum(mm) : '')
      + '<div class="kb-fs"><div class="kb-fs-tt">Devralma</div>' + T.anahtar('mdDev', 'Üst modülün kalıp ve konseptlerini devral', 'Devralınan kalıplar salt okunur görünür; hesap ve token asla devralınmaz', mm ? !!mm.devral : true) + '</div>',
      '<button type="button" class="btn btn-acc btn-sm" data-md="kaydet"' + (mm ? ' data-id="' + mm.id + '"' : '') + '>' + I('fa-solid fa-floppy-disk') + 'Kaydet</button>');
  }
  /* ---------- logo: önizleme + "Logoyu Değiştir" (dosya seçilir, kare kırpılır, önizleme anında güncellenir; Kaydet ile saklanır) ---------- */
  function logoAd(mm){ if(!mm) return 'Yer tutucu (baş harf)'; if(mm.logo) return /^data:/.test(mm.logo) ? 'Yüklenen görsel' : String(mm.logo).split('/').pop(); return mm.logoYazi === 'kids' ? '“kids” yazı karosu' : 'Yer tutucu (baş harf)'; }
  function logoOnizle(mm){ var ad = T.deger('mdAd') || (mm ? mm.ad : ''), x = LOGO ? { ad: ad, logo: LOGO.logo } : { ad: ad, logo: mm ? mm.logo : null, logoYazi: mm ? mm.logoYazi : null }; return T.karo(x, 'k-lg', 'data-md-logo-onizle'); }
  function logoKutu(mm){
    return '<div class="kb-hesap-kutu md-logo" data-id="' + (mm ? mm.id : '') + '">' + logoOnizle(mm) + '<div><b>Logo</b><span data-md-logo-not>' + esc(logoAd(mm)) + ' · kare görsel</span></div>'
      + '<button type="button" class="btn btn-ghost btn-sm" data-md="logo">' + I('fa-solid fa-image') + 'Logoyu Değiştir</button>'
      + '<input type="file" id="mdLogoDosya" accept="image/png,image/jpeg,image/webp,image/svg+xml" hidden aria-label="Logo dosyası seç"></div>';
  }
  function logoTazele(){ var k = document.querySelector('.md-logo'); if(!k) return; var mm = T.MOD[k.getAttribute('data-id')] || null, o = k.querySelector('[data-md-logo-onizle]'); if(o) o.outerHTML = logoOnizle(mm);
    var n = k.querySelector('[data-md-logo-not]'); if(n) n.textContent = (LOGO ? LOGO.ad + ' · Kaydet ile uygulanır' : logoAd(mm) + ' · kare görsel'); }
  function logoOku(f){
    if(!f) return;
    if(!/^image\/(png|jpeg|webp|svg\+xml)$/.test(f.type)) return T.hata('mdLogoDosya', 'Logo PNG, JPG, WEBP ya da SVG olmalı');
    if(!f.size) return T.hata('mdLogoDosya', 'Dosya boş');
    if(f.size > LOGO_MB * 1024 * 1024) return T.hata('mdLogoDosya', 'Logo en fazla ' + LOGO_MB + ' MB olabilir');
    var r = new FileReader();
    r.onload = function(){ var im = new Image();
      im.onload = function(){ var w = im.naturalWidth || LOGO_EN, h = im.naturalHeight || LOGO_EN, k = Math.min(w, h), c = document.createElement('canvas'); c.width = c.height = LOGO_EN;
        c.getContext('2d').drawImage(im, (w - k) / 2, (h - k) / 2, k, k, 0, 0, LOGO_EN, LOGO_EN);
        LOGO = { logo: c.toDataURL('image/png'), ad: f.name }; logoTazele();
        bildir(Math.abs(w - h) > 2 ? 'Görsel kare değil; ortadan kare kırpıldı. Kaydet ile uygulanır.' : 'Logo seçildi; Kaydet ile uygulanır'); };
      im.onerror = function(){ T.hata('mdLogoDosya', 'Görsel açılamadı; dosya bozuk olabilir'); };
      im.src = r.result; };
    r.readAsDataURL(f);
  }
  document.addEventListener('change', function(e){ if(e.target && e.target.id === 'mdLogoDosya') logoOku(e.target.files && e.target.files[0]); });
  document.addEventListener('input', function(e){ if(e.target && e.target.id === 'mdAd') logoTazele(); });
  function slug(s){ return s.toLocaleLowerCase('tr').replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ş/g, 's').replace(/ü/g, 'u').replace(/[^a-z0-9]+/g, '').slice(0, 20) || 'modul'; }
  function kaydet(id){
    var ad = T.deger('mdAd'), alan = T.deger('mdAlan');
    if(!ad) return T.hata('mdAd', 'Modül adı zorunlu');
    if(M.moduller.some(function(x){ return x.ad.toLocaleLowerCase('tr') === ad.toLocaleLowerCase('tr') && x.id !== id; })) return T.hata('mdAd', 'Bu adla bir modül zaten var');
    if(alan && !/^[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*)?$/i.test(alan)) return T.hata('mdAlan', 'Alan adı “ornek.com” biçiminde olmalı');
    var ek = { ad: ad, ust: T.deger('mdUst') || null, dil: T.deger('mdDil'), alan: alan, gorsel: T.deger('mdGor'), devral: T.deger('mdDev') }, lg = LOGO;
    if(lg){ ek.logo = lg.logo; ek.logoYazi = null; }
    if(id){ var mm = T.MOD[id], once = logoAd(mm); if(!mm.ust) ek.ust = null; var d = (V.modul.degis = V.modul.degis || {}); d[id] = Object.assign(d[id] || {}, ek); delete d[id].ikon; for(var k in ek) mm[k] = ek[k]; T.sakla();
      T.iz('Modül güncellendi', ad, '—', 'güncellendi', '*'); if(lg) T.iz('Modül logosu değiştirildi', ad, once, lg.ad, '*');
      LOGO = null; T.kapat(); ciz(); if(T.karoYenile) T.karoYenile(); bildir(ad + ' güncellendi'); return; }
    var yid = slug(ad); while(T.MOD[yid]) yid += '2';
    var y = { id: yid, ad: ad, ust: ek.ust, logo: lg ? lg.logo : null, dil: ek.dil, alan: alan, gorsel: ek.gorsel, devral: ek.devral, hesaplar: {}, konseptler: [], metin: {}, baslik: ad };
    (V.modul.ekle = V.modul.ekle || []).push(y); M.moduller.push(y); T.MOD[yid] = y; if(T.logoKopru) T.logoKopru(); T.sakla();
    M.personel.forEach(function(p){ if(!p.yetki[yid]) p.yetki[yid] = p.admin ? 'yonetir' : 'yok'; });
    T.iz('Modül eklendi', ad + (ek.ust ? ' · ' + T.MOD[ek.ust].ad + ' altında' : ''), '—', 'Oluşturuldu', '*'); if(lg) T.iz('Modül logosu yüklendi', ad, 'Yer tutucu (baş harf)', lg.ad, '*');
    LOGO = null; T.kapat(); ciz(); if(T.karoYenile) T.karoYenile();
    bildir(ad + ' oluşturuldu. Hesap bağlamak için modüle geçin.', null);
  }
  document.addEventListener('click', function(e){
    var s = e.target.closest('[data-md]'); if(!s) return;
    var k = s.getAttribute('data-md'), id = s.getAttribute('data-id');
    if(k === 'yeni') form(null); if(k === 'duzenle') form(T.MOD[id]); if(k === 'kaydet') kaydet(id);
    if(k === 'logo'){ var fi = document.getElementById('mdLogoDosya'); if(fi){ fi.value = ''; fi.click(); } }
    if(k === 'gec'){ T.kaydet({ mod: id }); location.href = 'entegrasyonlar.html'; }
    if(k === 'sil'){ var mm = T.MOD[id], s2 = say(mm);
      if(s2.h) return bildir(mm.ad + ' modülünde ' + s2.h + ' bağlı hesap var; önce hesapları kaldırın', 'hata');
      if(M.moduller.some(function(x){ return x.ust === id; })) return bildir(mm.ad + ' altında modül var; önce onları kaldırın', 'hata');
      V.modul.ekle = V.modul.ekle.filter(function(x){ return x.id !== id; }); T.sakla(); M.moduller = M.moduller.filter(function(x){ return x.id !== id; }); delete T.MOD[id];
      T.iz('Modül kaldırıldı', mm.ad, 'Var', 'Kaldırıldı', '*'); ciz(); bildir(mm.ad + ' kaldırıldı'); }
  });
  function bas(){ esc = T.esc; I = T.I; bildir = T.bildir;
    if(!T.kisi.admin){ document.getElementById('icerik').innerHTML = '<div class="pnl-empty"><div class="pe-ico">' + I('fa-solid fa-lock') + '</div><h2>Bu ekranı yalnız Süper Admin görür</h2><p>Modül eklemek ya da düzenlemek için yöneticinize başvurun.</p></div>'; return; }
    ciz(); }
  if(document.readyState === 'complete') setTimeout(bas, 10); else window.addEventListener('load', function(){ setTimeout(bas, 10); });
})();
