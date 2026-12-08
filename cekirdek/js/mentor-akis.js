/* Dada Mentor · Yayın Akışı: Ay / Hafta / Liste. Veri MENTOR.akis (örnek). "Şimdi" = MENTOR.simdi.
   Kurallar: modül rozeti her öğede · aynı hesapta minimum aralıktan (10 dk) yakın iki gönderi = çakışma uyarısı ·
   hata satırı nedenine göre eylem sunar · yalnız erişilebilen modüller listelenir. */
(function(){
  var M = window.MENTOR, T = window.MT; if(!M || !T) return;
  var esc = function(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var I = function(c){ return '<i class="' + c + '" aria-hidden="true"></i>'; };
  var bildir = function(t, tur){ if(window.kbBildir) window.kbBildir(t, null, tur); };
  var MOD = {}; M.moduller.forEach(function(m){ MOD[m.id] = m; });
  var PIK = { x: 'fa-brands fa-x-twitter', facebook: 'fa-brands fa-facebook', instagram: 'fa-brands fa-instagram', telegram: 'fa-brands fa-telegram', linkedin: 'fa-brands fa-linkedin' };
  var PAD = { x: 'X', facebook: 'Facebook', instagram: 'Instagram', telegram: 'Telegram', linkedin: 'LinkedIn' };
  var DUR = { taslak: ['off', 'Taslak'], zamanlandi: ['info', 'Bekliyor'], gonderildi: ['ok', 'Gönderildi'], hata: ['warm', 'Hata'], bekletiliyor: ['wait', 'Bekletiliyor'], iptal: ['off', 'İptal Edildi'] };
  var GUN_AD = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'], AY_AD = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  var BUGUN = M.simdi[0], HAFTA0 = '2026-11-30';
  var S = { durum: 'hepsi', kapsam: 'modul', ara: '', gorunum: window.innerWidth < 768 ? 'liste' : 'hafta', hafta: 0, pl: { x: 1, facebook: 1, instagram: 1, telegram: 1, linkedin: 1 }, sec: null };
  var VERI = M.akis.filter(function(a){ return T.izinli.indexOf(a.mod) > -1; });
  function degis(a, ek){ var d = (T.V.akis.degis = T.V.akis.degis || {}); d[a.id] = d[a.id] || {}; for(var k in ek){ d[a.id][k] = ek[k]; a[k] = ek[k]; } T.sakla(); }

  function gunEkle(iso, n){ var d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function gunYaz(iso){ var p = iso.split('-'); return +p[2] + ' ' + AY_AD[+p[1] - 1].slice(0, 3); }
  function dk(s){ var p = s.split(':'); return +p[0] * 60 + +p[1]; }
  function saat(s){ return s.replace(':', '.'); }
  function cakismalar(){
    var c = {}; VERI.forEach(function(a){ a.cak = false; });
    VERI.forEach(function(a, i){ VERI.forEach(function(b, j){ if(j <= i || a.durum === 'iptal' || b.durum === 'iptal') return;
      if(a.mod === b.mod && a.pl === b.pl && a.hesap === b.hesap && a.gun === b.gun && Math.abs(dk(a.saat) - dk(b.saat)) < 10){ a.cak = b.cak = true; c[a.id] = b; } }); });
    return c;
  }
  function suz(a, durumsuz){
    if(S.kapsam === 'modul' && a.mod !== T.mod) return false;
    if(S.pl[a.pl] === 0) return false;
    if(!durumsuz && S.durum !== 'hepsi' && a.durum !== S.durum) return false;
    if(S.ara){ var t = (a.baslik + ' ' + a.hesap + ' ' + a.kalip + ' ' + (a.hata || '') + ' ' + PAD_(a.pl) + ' ' + MOD[a.mod].ad).toLocaleLowerCase('tr'); if(t.indexOf(S.ara) === -1) return false; }
    return true;
  }
  function rozet(a){ return S.kapsam === 'hepsi' ? '<span class="mt-tile k-xs" title="' + esc(MOD[a.mod].ad) + '">' + I(MOD[a.mod].ikon) + '</span>' : ''; }
  function oge(a){
    return '<button type="button" class="mt-oge d-' + a.durum + (a.cak ? ' is-cak' : '') + (S.sec === a.id ? ' is-sec' : '') + '" data-ak-oge="' + a.id + '" title="' + esc(saat(a.saat) + ' · ' + PAD_(a.pl) + ' · ' + a.baslik + ' · ' + DUR[a.durum][1]) + '">'
      + rozet(a) + I(T.pik(a.pl)) + '<span class="mt-oge-saat">' + saat(a.saat) + '</span><span class="mt-oge-bas">' + esc(a.baslik) + '</span>'
      + (a.cak ? I('fa-solid fa-triangle-exclamation mt-oge-uyari') : a.durum === 'hata' ? I('fa-solid fa-circle-exclamation mt-oge-uyari') : '') + '</button>';
  }

  function kpi(){
    var mine = VERI.filter(function(a){ return S.kapsam === 'hepsi' || a.mod === T.mod; });
    var bugun = mine.filter(function(a){ return a.gun === BUGUN && a.durum !== 'iptal'; }), gon = bugun.filter(function(a){ return a.durum === 'gonderildi'; });
    var sorun = mine.filter(function(a){ return a.durum === 'hata' || a.durum === 'bekletiliyor'; }), cak = mine.filter(function(a){ return a.cak; });
    var sira = mine.filter(function(a){ return a.durum === 'zamanlandi' && (a.gun > BUGUN || (a.gun === BUGUN && a.saat > M.simdi[1])); }).sort(function(a, b){ return (a.gun + a.saat) < (b.gun + b.saat) ? -1 : 1; })[0];
    function k(cls, ic, n, l, d){ return '<div class="kpi-card ' + cls + '"><div class="kpi-ico">' + I(ic) + '</div><div><div class="kpi-num">' + n + '</div><div class="kpi-lbl">' + l + '</div><div class="kpi-delta flat">' + d + '</div></div></div>'; }
    document.getElementById('akKpi').innerHTML = k('info', 'fa-solid fa-calendar-day', bugun.length, 'Bugün Planlanan', gon.length + ' gönderildi' + (sira ? ' · sıradaki ' + (sira.gun === BUGUN ? '' : gunYaz(sira.gun) + ' ') + saat(sira.saat) : ''))
      + k('ok', 'fa-solid fa-calendar-week', mine.filter(function(a){ return a.durum !== 'iptal'; }).length, 'Bu Hafta', '30 Kas – 6 Ara')
      + k('warm', 'fa-solid fa-triangle-exclamation', sorun.length, 'Hata ve Bekletilen', sorun.filter(function(a){ return a.durum === 'hata'; }).length + ' hata · ' + sorun.filter(function(a){ return a.durum === 'bekletiliyor'; }).length + ' bağlantı bekliyor')
      + k(cak.length ? 'warm' : '', 'fa-solid fa-code-merge', cak.length / 2, 'Çakışma', cak.length ? 'aynı hesapta 10 dakikadan yakın' : 'çakışma yok');
    var b = document.getElementById('akCakisma'), c = cakismalar();
    var ilk = Object.keys(c).filter(function(id){ var x = VERI.filter(function(a){ return a.id === id; })[0]; return x && (S.kapsam === 'hepsi' || x.mod === T.mod); })[0];
    var cc = ilk ? VERI.filter(function(a){ return a.id === ilk; })[0] : null, ikinci = ilk ? c[ilk] : null;
    if(cc){ b.hidden = false; b.innerHTML = I('fa-solid fa-code-merge') + '<span><b>Çakışma: ' + esc(MOD[cc.mod].ad) + ' · ' + PAD[cc.pl] + ' · ' + gunYaz(cc.gun) + ' ' + saat(cc.saat) + ' ve ' + saat(ikinci.saat) + '.</b> Aynı hesaba 10 dakikadan sık gönderi yapılmaz; ikinci gönderi sıradaki boşluğa kaydırılabilir.</span><button type="button" class="btn btn-ghost btn-sm kb-bant-eylem" data-ak-kaydir="' + ikinci.id + '">' + I('fa-solid fa-forward') + 'Sonraki Uygun Saate Kaydır</button>'; }
    else b.hidden = true;
  }
  function sayaclar(){
    document.querySelectorAll('[data-ak-durum]').forEach(function(c){ var k = c.getAttribute('data-ak-durum'); c.querySelector('.ch-cnt').textContent = VERI.filter(function(a){ return suz(a, true) && (k === 'hepsi' || a.durum === k); }).length; c.classList.toggle('is-on', k === S.durum); });
  }

  function hafta(){
    var bas = gunEkle(HAFTA0, S.hafta * 7), gunler = []; for(var i = 0; i < 7; i++) gunler.push(gunEkle(bas, i));
    document.getElementById('akAralik').textContent = gunYaz(gunler[0]) + ' – ' + gunYaz(gunler[6]) + ' ' + gunler[6].slice(0, 4);
    var h = '<div class="mt-takvim-kap" tabindex="0" aria-label="Haftalık takvim"><div class="mt-takvim"><div class="mt-tk-kose"></div>';
    gunler.forEach(function(g, i){ h += '<div class="mt-tk-gun' + (g === BUGUN ? ' is-bugun' : '') + '"><b>' + GUN_AD[i] + '</b><span>' + gunYaz(g) + '</span></div>'; });
    for(var s = 8; s <= 21; s++){
      h += '<div class="mt-tk-saat">' + (s < 10 ? '0' : '') + s + '.00</div>';
      gunler.forEach(function(g){
        var o = VERI.filter(function(a){ return a.gun === g && +a.saat.split(':')[0] === s && suz(a); }).sort(function(a, b){ return a.saat < b.saat ? -1 : 1; });
        var simdi = g === BUGUN && +M.simdi[1].split(':')[0] === s;
        h += '<div class="mt-tk-hucre' + (g === BUGUN ? ' is-bugun' : '') + (g < BUGUN || (g === BUGUN && s < +M.simdi[1].split(':')[0]) ? ' is-gecmis' : '') + '">' + (simdi ? '<span class="mt-simdi" style="top:' + (+M.simdi[1].split(':')[1] / 60 * 100) + '%"></span>' : '')
          + o.slice(0, 3).map(oge).join('') + (o.length > 3 ? '<button type="button" class="mt-fazla" data-ak-gun="' + g + '">+' + (o.length - 3) + ' gönderi</button>' : '') + '</div>';
      });
    }
    h += '</div></div>';
    var bos = !VERI.some(function(a){ return gunler.indexOf(a.gun) > -1 && suz(a); });
    if(bos) h += '<div class="pnl-empty"><div class="pe-ico">' + I('fa-solid fa-calendar') + '</div><h2>Bu haftada gönderi yok</h2><p>Süzgeçleri değiştirin ya da “Bugün”e dönün. Yeni gönderi zamanlandıkça burada görünür.</p></div>';
    return h + '<div class="mt-lejant-sat">' + Object.keys(DUR).map(function(k){ return '<span class="mt-oge d-' + k + ' is-lejant">' + DUR[k][1] + '</span>'; }).join('') + '<span class="mt-lejant-not">' + I('fa-solid fa-triangle-exclamation') + ' çakışma</span></div>';
  }
  function ay(){
    document.getElementById('akAralik').textContent = 'Aralık 2026';
    var h = '<div class="mt-ay">' + GUN_AD.map(function(g){ return '<div class="mt-ay-bas">' + g + '</div>'; }).join('');
    var bas = '2026-11-30';
    for(var i = 0; i < 35; i++){
      var g = gunEkle(bas, i), o = VERI.filter(function(a){ return a.gun === g && suz(a); }).sort(function(a, b){ return a.saat < b.saat ? -1 : 1; });
      h += '<div class="mt-ay-gun' + (g === BUGUN ? ' is-bugun' : '') + (g.slice(5, 7) !== '12' ? ' is-disari' : '') + '"><button type="button" class="mt-ay-no" data-ak-gun="' + g + '">' + +g.slice(8) + '</button>'
        + o.slice(0, 2).map(oge).join('') + (o.length > 2 ? '<button type="button" class="mt-fazla" data-ak-gun="' + g + '">+' + (o.length - 2) + '</button>' : '') + '</div>';
    }
    return h + '</div>';
  }
  function liste(){
    var gunler = []; for(var i = 0; i < 7; i++) gunler.push(gunEkle(gunEkle(HAFTA0, S.hafta * 7), i));
    document.getElementById('akAralik').textContent = gunYaz(gunler[0]) + ' – ' + gunYaz(gunler[6]) + ' ' + gunler[6].slice(0, 4);
    var o = VERI.filter(function(a){ return gunler.indexOf(a.gun) > -1 && suz(a); }).sort(function(a, b){ return (a.gun + a.saat) < (b.gun + b.saat) ? -1 : 1; });
    if(!o.length) return '<div class="pnl-empty"><div class="pe-ico">' + I('fa-solid fa-list') + '</div><h2>Bu süzgeçlerle gönderi yok</h2><p>Durum, mecra ya da aramayı değiştirin.</p></div>';
    var h = '', son = '';
    o.forEach(function(a){
      if(a.gun !== son){ son = a.gun; var d = new Date(a.gun + 'T12:00:00Z').getUTCDay(); h += '<div class="mt-ls-gun' + (a.gun === BUGUN ? ' is-bugun' : '') + '">' + ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'][d] + ' · ' + gunYaz(a.gun) + (a.gun === BUGUN ? ' · bugün' : '') + '</div>'; }
      h += '<div class="mt-ls-satir' + (S.sec === a.id ? ' is-sec' : '') + '" data-ak-oge="' + a.id + '" role="button" tabindex="0"><span class="mt-ls-saat">' + saat(a.saat) + '</span>'
        + '<span class="mt-ls-ana"><b>' + esc(a.baslik) + (a.cak ? ' ' + I('fa-solid fa-triangle-exclamation mt-oge-uyari') : '') + '</b><small>' + I(T.pik(a.pl)) + ' ' + PAD_(a.pl) + ' · ' + esc(a.hesap) + ' · ' + esc(a.kalip) + (S.kapsam === 'hepsi' ? ' · ' + esc(MOD[a.mod].ad) : '') + (a.hata ? ' · <span class="hata">' + esc(a.hata) + '</span>' : '') + '</small></span>'
        + '<span class="pstat ' + DUR[a.durum][0] + '">' + DUR[a.durum][1] + '</span>'
        + (a.durum === 'hata' ? '<button type="button" class="btn btn-ghost btn-sm" data-ak-eylem="tekrar" data-id="' + a.id + '" data-mt-yetki="yayinlar">' + I('fa-solid fa-rotate-right') + 'Yeniden Dene</button>' : '') + '</div>';
    });
    return '<div class="mt-liste">' + h + '</div>';
  }
  function detay(a){
    var t = document.getElementById('akDetay'); if(!t) return;
    var m = MOD[a.mod], d = DUR[a.durum];
    t.setAttribute('data-baslik', a.baslik); t.setAttribute('data-alt', m.ad + ' · ' + PAD_(a.pl) + ' · ' + gunYaz(a.gun) + ' ' + saat(a.saat));
    var ey = { zamanlandi: [['duzenle', 'fa-solid fa-pen', 'Düzenle', 'hazirlar'], ['simdi', 'fa-solid fa-paper-plane', 'Şimdi Gönder', 'yayinlar'], ['iptal', 'fa-solid fa-ban', 'İptal Et', 'yayinlar']],
      hata: [['tekrar', 'fa-solid fa-rotate-right', 'Yeniden Dene', 'yayinlar'], ['duzenle', 'fa-solid fa-pen', 'Düzenle ve Gönder', 'hazirlar'], ['bagla', 'fa-solid fa-link', 'Yeniden Bağla', 'yonetir']],
      bekletiliyor: [['bagla', 'fa-solid fa-link', 'Yeniden Bağla', 'yonetir'], ['duzenle', 'fa-solid fa-pen', 'Düzenle', 'hazirlar']],
      gonderildi: [['gor', 'fa-solid fa-arrow-up-right-from-square', 'Mecrada Gör', 'gorur'], ['kopya', 'fa-solid fa-clone', 'Kopyasını Oluştur', 'hazirlar']],
      iptal: [['planla', 'fa-solid fa-calendar-plus', 'Yeniden Planla', 'hazirlar']],
      taslak: [['planla', 'fa-solid fa-calendar-plus', 'Zamanla', 'yayinlar'], ['duzenle', 'fa-solid fa-pen', 'Düzenle', 'hazirlar'], ['sil', 'fa-solid fa-trash', 'Taslağı Sil', 'hazirlar']] }[a.durum];
    if(a.durum === 'zamanlandi') ey.splice(1, 0, ['saat', 'fa-solid fa-clock', 'Saati Değiştir', 'hazirlar']);
    t.innerHTML = '<div class="kb-fs"><dl class="kb-ozet-dl"><dt>Durum</dt><dd><span class="pstat ' + d[0] + '">' + d[1] + '</span></dd><dt>Modül</dt><dd>' + esc(m.ad) + '</dd><dt>Mecra</dt><dd>' + I(T.pik(a.pl)) + ' ' + PAD_(a.pl) + ' · ' + esc(a.hesap) + '</dd><dt>Zaman</dt><dd>' + gunYaz(a.gun) + ' ' + a.gun.slice(0, 4) + ' · ' + saat(a.saat) + '</dd><dt>Kalıp</dt><dd>' + esc(a.konsept) + ' › ' + esc(a.kalip) + '</dd><dt>Hazırlayan</dt><dd>' + (a.ai ? 'AI taslağı · editör onayladı' : 'Editör') + '</dd>'
      + (a.hata ? '<dt>Hata</dt><dd class="hata">' + esc(a.hata) + '</dd>' : '') + (a.not ? '<dt>Not</dt><dd>' + esc(a.not) + '</dd>' : '') + '</dl></div>'
      + (a.cak ? '<div class="kb-bant uyari">' + I('fa-solid fa-code-merge') + '<span>Aynı hesapta 10 dakikadan yakın başka bir gönderi var.</span></div>' : '')
      + '<div class="kb-kap-alt-cubuk">' + ey.map(function(x){ return '<button type="button" class="btn ' + (x[0] === 'tekrar' || x[0] === 'bagla' ? 'btn-acc' : 'btn-ghost') + ' btn-sm' + (x[0] === 'iptal' ? ' danger' : '') + '" data-ak-eylem="' + x[0] + '" data-id="' + a.id + '" data-mt-yetki="' + x[3] + '">' + I(x[1]) + x[2] + '</button>'; }).join('') + '</div>';
    if(window.kbAc) window.kbAc('akDetay', 'cekmece'); setTimeout(function(){ if(T.yetki) T.yetki(); }, 20);
  }
  function PAD_(p){ return ((T.PL || {})[p] || {}).ad || PAD[p] || p; }
  function saatForm(a, planla){
    var gunler = []; for(var i = 0; i < 14; i++){ var g = gunEkle(BUGUN, i); gunler.push([g, (i === 0 ? 'Bugün · ' : i === 1 ? 'Yarın · ' : '') + gunYaz(g) + ' ' + ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'][new Date(g + 'T12:00:00Z').getUTCDay()]]); }
    T.ac(planla ? 'Zamanla' : 'Saati Değiştir', esc(a.baslik) + ' · ' + PAD_(a.pl),
      '<div class="kb-fs"><div class="kb-fs-tt">Yeni zaman</div>' + T.secimHtml('azGun', 'Gün', gunler, a.gun >= BUGUN ? a.gun : BUGUN) + T.alan('azSaat', 'Saat', saat(a.saat), { zorunlu: 1, yer: '14.30', ipucu: 'SS.DD biçiminde · yayın penceresi 08.00–22.00' }) + '</div>'
      + '<p class="fhint">Aynı hesapta 10 dakikadan yakın gönderi varsa kayıt sırasında uyarılırsınız.</p>',
      '<button type="button" class="btn btn-acc btn-sm" data-ak-eylem="saatKaydet" data-id="' + a.id + '" data-planla="' + (planla ? 1 : 0) + '">' + I('fa-solid fa-floppy-disk') + 'Kaydet</button>');
  }
  function saatKaydet(a, planla){
    var g = T.deger('azGun'), st = T.deger('azSaat').replace(':', '.'), mm = st.match(/^(\d{1,2})\.(\d{2})$/);
    if(!mm || +mm[1] > 23 || +mm[2] > 59) return T.hata('azSaat', 'Saat SS.DD biçiminde olmalı (örn. 14.30)');
    if(+mm[1] < 8 || +mm[1] >= 22) return T.hata('azSaat', 'Yayın penceresi 08.00–22.00; bu saat dışında gönderi zamanlanmaz');
    var yeni = (mm[1].length < 2 ? '0' : '') + mm[1] + ':' + mm[2];
    if(g === BUGUN && yeni <= M.simdi[1]) return T.hata('azSaat', 'Geçmiş bir saate zamanlanamaz');
    var cak = VERI.filter(function(b){ return b !== a && b.mod === a.mod && b.pl === a.pl && b.hesap === a.hesap && b.gun === g && b.durum !== 'iptal' && Math.abs(dk(b.saat) - dk(yeni)) < 10; })[0];
    if(cak) return T.hata('azSaat', 'Aynı hesapta ' + saat(cak.saat) + '\'de gönderi var; en az 10 dakika aralık bırakın');
    var once = gunYaz(a.gun) + ' ' + saat(a.saat) + ' · ' + DUR[a.durum][1];
    degis(a, { gun: g, saat: yeni, durum: (planla || a.durum === 'taslak') ? 'zamanlandi' : a.durum, not: '' });
    T.iz(planla ? 'Gönderi zamanlandı' : 'Gönderi saati değişti', a.baslik + ' · ' + PAD_(a.pl), once, gunYaz(g) + ' ' + saat(yeni), a.mod); T.kapat(); ciz(); bildir('Gönderi ' + gunYaz(g) + ' ' + saat(yeni) + ' için zamanlandı');
  }
  function ciz(){
    cakismalar(); sayaclar(); kpi();
    document.querySelectorAll('[data-ak-gorunum]').forEach(function(c){ c.classList.toggle('is-on', c.getAttribute('data-ak-gorunum') === S.gorunum); });
    document.querySelectorAll('[data-ak-kapsam]').forEach(function(c){ c.classList.toggle('is-on', c.getAttribute('data-ak-kapsam') === S.kapsam); });
    document.getElementById('akGovde').innerHTML = S.gorunum === 'ay' ? ay() : S.gorunum === 'liste' ? liste() : hafta();
    if(T.yetki) T.yetki(document.getElementById('akGovde'));
  }
  function bul(id){ return VERI.filter(function(a){ return a.id === id; })[0]; }
  document.addEventListener('click', function(e){
    var x;
    if((x = e.target.closest('[data-ak-durum]'))){ S.durum = x.getAttribute('data-ak-durum'); ciz(); return; }
    if((x = e.target.closest('[data-ak-kapsam]'))){ S.kapsam = x.getAttribute('data-ak-kapsam'); ciz(); return; }
    if((x = e.target.closest('[data-ak-gorunum]'))){ S.gorunum = x.getAttribute('data-ak-gorunum'); ciz(); return; }
    if((x = e.target.closest('[data-ak-hafta]'))){ var v = +x.getAttribute('data-ak-hafta'); S.hafta = v === 0 ? 0 : S.hafta + v; ciz(); return; }
    if((x = e.target.closest('[data-ak-pl]'))){ var p = x.getAttribute('data-ak-pl'); S.pl[p] = S.pl[p] ? 0 : 1; x.classList.toggle('is-on', !!S.pl[p]); x.setAttribute('aria-pressed', !!S.pl[p]); ciz(); return; }
    if((x = e.target.closest('[data-ak-gun]'))){ S.gorunum = 'liste'; S.hafta = Math.floor((Date.parse(x.getAttribute('data-ak-gun')) - Date.parse(HAFTA0)) / 864e5 / 7); ciz(); return; }
    if((x = e.target.closest('[data-ak-kaydir]'))){ var a = bul(x.getAttribute('data-ak-kaydir')); var yeni = dk(a.saat) + 10; var eskiS = a.saat; degis(a, { saat: (Math.floor(yeni / 60) < 10 ? '0' : '') + Math.floor(yeni / 60) + ':' + (yeni % 60 < 10 ? '0' : '') + yeni % 60 }); T.iz('Gönderi kaydırıldı (çakışma)', a.baslik + ' · ' + PAD_(a.pl), eskiS, a.saat, a.mod); ciz(); bildir('Gönderi saat ' + saat(a.saat) + ' olarak kaydırıldı; çakışma giderildi'); return; }
    if((x = e.target.closest('[data-ak-eylem]'))){ if(x.disabled) return; var a2 = bul(x.getAttribute('data-id')), k = x.getAttribute('data-ak-eylem');
      if(k === 'duzenle' || k === 'kopya'){ location.href = 'gonderi.html'; return; }
      if(k === 'saat' || k === 'planla'){ saatForm(a2, k === 'planla'); return; }
      if(k === 'saatKaydet'){ saatKaydet(a2, x.getAttribute('data-planla') === '1'); return; }
      if(k === 'sil'){ degis(a2, { durum: 'iptal', not: 'Taslak silindi · ' + T.kisi.ad }); T.iz('Taslak silindi', a2.baslik + ' · ' + PAD_(a2.pl), 'Taslak', 'Silindi', a2.mod); T.kapat(); ciz(); bildir('Taslak silindi'); return; }
      if(k === 'bagla'){ location.href = 'entegrasyonlar.html'; return; }
      if(k === 'tekrar'){ degis(a2, { durum: 'gonderildi', hata: '' }); T.iz('Gönderi yeniden denendi', a2.baslik + ' · ' + PAD_(a2.pl), 'Hata', 'Gönderildi', a2.mod); bildir('Yeniden denendi ve gönderildi; denetim izine yazıldı'); }
      if(k === 'simdi'){ bildir('Sıraya alındı ve gönderildi; denetim izine yazıldı'); }
      if(k === 'iptal'){ degis(a2, { durum: 'iptal', not: T.kisi.ad + ' iptal etti' }); T.iz('Gönderi iptal edildi', a2.baslik + ' · ' + PAD_(a2.pl), 'Zamanlandı', 'İptal', a2.mod); bildir('Gönderi iptal edildi; Yayın Akışı\'nda “İptal Edildi” olarak kalır'); }
      if(k === 'simdi'){ degis(a2, { durum: 'gonderildi' }); T.iz('Gönderi hemen gönderildi', a2.baslik + ' · ' + PAD_(a2.pl), 'Zamanlandı', 'Gönderildi', a2.mod); }
      if(k === 'gor'){ bildir('Gönderi mecrada yeni sekmede açılır (prototip)', 'bilgi'); }
      if(window.kbKapat && (k === 'tekrar' || k === 'iptal' || k === 'simdi')) window.kbKapat(); ciz(); if(T.menuSay) T.menuSay(); return; }
    if((x = e.target.closest('[data-ak-oge]'))){ var a3 = bul(x.getAttribute('data-ak-oge')); if(a3){ S.sec = a3.id; detay(a3); ciz(); } }
  });
  document.addEventListener('keydown', function(e){ var x = e.target.closest && e.target.closest('.mt-ls-satir'); if(x && (e.key === 'Enter' || e.key === ' ')){ e.preventDefault(); x.click(); } });
  var ara = document.getElementById('akAra'); if(ara) ara.addEventListener('input', function(){ S.ara = ara.value.trim().toLocaleLowerCase('tr'); ciz(); });
  function bas(){ ciz(); }
  if(document.readyState === 'complete') setTimeout(bas, 0); else window.addEventListener('load', function(){ setTimeout(bas, 0); });
})();
