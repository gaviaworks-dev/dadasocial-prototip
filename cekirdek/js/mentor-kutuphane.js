/* Dada Mentor · Kütüphane
   - Konseptler ve kalıplar: ekle, düzenle (yeni sürüm), çoğalt, arşivle / geri al, ayrıntı
   - Kalıp formu (çekmece, 8 sekme): Temel · Mecralar ve format · Zamanlama ve kaynak · Alanlar · Metin iskeleti · Görsel · AI talimatı · Önizleme
   - Görsel havuzu: lisans ve içerik kontrolüyle yükleme (dosya seçilir, küçük önizleme saklanır), varsayılan yap, havuzdan çıkar
   Kurallar: konsept ilk kalıbıyla oluşur · yayımlanmış gönderi eski sürümde kalır · ticari lisans + "yazı/logo/arma/tanınır yüz yok" olmadan görsel havuza girmez.
   Saklama: kalıba özel alanlar V.kalip.degis[id] (mentor.veri); dokümandaki 42 durumun kaynak/tetik/sıklık/yer/mecra alanları Kaynak Kuralları ile
   aynı yerde (localStorage mtKural). Doküman durumunda yalnız dokümandan farklı olan saklanır: "Düzenlendi" rozeti ve "Dokümana Dön" buna dayanır. */
(function(){
  var M = window.MENTOR, T = window.MT; if(!M || !T) return;
  var V = T.V, m = T.MOD[T.mod], BAS = window.MENTOR_BASLANGIC || [];
  var K = window.MENTOR_KALIP, KR = window.MENTOR_KURAL;
  var esc, I, bildir, pik, pad;
  var S = { kon: 'hepsi', ara: '', arsiv: false, mt: null, onPl: null };
  var GOR = '../../veri/gorsel/', KGOR = GOR + 'kalip/';
  function alanlar(kp, kon){ if(kp.alanlar) return kp.alanlar; var A = M.alanlar || {}; for(var k in A){ if(kon.ad.indexOf(k.split(' ')[0]) === 0) return A[k]; } return A['Mentorluk'] || []; }
  function hassas(kp, kon){ return kp.hassas != null ? kp.hassas : /^(Diyetisyen|Antrenör)/.test(kon.ad); }
  function havuzSay(kp){ var n = 0; for(var i = 0; i < kp.id.length; i++) n += kp.id.charCodeAt(i); return 6 + n % 19 + gorseller().filter(function(g){ return g.kalip === kp.id; }).length; }
  function tumKalip(){ var l = []; m.konseptler.forEach(function(k, ki){ k.kaliplar.forEach(function(p, pi){ l.push({ k: k, p: p, ki: ki, pi: pi }); }); }); return l; }
  function bul(id){ return tumKalip().filter(function(x){ return x.p.id === id; })[0]; }
  function kDegis(p, ek){ var d = (V.kalip.degis = V.kalip.degis || {}); d[p.id] = d[p.id] || {}; for(var k in ek){ d[p.id][k] = ek[k]; p[k] = ek[k]; } T.sakla(); }
  function trk(s){ return String(s || '').toLocaleLowerCase('tr'); }
  function js(o){ return JSON.stringify(o == null ? null : o); }

  /* ---------- mecralar, formatlar, ölçüler (doküman: mecra tabloları) ---------- */
  var MEC = [['x', 'X', 'fa-brands fa-x-twitter'], ['nsosyal', 'NSosyal', 'fa-solid fa-n'], ['instagram', 'Instagram', 'fa-brands fa-instagram'], ['facebook', 'Facebook', 'fa-brands fa-facebook'], ['telegram', 'Telegram', 'fa-brands fa-telegram'], ['linkedin', 'LinkedIn', 'fa-brands fa-linkedin'], ['youtube', 'YouTube', 'fa-brands fa-youtube'], ['pinterest', 'Pinterest', 'fa-brands fa-pinterest']];
  var MAD = {}, MID = {}; MEC.forEach(function(x){ MAD[x[0]] = x; MID[x[1]] = x[0]; });
  var ORAN = { '45': ['4:5', .8], '916': ['9:16', .5625], '23': ['2:3', .6667], '169': ['16:9', 1.7778], '191': ['1.91:1', 1.91] };
  var ORS = ['45', '916', '23', '169', '191'];
  var DOC_BOY = { '45': [1080, 1350], '916': [1080, 1920], '23': [1080, 1620] }; /* kalıp tasarımlarının çizildiği boyut (Gönderi ekranıyla aynı) */
  var FMT = {
    x: [['x-gonderi', 'Gönderi', '45', '1080×1350'], ['x-yatay', 'Yatay', '169', '1600×900'], ['x-video', 'Video', '916', '1080×1920 · 15–60 sn']],
    nsosyal: [['ns-gonderi', 'Gönderi', '45', '1080×1350'], ['ns-yatay', 'Yatay', '169', '1600×900'], ['ns-hikaye', 'Hikâye', '916', '1080×1920'], ['ns-video', 'Video', '916', '1080×1920 · 15–60 sn']],
    instagram: [['ig-gonderi', 'Gönderi', '45', '1080×1350'], ['ig-karusel', 'Karusel', '45', '1080×1350 · 5–8 slayt'], ['ig-reels', 'Reels', '916', '1080×1920 · 15–60 sn'], ['ig-story', 'Story', '916', '1080×1920']],
    facebook: [['fb-akis', 'Akış', '45', '1080×1350'], ['fb-link', 'Link gönderisi', '191', '1200×630'], ['fb-reels', 'Reels ve story', '916', '1080×1920']],
    telegram: [['tg-gonderi', 'Gönderi', '45', '1080×1350'], ['tg-album', 'Albüm', '45', '1080×1350 · en fazla 10 görsel'], ['tg-video', 'Video', '916', '1080×1920']],
    linkedin: [['li-gonderi', 'Gönderi', '45', '1080×1350'], ['li-yatay', 'Yatay', '191', '1200×627'], ['li-belge', 'Belge karusel', '45', 'PDF · sayfa 1080×1350']],
    youtube: [['yt-shorts', 'Shorts', '916', '1080×1920 · en fazla 3 dk'], ['yt-uzun', 'Uzun video', '169', '1920×1080'], ['yt-kapak', 'Kapak', '169', '1280×720']],
    pinterest: [['pin', 'Pin', '23', '1000×1500'], ['pin-video', 'Video pin', '916', '1080×1920']]
  };
  function fmtBul(pl, key){ return (FMT[pl] || []).filter(function(f){ return f[0] === key; })[0]; }
  /* doküman durumunda format, durum tablosundaki "Format" ve "Diğer mecralar" satırlarından türetilir */
  function fmtTuret(d, pl){
    var f = d.fmt || '', dm = d.dm || '', s = [], kar = /karusel/i.test(f), reels = /reels|9:16/i.test(f), story = /story/i.test(f), post = /post|gönderi/i.test(f) || (/4:5/.test(f) && !kar);
    if(pl === 'instagram'){ if(post) s.push('ig-gonderi'); if(kar) s.push('ig-karusel'); if(reels) s.push('ig-reels'); if(story) s.push('ig-story'); }
    if(pl === 'facebook'){ if(post || kar || !(reels || story)) s.push('fb-akis'); if(/FB[^·]*link/i.test(dm)) s.push('fb-link'); if(reels || /FB[^·]*(story|reels)/i.test(dm)) s.push('fb-reels'); }
    if(pl === 'x' || pl === 'nsosyal'){ var p0 = pl === 'x' ? 'x-' : 'ns-'; if(post || kar || !reels) s.push(p0 + 'gonderi'); if(reels) s.push(p0 + 'video'); }
    if(pl === 'telegram'){ if(post || !reels) s.push('tg-gonderi'); if(kar) s.push('tg-album'); if(reels && !post && !kar) s.push('tg-video'); }
    if(pl === 'linkedin'){ s.push('li-gonderi'); if(kar) s.push('li-belge'); }
    if(pl === 'youtube'){ if(reels || /shorts/i.test(dm) || !/uzun/i.test(dm)) s.push('yt-shorts'); if(/uzun video/i.test(dm)) s.push('yt-uzun'); if(/YouTube kapağı|uzun video/i.test(f + ' ' + dm)) s.push('yt-kapak'); }
    if(pl === 'pinterest') s.push('pin');
    return s.length ? s : [FMT[pl][0][0]];
  }
  function fmtSirala(pl, l){ return (FMT[pl] || []).map(function(f){ return f[0]; }).filter(function(k){ return l.indexOf(k) > -1; }); }

  /* ---------- doküman blokları (MENTOR_KURAL; yalnız okunur) ---------- */
  function blok(ad){ var b = null; ((KR && KR.GRUP) || []).forEach(function(g){ g.blok.forEach(function(x){ if(x.ad === ad) b = x; }); }); return b; }
  function sinir(pl){ return (KR && KR.SINIR && KR.SINIR[pl]) || { metin: 5000, hedef: null, hashtag: [0, 30], link: true }; }
  /* "Açıklama iskeleti" tablosu yer tutuculu iskelete çevrildi (sıra ve öğeler tablodaki gibi) */
  var ISK = {
    instagram: '{kanca}\n{ozet} {puf}\n{cagri}\n\n{hashtag}', facebook: '{bilgi}\n{soru}\n{baglanti}', x: '{kanca}\n{bilgi}\n\n{hashtag}',
    telegram: '*{baslik}*\n• {madde_1}\n• {madde_2}\n• {madde_3}\n{cagri}\n{baglanti}', linkedin: '{haber_ya_da_rakam}\n\n{sorun}\n\n{cozum}\n\n{sektore_soru}\n\n{hashtag}',
    youtube: '{baslik} | {marka}\n{ozet}\n{baglanti}\n\n{malzemeler}\n{adimlar}\n\n{hashtag}', pinterest: '{arama_basligi}\n{aciklama}', nsosyal: '{kanca}\n{bilgi}\n{baglanti}\n\n{hashtag}'
  };
  function iskDok(pl){ var b = blok('Açıklama iskeleti'), r = b && b.sat.filter(function(s){ return MID[s[0]] === pl; })[0]; return r ? r[1] + ' · ' + r[2] : ''; }
  function tagVars(pl){ return m.id === 'gastro' && pl !== 'telegram' && pl !== 'pinterest' && sinir(pl).hashtag[1] > 0 ? ['#dadagastro'] : []; }
  function tagHavuz(){ var l = ['#dadagastro'], b = blok('Hashtag setleri'); if(b) b.sat.forEach(function(s){ (s[1].match(/#[^\s#,]+/g) || []).forEach(function(t){ if(l.indexOf(t) < 0) l.push(t); }); }); return l; }
  /* hashtag seti eşlemesi (dokümanda durum → set eşlemesi yok; öneri, varsayım) */
  function tagSet(F){
    var b = blok('Hashtag setleri'); if(!b || !F) return null; var ad = F.doc || F.ad || '', kon = F.kon || '';
    var ic = function(n){ return b.sat.filter(function(s){ return s[0] === n; })[0]; };
    if(/Besin Değeri|Yaşam Modu/.test(ad)) return ic('Besin Değeri, Yaşam Modu'); if(/Bebek/.test(ad)) return ic('Bebek ve Çocuk'); if(/Yöresel/.test(ad)) return ic('Yöresel Lezzet');
    if(/Ortak Gönderi/.test(ad)) return ic('Ortak Gönderi'); if(/^Uygulama/.test(kon) || /^Uygulama/.test(F.kaynak || '')) return ic('Uygulama durumları');
    if(/Mutfak Sırları|Püf|sözlü|Ölçü|ansiklopedi|alternatif/i.test(F.kaynak || '') || /bilgi mecraları/.test(F.sik || '')) return ic('Bilgi durumları');
    if(/Tarif/i.test(ad + ' ' + (F.kaynak || ''))) return ic('Tarifler'); return null;
  }
  function cagriHavuz(){ var b = blok('Çağrı kütüphanesi'), l = []; if(b) b.sat.forEach(function(s){ s[1].split(' · ').forEach(function(c){ c = c.trim(); if(c && l.indexOf(c) < 0) l.push(c); }); }); return l; }
  function buyukIlk(s){ s = String(s).trim(); return s.charAt(0).toLocaleUpperCase('tr') + s.slice(1); }
  function alanHavuz(){ var l = [], ek = function(a){ a = buyukIlk(a); if(a && l.indexOf(a) < 0) l.push(a); };
    var b = blok('Ortak alanlar (tüm durumlar)'); if(b) b.sat.forEach(ek);
    var o = blok('Duruma özel alanlar'); if(o) o.sat.forEach(function(s){ s[1].replace(/\([^)]*\)/g, function(x){ return x.replace(/,/g, ';'); }).split(',').forEach(function(a){ ek(a.replace(/;/g, ',')); }); });
    var A = M.alanlar || {}; Object.keys(A).forEach(function(k){ A[k].forEach(function(a){ ek(a[0]); }); }); return l; }
  function ozelAlan(F){ var o = blok('Duruma özel alanlar'); if(!o || !F) return ''; var ad = F.doc || F.ad || '';
    var r = o.sat.filter(function(s){ return s[0].split(', ').some(function(n){ return n && (ad === n || (n.length > 6 && ad.indexOf(n) > -1)); }) || (/^Uygulama durumları/.test(s[0]) && /^Uygulama/.test(F.kon || '')); });
    return r.map(function(s){ return s[1]; }).join(' · '); }
  function sonVars(d0){ var b = blok('Sağlık ve beslenme dili'), v = ''; if(!b || !d0) return ''; b.sat.forEach(function(s){ var r = String(s[1]).match(/son satır:\s*"([^"]+)"/); if(r && d0.indexOf(s[0]) === 0) v = r[1]; }); return v; }
  function sonKural(d0){ var b = blok('Sağlık ve beslenme dili'), v = ''; if(!b || !d0) return ''; b.sat.forEach(function(s){ if(/son satır/.test(s[1]) && d0.indexOf(s[0]) === 0) v = s[1]; }); return v; }
  function aiVars(d0){ var b = blok('Özel durumların dili'), v = []; if(!b || !d0) return ''; b.sat.forEach(function(s){ if(s[0].split(', ').some(function(n){ return d0.indexOf(n) > -1; })) v.push(s[1]); }); return v.join(' '); }
  function tetik(n){ return n === 4 || n === 19 ? 'takvim' : n >= 11 ? 'elle' : 'olay'; }
  var KAPI = { olay: ['fa-solid fa-bolt', 'Olay', 'Kayıt yayınlanınca taslak düşer'], takvim: ['fa-solid fa-calendar-day', 'Takvim', 'Zamanı gelince arşivden seçilir'], elle: ['fa-solid fa-hand', 'Elle', 'Ekip hazırlar'] };
  var YER = ['Akış gönderisi', 'Karusel', 'Reels', 'Story', 'Ortak gönderi'];

  /* ---------- zaman: dokümandaki "Instagram" satırı ↔ gün, saat, ayın haftası, yer ---------- */
  var GUN = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'], GK = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
  function saatNorm(v){ var r = String(v || '').trim().match(/^(\d{1,2})(?:[.:,]?(\d{2}))?$/); if(!r) return ''; var h = +r[1], d = r[2] == null ? 0 : +r[2]; if(h > 23 || d > 59) return ''; return (h < 10 ? '0' : '') + h + '.' + (d < 10 ? '0' : '') + d; }
  function coz(ig){ ig = String(ig || ''); var g = [], s = [], h = [], r;
    var rg = /(Pazartesi|Salı|Çarşamba|Perşembe|Cumartesi|Cuma|Pazar)(?![a-zçğıöşü])/g; while((r = rg.exec(ig))) if(g.indexOf(r[1]) < 0) g.push(r[1]);
    var rs = /(\d{1,2})[:.](\d{2})/g; while((r = rs.exec(ig))){ var v = saatNorm(r[0]); if(v && s.indexOf(v) < 0) s.push(v); }
    var rh = /Hf(\d)/g; while((r = rh.exec(ig))) if(h.indexOf('Hf' + r[1]) < 0) h.push('Hf' + r[1]);
    g.sort(function(a, b){ return GUN.indexOf(a) - GUN.indexOf(b); }); h.sort();
    return { gun: g, saat: s, hafta: h, yer: /Reels/.test(ig) ? 'Reels' : /story/i.test(ig) ? 'Story' : /karusel/i.test(ig) ? 'Karusel' : /collab/i.test(ig) ? 'Ortak gönderi' : 'Akış gönderisi' }; }
  function listeYaz(a){ return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' ve ' + a[a.length - 1]; }
  function birles(z, not){ var p = []; if(z.gun.length) p.push(listeYaz(z.gun)); if(z.saat.length) p.push(z.saat.join(', ')); if(z.yer && z.yer !== 'Akış gönderisi') p.push(z.yer);
    var s = p.join(' '); if(z.hafta.length) s += (s ? ' ' : '') + '(' + listeYaz(z.hafta) + ')'; if(not) s += (s ? ' · ' : '') + not; return s; }

  /* ---------- kayıt: doküman + Kaynak Kuralları (mtKural) + kütüphane kaydı (V.kalip.degis) ---------- */
  function docAd(p){ if(!K || m.id !== 'gastro' || !/^gastro-\d+-\d+$/.test((p && p.id) || '')) return null; var a = p.durum || p.ad; return K.d[a] ? a : null; }
  function kurOku(){ try{ return JSON.parse(localStorage.getItem('mtKural') || '{}') || {}; }catch(e){ return {}; } }
  function kurYaz(D){ try{ localStorage.setItem('mtKural', JSON.stringify(D)); }catch(e){} }
  function kayit(x, ham){
    var p = x ? x.p : {}, k = x ? x.k : null, d0 = x ? docAd(p) : null, d = d0 ? K.d[d0] : null;
    var o = d0 ? ((!ham && (V.kalip.degis || {})[p.id]) || {}) : p, kr = (d0 && !ham && kurOku()[d0]) || {};
    var v = function(a, dv, def){ return o[a] != null ? o[a] : (dv != null ? dv : def); };
    var F = { id: p.id || null, doc: d0, n: d ? d.n : null, kon: k ? k.ad : null, ad: d0 || p.ad || '', surum: p.surum || 1, arsiv: !!p.arsiv, yeni: !!p.yeni };
    F.aciklama = v('aciklama', d && d.ne, ''); F.ton = v('ton', null, m.id === 'campus' ? 'Friendly, clear, international' : 'Sıcak, pratik, kısa cümleler');
    F.hassas = d0 ? (o.hassas != null ? !!o.hassas : hassas({}, k)) : (x ? !!hassas(p, k) : false);
    F.mec = d0 ? (kr.m || d.m).map(function(n){ return MID[n]; }).filter(Boolean) : (p.mec ? p.mec.slice() : (x ? BAS.filter(function(b){ return MAD[b]; }) : []));
    F.mec = MEC.map(function(a){ return a[0]; }).filter(function(a){ return F.mec.indexOf(a) > -1; });
    var bc = v('bicim', null, {}); F.bicim = {}; F.mec.forEach(function(pl){ F.bicim[pl] = bc[pl] ? bc[pl].slice() : (d ? fmtTuret(d, pl) : [FMT[pl][0][0]]); });
    F.sik = d0 ? (kr.sik != null ? kr.sik : d.sik) : (p.sik || '');
    var ig = d0 ? (kr.ig != null ? kr.ig : d.ig) : (p.ig || ''), z = (!d0 && p.gun) ? { gun: p.gun.slice(), saat: (p.saat || []).slice(), hafta: (p.hafta || []).slice(), yer: p.igYer || 'Akış gönderisi' } : coz(ig);
    F.ig = ig; F.gun = z.gun; F.saat = z.saat; F.hafta = z.hafta; F.yer = z.yer; F.planNot = v('planNot', null, '');
    F.dm = d0 ? (kr.dm != null ? kr.dm : (d.dm || '')) : (p.dm || ''); F.igDok = d ? d.ig : ''; F.dmDok = d ? (d.dm || '') : '';
    F.kapi = d0 ? (kr.t || d.t || tetik(d.n)) : (p.kapi || 'elle'); F.kaynak = d0 ? (kr.kaynak != null ? kr.kaynak : d.kaynak) : (p.kaynak || '');
    var al = d0 ? (o.alanlar || alanlar({}, k)) : (x ? alanlar(p, k) : []);
    F.alTur = {}; al.forEach(function(a){ F.alTur[a[0]] = a[1]; }); F.zor = al.filter(function(a){ return a[2]; }).map(function(a){ return a[0]; }); F.ops = al.filter(function(a){ return !a[2]; }).map(function(a){ return a[0]; });
    var ik = v('isk', null, {}), tg = v('tag', null, {}); F.isk = {}; F.tag = {};
    F.mec.forEach(function(pl){ F.isk[pl] = ik[pl] != null ? ik[pl] : ISK[pl]; F.tag[pl] = tg[pl] ? tg[pl].slice() : tagVars(pl); });
    F.son = v('son', sonVars(d0), ''); F.cagri = v('cagri', null, '');
    var la = o.altlar || null;
    if(!la && d) la = (o.alt || d.alts.map(function(a){ return a.ad; })).map(function(ad){ var i = d.alts.map(function(a){ return a.ad; }).indexOf(ad); return { ad: ad, dk: i > -1 ? d0 + '|' + i : null, g: {} }; });
    if(!la) la = (p.alt || []).map(function(a){ return { ad: a, dk: null, g: {} }; });
    F.altlar = JSON.parse(JSON.stringify(la)); F.havuz = v('havuz', null, 'kendi'); F.ai = v('ai', aiVars(d0), '');
    return F;
  }
  /* saklanan biçim (karşılaştırma için sıralı ve yalnız seçili mecralar) */
  function disa(F){
    var al = F.zor.map(function(a){ return [a, F.alTur[a] || 'metin', 1]; }).concat(F.ops.map(function(a){ return [a, F.alTur[a] || 'metin', 0]; }));
    var bc = {}, ik = {}, tg = {}; F.mec.forEach(function(pl){ bc[pl] = fmtSirala(pl, F.bicim[pl] || []); ik[pl] = F.isk[pl] || ''; tg[pl] = (F.tag[pl] || []).slice(); });
    var r = { aciklama: F.aciklama, ton: F.ton, hassas: !!F.hassas, bicim: bc, planNot: F.planNot, alanlar: al, isk: ik, tag: tg, son: F.son, cagri: F.cagri,
      altlar: F.altlar.map(function(a){ return { ad: a.ad, dk: a.dk || null, g: a.g || {} }; }), alt: F.altlar.map(function(a){ return a.ad; }), havuz: F.havuz || 'kendi', ai: F.ai };
    if(!F.doc){ r.ad = F.ad; r.mec = F.mec.slice(); r.sik = F.sik; r.gun = F.gun.slice(); r.saat = F.saat.slice(); r.hafta = F.hafta.slice(); r.igYer = F.yer; r.ig = birles(F, F.planNot); r.dm = F.dm; r.kapi = F.kapi; r.kaynak = F.kaynak; }
    return r;
  }
  function duzenlendi(p){ var d0 = docAd(p); if(!d0) return false; var o = (V.kalip.degis || {})[p.id] || {}, kr = kurOku()[d0] || {};
    return Object.keys(o).some(function(k){ return k !== 'arsiv' && k !== 'surum'; }) || Object.keys(kr).some(function(k){ return k !== 'acik'; }); }
  function tasarimHtml(dk, r, gen){ /* dokümandaki kalıp tasarımı: gen px genişliğe ölçekli */
    if(!dk || !K || !DOC_BOY[r]) return ''; var s = dk.split('|'), D = K.d[s[0]], A = D && D.alts[+s[1]]; if(!A || !A.f || !A.f[r]) return '';
    var b = DOC_BOY[r]; return '<div class="kf-tas" data-w="' + b[0] + '" style="width:' + b[0] + 'px;height:' + b[1] + 'px' + (gen ? ';transform:scale(' + (gen / b[0]) + ')' : '') + '">' + A.f[r].replace(/@@(\w+)@@/g, function(_, x){ return KGOR + x + (x === 'ikon' ? '.png' : '.jpg'); }) + '</div>'; }
  function kapak(F){ var r = null; F.altlar.some(function(a){ var g = a.g || {}; return ['45', '916', '23'].concat(ORS).some(function(o){ if(g[o]){ r = g[o]; return true; } return false; }); }); return r; }
  function hesap(pl){ var h = (m.hesaplar[pl] || [])[0] || (m.hesaplar[pl === 'youtube' ? 'youtube-shorts' : pl] || [])[0]; return h ? { ad: h.ad, tut: h.tutamac } : { ad: m.ad, tut: '@' + (m.alan || m.id).split('.')[0] }; }

  /* ---------- kalıp kartları ---------- */
  function havuzMetin(F, p){ var h = F.havuz || 'kendi';
    if(h === 'modul') return gorseller().length + ' görsel · ' + m.ad + ' genel havuzu';
    if(h !== 'kendi'){ var b = bul(h); if(b) return havuzSay(b.p) + ' görsel · ' + b.p.ad + ' havuzu'; }
    return havuzSay(p.id ? p : { id: 'yeni' }) + ' görsel · sırayla döner'; }
  function kart(x, on){
    var p = x.p, k = x.k, F = x.F || kayit(x), zor = F.zor.join(', '), alt = F.altlar.map(function(a){ return a.ad; }), kp = kapak(F);
    var bg = 'background-image:url(' + GOR + (m.gorsel || 'mentor.jpg') + ');background-size:' + (150 + (x.ki + x.pi) % 3 * 40) + '%;background-position:' + ((x.pi * 37 + x.ki * 21) % 100) + '% ' + ((x.pi * 23 + x.ki * 41) % 100) + '%';
    var FOTO_V2 = ['frico', 'tigelle', 'pommes', 'polpo', 'seppie', 'mozza', 'pilav', 'corba', 'makarna', 'kofte'];
    if(m.id === 'gastro') bg = 'background-image:url(' + GOR + 'kalip/' + FOTO_V2[(x.ki * 7 + x.pi) % FOTO_V2.length] + '.jpg);background-size:cover;background-position:50% 50%';
    if(kp) bg = 'background-image:url(' + kp + ');background-size:cover;background-position:50% 50%';
    var mec = F.mec.length ? F.mec : [];
    return '<article class="mt-kalip' + (p.arsiv ? ' is-arsiv' : '') + '"><div class="mt-kalip-gor" style="' + bg + '"><span class="pstat ' + (p.arsiv ? 'off' : 'ok') + '">' + (p.arsiv ? 'Arşivde' : 'Aktif') + '</span>' + (F.hassas ? '<span class="pstat warm">' + I('fa-solid fa-shield-halved') + 'Hassas konu</span>' : '') + (p.yeni ? '<span class="pstat info">Yeni</span>' : '') + (!on && duzenlendi(p) ? '<span class="pstat wait" title="Dokümandaki değerden farklı">Düzenlendi</span>' : '') + (p.devralinan ? '<span class="pstat off">' + I('fa-solid fa-link') + esc(p.devralinan) + '\'dan</span>' : '') + '</div>'
      + '<div class="mt-kalip-ic"><b>' + esc(F.ad || p.ad) + '</b><small>' + esc(k.ad) + ' · v' + (p.surum || 1) + ' · ' + alt.length + ' alt tür</small><div class="mt-etkler">' + alt.map(function(a){ return '<span class="etk">' + esc(a) + '</span>'; }).join('') + '</div>'
      + '<dl class="mt-dl"><dt>Zorunlu alanlar</dt><dd>' + esc(zor || '—') + '</dd><dt>Görsel havuzu</dt><dd>' + esc(havuzMetin(F, p)) + '</dd><dt>Mecralar</dt><dd class="mt-mecler">' + (mec.length ? mec.map(function(pl){ return '<span title="' + MAD[pl][1] + '">' + I(MAD[pl][2]) + '</span>'; }).join('') : '—') + '</dd></dl>'
      + '<div class="mt-kalip-alt">' + (p.arsiv ? '' : '<a class="btn btn-acc btn-sm" href="gonderi.html" data-mt-kalip="' + x.ki + '-' + x.pi + '" data-mt-yetki="hazirlar">' + I('fa-solid fa-pen-to-square') + 'Gönderi Oluştur</a>')
      + '<button type="button" class="btn btn-ghost btn-sm" data-kt="detay" data-id="' + p.id + '" title="Ayrıntı" aria-label="Ayrıntı">' + I('fa-solid fa-eye') + 'Ayrıntı</button>'
      + (p.devralinan ? '' : '<button type="button" class="ia-btn" data-kt="duzenle" data-id="' + p.id + '" data-mt-yetki="yonetir" aria-label="Düzenle" title="Düzenle">' + I('fa-solid fa-pen') + '</button>')
      + '<button type="button" class="ia-btn" data-kt="cogalt" data-id="' + p.id + '" data-mt-yetki="yonetir" aria-label="Çoğalt" title="Çoğalt">' + I('fa-solid fa-clone') + '</button>'
      + (p.devralinan ? '' : '<button type="button" class="ia-btn" data-kt="arsiv" data-id="' + p.id + '" data-mt-yetki="yonetir" aria-label="' + (p.arsiv ? 'Arşivden çıkar' : 'Arşivle') + '" title="' + (p.arsiv ? 'Arşivden çıkar' : 'Arşivle') + '">' + I(p.arsiv ? 'fa-solid fa-box-open' : 'fa-solid fa-box-archive') + '</button>') + '</div></div></article>';
  }
  function cizKalip(){
    var gov = document.getElementById('ktGovde'), h = '', gor = 0;
    m.konseptler.forEach(function(k, ki){
      if(S.kon !== 'hepsi' && k.ad !== S.kon) return;
      var l = k.kaliplar.map(function(p, pi){ return { k: k, p: p, ki: ki, pi: pi }; }).filter(function(x){ return !!x.p.arsiv === S.arsiv && (!S.ara || (k.ad + ' ' + x.p.ad + ' ' + (x.p.alt || []).join(' ')).toLocaleLowerCase('tr').indexOf(S.ara) > -1); });
      if(!l.length) return; gor += l.length;
      h += '<div class="mt-konsept"><div class="form-sec-tt">' + I('fa-solid fa-shapes') + esc(k.ad) + (k.devralinan ? ' <span class="etk">devralınan · salt okunur</span>' : '') + '<span class="fs-ek">' + k.kaliplar.filter(function(p){ return !p.arsiv; }).length + ' aktif kalıp</span></div><div class="mt-kalip-izgara">' + l.map(function(x){ return kart(x); }).join('') + '</div></div>';
    });
    gov.innerHTML = h || '<div class="pnl-empty"><div class="pe-ico">' + I(S.arsiv ? 'fa-solid fa-box-archive' : 'fa-solid fa-layer-group') + '</div><h2>' + (S.arsiv ? 'Arşivde kalıp yok' : m.konseptler.length ? 'Bu aramayla kalıp yok' : 'Bu modülde henüz kalıp yok') + '</h2><p>' + (S.arsiv ? 'Arşivlenen kalıplar burada durur; gönderi ekranında seçilemez.' : 'Yeni bir kalıp ekleyin; konsept ilk kalıbıyla oluşur.') + '</p>' + (S.arsiv ? '' : '<button type="button" class="pe-tag" data-kt="yeni" data-mt-yetki="yonetir">' + I('fa-solid fa-plus') + 'Yeni Kalıp</button>') + '</div>';
    document.getElementById('ktKonsept').innerHTML = '<button type="button" class="chip' + (S.kon === 'hepsi' ? ' is-on' : '') + '" data-kt-kon="hepsi">Bütün konseptler</button>' + m.konseptler.map(function(k){ return '<button type="button" class="chip' + (S.kon === k.ad ? ' is-on' : '') + '" data-kt-kon="' + esc(k.ad) + '">' + I('fa-solid fa-shapes') + esc(k.ad) + '</button>'; }).join('')
      + '<button type="button" class="chip' + (S.arsiv ? ' is-on' : '') + '" data-kt-arsiv>' + I('fa-solid fa-box-archive') + 'Arşiv<span class="ch-cnt">' + tumKalip().filter(function(x){ return x.p.arsiv; }).length + '</span></button>';
    document.getElementById('ktSayK').textContent = tumKalip().filter(function(x){ return !x.p.arsiv; }).length;
    if(T.yetki) T.yetki(gov);
  }

  /* ---------- form parçaları ---------- */
  function fr(etk, ic, o){ o = o || {}; return '<div class="frow' + (o.cls ? ' ' + o.cls : '') + '"' + (o.id ? ' id="' + o.id + '"' : '') + (o.gizli ? ' hidden' : '') + '>' + (etk ? '<label' + (o.icin ? ' for="' + o.icin + '"' : '') + '>' + etk + (o.zor ? ' <span class="kb-zorunlu" aria-hidden="true">*</span>' : '') + (o.sag || '') + '</label>' : '') + ic + (o.ipucu ? '<span class="fhint">' + o.ipucu + '</span>' : '') + '</div>'; }
  function inp(id, deger, o){ o = o || {}; return '<input class="finput" id="' + id + '" value="' + esc(deger || '') + '"' + (o.yer ? ' placeholder="' + esc(o.yer) + '"' : '') + (o.salt ? ' readonly aria-readonly="true"' : '') + (o.zor ? ' data-zorunlu data-zorunlu-metin="' + esc(o.zor) + '"' : '') + (o.sayac ? ' data-sayac="' + o.sayac + '|' + o.sayac + '" maxlength="' + o.sayac + '"' : '') + (o.attr || '') + ' autocomplete="off">'; }
  function cipHtml(v){ return '<span class="kb-cip" data-deger="' + esc(v) + '"><span>' + esc(v) + '</span><button type="button" aria-label="Kaldır"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button></span>'; }
  function cip(id, degerler, havuz, o){ o = o || {}; return '<div class="kb-cip-girdi" id="' + id + '"' + (o.serbest ? ' data-serbest' : '') + (o.tek ? ' data-tek' : '') + (o.attr || '') + (havuz ? ' data-havuz="' + esc(JSON.stringify(havuz)) + '"' : '') + (o.zor ? ' data-zorunlu data-zorunlu-metin="' + esc(o.zor) + '"' : '') + '>' + (degerler || []).filter(Boolean).map(cipHtml).join('') + '<input type="text" aria-label="' + esc(o.etk || '') + '"' + (o.yer ? ' placeholder="' + esc(o.yer) + '"' : '') + ' autocomplete="off">' + (havuz ? '<div class="pnl-menu kb-cip-oneri"></div>' : '') + '</div>'; }
  function cipler(el){ return el ? Array.prototype.map.call(el.querySelectorAll('.kb-cip'), function(c){ return c.dataset.deger; }) : []; }
  /* SAAT ALANI · tek üretim yeri. Kitte yalnız saat seçen bileşen yok (saat yalnız tarih-saat seçicisinin, .kb-tarih-sec, içinde).
     Şimdilik kitin çip girdisi: saat klavyeyle "SS.dd" (08.00) yazılır, Enter ile eklenir, biçim doğrulanır (aşağıda keydown).
     Kite "yalnız saat" modu gelince yalnız bu fonksiyon ve onun doğrulayıcısı değişir. */
  /* saat alanı: çipler + kitin yalnız saat seçicisi (.kb-tarih-sec[data-tarihsiz]); seçilen saat çip olarak eklenir, yazıp Enter da çalışır */
  function saatAlani(id, etk, degerler, ipucu){ return fr(etk, '<div class="kf-saat-sat">' + cip(id, degerler, null, { serbest: 1, yer: 'Örn. 08.00', etk: etk, attr: ' data-kf-saat' })
    + '<div class="kb-tarih-sec" id="' + id + 'Sec" data-tarihsiz data-kf-saat-sec="' + id + '" data-bos="Saat ekle" data-not="Türkiye saati · çip olarak eklenir"><button type="button" class="kb-tarih-btn" data-acilir="' + id + 'SecMenu" aria-expanded="false" aria-haspopup="dialog" aria-label="Saat ekle"><i class="fa-solid fa-clock" aria-hidden="true"></i><span class="kt-deger"></span></button>'
    + '<div class="pnl-menu kb-tarih-menu" id="' + id + 'SecMenu" role="dialog" aria-label="Saat seç"></div></div></div>', { ipucu: ipucu }); }
  function chipSec(attr, l, secili, coklu){ return '<div class="chips kf-sar">' + l.map(function(c){ var on = coklu ? secili.indexOf(c[0]) > -1 : secili === c[0]; return '<button type="button" class="chip' + (on ? ' is-on' : '') + '" ' + attr + '="' + esc(c[0]) + '"' + (c[2] ? ' title="' + esc(c[2]) + '"' : '') + ' aria-pressed="' + on + '">' + (c[3] ? I(c[3]) : '') + esc(c[1]) + '</button>'; }).join('') + '</div>'; }
  function mecBtn(pl, on, attr){ var a = MAD[pl]; return '<button type="button" class="kb-platform' + (on ? ' is-on' : '') + '" data-platform="' + pl + '" ' + attr + '="' + pl + '" role="tab" aria-selected="' + !!on + '">' + I(a[2]) + a[1] + '</button>'; }

  /* ---------- kalıp formu ---------- */
  var FS = null, F0 = null; /* FS: formun durumu · F0: açılıştaki hali (değişen bölümler için) */
  var SEK = [['kfP1', 'Temel', 'fa-solid fa-circle-info'], ['kfP2', 'Mecralar', 'fa-solid fa-share-nodes'], ['kfP3', 'Zamanlama', 'fa-solid fa-clock'], ['kfP4', 'Alanlar', 'fa-solid fa-list-check'], ['kfP5', 'Metin', 'fa-solid fa-align-left'], ['kfP6', 'Görsel', 'fa-solid fa-image'], ['kfP7', 'AI', 'fa-solid fa-robot'], ['kfP8', 'Önizleme', 'fa-solid fa-eye']];
  function govde(){ var f = document.getElementById('kfForm'); return f; }
  function q(s){ var g = govde(); return g ? g.querySelector(s) : null; }
  function form(x){
    var F = FS = kayit(x); F0 = JSON.parse(JSON.stringify(F)); S.mt = F.mec[0] || null; S.onPl = null;
    if(x){ FS.ki = x.ki; FS.pi = x.pi; }
    var konS = m.konseptler.filter(function(c){ return !c.devralinan; }).map(function(c){ return [c.ad, c.ad]; }).concat([['__yeni', '+ Yeni konsept']]);
    var konSec = S.yeniKon ? '__yeni' : (konS[0] ? konS[0][0] : '__yeni');
    var kays = {}; if(K) Object.keys(K.d).forEach(function(a){ kays[K.d[a].kaynak] = 1; }); var D = kurOku(); Object.keys(D).forEach(function(a){ if(D[a].kaynak) kays[D[a].kaynak] = 1; });
    tumKalip().forEach(function(y){ if(y.p.kaynak) kays[y.p.kaynak] = 1; }); if(F.kaynak) kays[F.kaynak] = 1;
    var kayL = Object.keys(kays).sort(function(a, b){ return a.localeCompare(b, 'tr'); }).map(function(a){ return [a, a]; }).concat([['__yeni', '+ Yeni kaynak']]);
    var sikH = ['Her gün', 'Haftada 1', 'Haftada 2', 'Ayda 1', 'Ayda 2', '2 haftada 1', 'Takvime göre', 'Gerektiğinde']; if(K) Object.keys(K.d).forEach(function(a){ if(sikH.indexOf(K.d[a].sik) < 0) sikH.push(K.d[a].sik); });
    var dok = F.doc ? String(F.n).padStart(2, '0') + ' · ' + F.doc : '';
    var g = '<div id="kfForm" data-sekmeli><div class="sa-form-tabs kf-sekmeler" role="tablist" aria-label="Kalıp bölümleri">' + SEK.map(function(s, i){ return '<button type="button" class="sa-form-tab' + (i ? '' : ' is-on') + '" role="tab" aria-selected="' + !i + '" data-panel="' + s[0] + '">' + I(s[2]) + s[1] + '</button>'; }).join('') + '</div>'
      /* 1 · Temel */
      + '<div class="sa-form-panel" id="kfP1" role="tabpanel">'
      + (F.doc ? '<div class="kb-bant bilgi">' + I('fa-solid fa-file-lines') + '<span>Başlangıç değerleri içerik durumları dokümanından (' + esc(dok) + ') gelir; değiştirilen alan kartta <b>Düzenlendi</b> olarak görünür.</span></div>' : '')
      + (x ? fr('Konsept', '<div class="kf-salt">' + I('fa-solid fa-shapes') + esc(x.k.ad) + '</div>', { ipucu: 'Konsept sürüm içinde değişmez; başka konsept için çoğaltın.' })
          : fr('Konsept', T.secimHtml('kfKon', 'Konsept', konS, konSec), { zor: 1 }) + fr('Yeni konsept adı', inp('kfKonAd', '', { yer: 'Örn. Tarif, Antrenör, Mentorluk' }), { icin: 'kfKonAd', zor: 1, id: 'kfKonAdS', gizli: konSec !== '__yeni' }))
      + fr('Kalıp adı', inp('kfAd', F.ad, F.doc ? { salt: 1 } : { zor: 'Kalıp adı zorunlu', yer: 'Örn. Haftanın Menüsü' }), { icin: 'kfAd', zor: 1, ipucu: F.doc ? 'Dokümandaki durum adı; başka adla kalıp için çoğaltın.' : '' })
      + fr('Açıklama', inp('kfAcik', F.aciklama, { zor: 'Tek satır açıklama zorunlu', sayac: 140, yer: 'Ne anlatır: tek satır' }) + '<div class="char-meter"><span>Ne anlatır · kartta ve AI talimatında kullanılır</span><b>0 / 140</b></div>', { icin: 'kfAcik', zor: 1 })
      + fr('Ton', inp('kfTon', F.ton, { yer: 'Örn. Sıcak, pratik, kısa cümleler' }), { icin: 'kfTon' })
      + T.anahtar('kfHas', 'Hassas konu (sağlık, diyet, kriz)', 'Açıkken AI taslağı otomatik yayına giremez; tıbbi iddia içeren metin editöre düşer', F.hassas)
      + (x ? '<p class="fhint">Kaydedince v' + (F.surum + 1) + ' oluşur; yayımlanmış gönderiler v' + F.surum + '\'de kalır.</p>' : '') + '</div>'
      /* 2 · Mecralar ve format */
      + '<div class="sa-form-panel" id="kfP2" role="tabpanel" hidden>'
      + fr('Mecralar', '<div class="kb-platformlar kf-mec" data-zorunlu data-zorunlu-metin="En az bir mecra seçin">' + MEC.map(function(a){ var on = F.mec.indexOf(a[0]) > -1; return '<label class="kb-platform' + (on ? ' is-on' : '') + '" data-platform="' + a[0] + '"><input type="checkbox" data-kf-mec="' + a[0] + '"' + (on ? ' checked' : '') + ' aria-label="' + a[1] + '">' + I(a[2]) + a[1] + '</label>'; }).join('') + '</div>', { zor: 1, ipucu: 'Dokümandaki 8 mecra; her mecraya ayrı metin yazılır.' })
      + fr('Format ve ölçü', '<div id="kfFmt"></div>', { zor: 1, ipucu: 'Ölçüler dokümandaki mecra tablolarından; seçilen ölçüler Görsel sekmesinde tasarım ister.' }) + '</div>'
      /* 3 · Zamanlama ve kaynak */
      + '<div class="sa-form-panel" id="kfP3" role="tabpanel" hidden><div class="kb-fs"><div class="kb-fs-tt">Sıklık ve saat</div>'
      + fr('Sıklık', cip('kfSik', [F.sik], sikH, { tek: 1, zor: 'Sıklık zorunlu', etk: 'Sıklık', yer: 'Örn. Haftada 1' }), { zor: 1, ipucu: 'Listeden seçin ya da yazıp Enter.' })
      + fr('Günler', chipSec('data-kf-gun', GUN.map(function(gn, i){ return [gn, GK[i], gn]; }), F.gun, 1))
      + saatAlani('kfSaat', 'Saatler', F.saat, 'Türkiye saati, SS.dd (08.00). “Saat ekle” ile seçin ya da yazıp Enter; birden fazla eklenebilir.')
      + fr('Ayın haftası', chipSec('data-kf-hafta', ['Hf1', 'Hf2', 'Hf3', 'Hf4'].map(function(h, i){ return [h, h, 'Ayın ' + (i + 1) + '. haftası']; }), F.hafta, 1), { ipucu: 'Boşsa her hafta.' })
      + fr('Instagram yeri', T.secimHtml('kfYer', 'Yer', YER.map(function(y){ return [y, y]; }), F.yer))
      + fr('Plan notu', inp('kfNot', F.planNot, { yer: 'Örn. Günden 3–7 gün önce, o günün slotunun yerine' }), { icin: 'kfNot', ipucu: F.doc ? 'Dokümandaki satır: “' + esc(F.igDok) + '”' : 'Gün ve saatle anlatılamayan istisna.' })
      + fr('Diğer mecralar (saat)', inp('kfDm', F.dm, { yer: 'Örn. FB 13.00 · TG 17.00' }), { icin: 'kfDm', ipucu: F.doc && F.dmDok ? 'Dokümandaki satır: “' + esc(F.dmDok) + '”' : '' }) + '</div>'
      + '<div class="kb-fs"><div class="kb-fs-tt">Giriş kapısı ve kaynak<span class="pstat wait kf-karar">' + I('fa-solid fa-scale-balanced') + 'Karar Yasin Bey\'de</span></div>'
      + fr('Giriş kapısı', chipSec('data-kf-kapi', Object.keys(KAPI).map(function(t){ return [t, KAPI[t][1], KAPI[t][2], KAPI[t][0]]; }), F.kapi, 0), { zor: 1, ipucu: 'Olay: kayıt yayınlanınca · Takvim: zamanı gelince · Elle: ekip hazırlar.' })
      + fr('Kaynak', T.secimHtml('kfKaynak', 'Kaynak', kayL, F.kaynak || '', 'Kaynak seçin').replace('class="kb-secim', 'data-zorunlu data-zorunlu-metin="Kaynak seçin" class="kb-secim'), { zor: 1, ipucu: 'İçeriğin çekildiği yer: site bölümü, uygulama özelliği ya da ekip.' })
      + fr('Yeni kaynak adı', inp('kfKaynakAd', '', { yer: 'Örn. Uygulama: Fiş Okutma' }), { icin: 'kfKaynakAd', zor: 1, id: 'kfKaynakAdS', gizli: true })
      + '<div class="kb-bant uyari">' + I('fa-solid fa-circle-info') + '<span>Giriş kapısı (olay, takvim, elle) dokümanda yok; prototip varsayımıdır. Kaynağın adı durum tablosundan gelir, içeriğin hangi kayıttan çekileceği dokümanda yok.</span></div></div></div>'
      /* 4 · Alanlar */
      + '<div class="sa-form-panel" id="kfP4" role="tabpanel" hidden>'
      + fr('Zorunlu alanlar', cip('kfZor', F.zor, alanHavuz(), { zor: 'En az bir zorunlu alan ekleyin', etk: 'Zorunlu alanlar', yer: 'Alan ekle' }), { zor: 1, ipucu: 'Gönderi hazırlanırken boş bırakılamaz. Listeden seçin ya da yazıp Enter.' })
      + fr('Opsiyonel alanlar', cip('kfOps', F.ops, alanHavuz(), { etk: 'Opsiyonel alanlar', yer: 'Alan ekle' }), { ipucu: 'Öneriler dokümandaki 8 ortak alandan ve duruma özel alanlardan gelir.' })
      + (ozelAlan(F) ? '<div class="kb-bant bilgi">' + I('fa-solid fa-file-lines') + '<span><b>Dokümana göre duruma özel alanlar:</b> ' + esc(ozelAlan(F)) + '</span></div>' : '') + '</div>'
      /* 5 · Metin iskeleti */
      + '<div class="sa-form-panel" id="kfP5" role="tabpanel" hidden><div id="kfMetin"></div><div class="kb-fs">'
      + fr('Zorunlu son satır', inp('kfSon', F.son, { yer: 'Örn. Yeni bir besine geçmeden çocuk doktoruna danış.' }), { icin: 'kfSon', ipucu: sonKural(F.doc) ? 'Doküman: ' + esc(sonKural(F.doc)) : 'Her mecrada metnin son satırı olur (hashtag\'lerden önce). Boşsa eklenmez.' })
      + fr('Çağrı cümlesi', cip('kfCagri', [F.cagri], cagriHavuz(), { tek: 1, etk: 'Çağrı cümlesi', yer: 'Çağrı kütüphanesinden seçin' }), { ipucu: 'İskeletteki {cagri} yerine geçer. Tek fiil cümlesi, noktayla biter.' }) + '</div></div>'
      /* 6 · Görsel */
      + '<div class="sa-form-panel" id="kfP6" role="tabpanel" hidden><div class="kb-fs"><div class="kb-fs-tt">Alt türler ve tasarımlar<span class="fs-ek" id="kfAltSay"></span></div><div id="kfAltlar" class="kf-altlar"></div>'
      + '<div class="kf-alt-ekle"><button type="button" class="btn btn-ghost btn-sm" data-kf-aekle>' + I('fa-solid fa-plus') + 'Alt Tür Ekle</button><span class="fhint">Her seçili ölçüye ayrı tasarım; boş ölçü gönderide havuz fotoğrafıyla üretilir.</span></div>'
      + '<input type="file" id="kfDosya" accept="image/jpeg,image/png,image/webp" class="sr-only" tabindex="-1" aria-hidden="true"></div>'
      + '<div class="kb-fs"><div class="kb-fs-tt">Görsel havuzu</div>' + fr('', '<div id="kfHavuzK"></div>', { ipucu: 'Görseller sırayla döner; üst üste aynı görsel yok. Havuza görsel Görsel Havuzu sekmesinden yüklenir.' }) + '</div></div>'
      /* 7 · AI talimatı */
      + '<div class="sa-form-panel" id="kfP7" role="tabpanel" hidden>'
      + fr('Bu kalıba özel talimat', '<textarea class="ftext" id="kfAi" rows="7" maxlength="600" data-sayac="600|600" placeholder="Örn. İlk cümle haber olsun; fiyat yazma; iki marka adı birlikte geçsin.">' + esc(F.ai) + '</textarea><div class="char-meter"><span>Kısa ve maddeli; genel kurallar AI\'ya ayrıca gider</span><b>0 / 600</b></div>', { icin: 'kfAi', ipucu: aiVars(F.doc) ? 'Başlangıç metni dokümanın “Özel durumların dili” tablosundan.' : '' })
      + '<div class="kb-bant bilgi">' + I('fa-solid fa-robot') + '<span>AI\'ya bu talimatla birlikte ton, mecra iskeletleri, Kural Kitabı ve yasaklı ifadeler gider; buraya yalnız bu kalıba özel olanı yazın.</span></div></div>'
      /* 8 · Önizleme */
      + '<div class="sa-form-panel" id="kfP8" role="tabpanel" hidden><div id="kfOn"></div></div></div>';
    var cubuk = (F.doc && duzenlendi(x.p) ? '<button type="button" class="btn btn-ghost btn-sm kb-sol" data-kt="dokuman" data-id="' + x.p.id + '">' + I('fa-solid fa-rotate-left') + 'Dokümana Dön</button>' : '')
      + '<button type="button" class="btn btn-ghost btn-sm" data-kt="iptal">İptal Et</button><button type="button" class="btn btn-acc btn-sm" data-kt="kaydet"' + (x ? ' data-id="' + x.p.id + '"' : '') + '>' + I('fa-solid fa-floppy-disk') + 'Kaydet</button>';
    T.ac(x ? 'Kalıbı Düzenle' : 'Yeni Kalıp', x ? esc(m.ad) + ' · ' + esc(x.k.ad) + ' · v' + F.surum + (F.doc ? ' · #' + String(F.n).padStart(2, '0') : '') : esc(m.ad) + ' kütüphanesi', g, cubuk);
    setTimeout(function(){ fmtCiz(); metinCiz(); gorselCiz(); havuzCiz(); if(window.kbSayaclar) window.kbSayaclar(govde()); if(window.kbPasifGuncelle) window.kbPasifGuncelle(); }, 0);
  }
  /* DOM → FS */
  function topla(){
    var F = FS, g = govde(); if(!F || !g) return F;
    var val = function(s){ var e = q(s); return e ? (e.value || '').trim() : ''; };
    if(!F.doc && q('#kfAd')) F.ad = val('#kfAd'); F.aciklama = val('#kfAcik'); F.ton = val('#kfTon'); F.hassas = !!(q('#kfHas') || {}).checked;
    if(q('#kfKon')){ F.konSec = q('#kfKon').dataset.deger; F.konYeni = val('#kfKonAd'); }
    F.mec = Array.prototype.filter.call(g.querySelectorAll('[data-kf-mec]'), function(c){ return c.checked; }).map(function(c){ return c.getAttribute('data-kf-mec'); });
    g.querySelectorAll('[data-kf-fsatir]').forEach(function(r){ var pl = r.getAttribute('data-kf-fsatir'); F.bicim[pl] = Array.prototype.map.call(r.querySelectorAll('[data-kf-fmt].is-on'), function(c){ return c.getAttribute('data-kf-fmt'); }); });
    F.sik = cipler(q('#kfSik'))[0] || ''; F.saat = cipler(q('#kfSaat')); F.yer = (q('#kfYer') || {}).dataset ? q('#kfYer').dataset.deger || 'Akış gönderisi' : F.yer;
    F.gun = Array.prototype.map.call(g.querySelectorAll('[data-kf-gun].is-on'), function(c){ return c.getAttribute('data-kf-gun'); });
    F.hafta = Array.prototype.map.call(g.querySelectorAll('[data-kf-hafta].is-on'), function(c){ return c.getAttribute('data-kf-hafta'); });
    F.planNot = val('#kfNot'); F.dm = val('#kfDm'); var kp = g.querySelector('[data-kf-kapi].is-on'); F.kapi = kp ? kp.getAttribute('data-kf-kapi') : '';
    var ks = q('#kfKaynak') && q('#kfKaynak').dataset.deger; F.kaynak = ks === '__yeni' ? val('#kfKaynakAd') : (ks || '');
    F.zor = cipler(q('#kfZor')); F.ops = cipler(q('#kfOps'));
    g.querySelectorAll('[data-kf-isk]').forEach(function(t){ F.isk[t.getAttribute('data-kf-isk')] = t.value; });
    g.querySelectorAll('[data-kf-tag]').forEach(function(t){ F.tag[t.getAttribute('data-kf-tag')] = cipler(t); });
    F.son = val('#kfSon'); F.cagri = cipler(q('#kfCagri'))[0] || '';
    g.querySelectorAll('[data-kf-alt-ad]').forEach(function(e){ var i = +e.getAttribute('data-kf-alt-ad'); if(F.altlar[i]) F.altlar[i].ad = e.value.trim(); });
    if(q('#kfHavuz')) F.havuz = q('#kfHavuz').dataset.deger || 'kendi'; F.ai = val('#kfAi');
    return F;
  }
  function oranlar(F){ var o = []; F.mec.forEach(function(pl){ (F.bicim[pl] || []).forEach(function(k){ var f = fmtBul(pl, k); if(f && o.indexOf(f[2]) < 0) o.push(f[2]); }); }); return ORS.filter(function(x){ return o.indexOf(x) > -1; }); }
  function fmtCiz(){
    var el = q('#kfFmt'), F = FS; if(!el) return;
    el.innerHTML = F.mec.length ? F.mec.map(function(pl){ var a = MAD[pl];
      return '<div class="kf-fsatir" data-kf-fsatir="' + pl + '"><span class="kf-fmec" data-platform="' + pl + '">' + I(a[2]) + a[1] + '</span><div class="chips kf-sar">' + FMT[pl].map(function(f){ var on = (F.bicim[pl] || []).indexOf(f[0]) > -1; return '<button type="button" class="chip' + (on ? ' is-on' : '') + '" data-kf-fmt="' + f[0] + '" aria-pressed="' + on + '" title="' + esc(f[3]) + '">' + esc(f[1]) + ' <small>' + ORAN[f[2]][0] + '</small></button>'; }).join('') + '</div></div>'; }).join('')
      : '<div class="kf-bos">' + I('fa-solid fa-share-nodes') + 'Önce mecra seçin.</div>';
  }
  function metinKur(F, pl){
    var s = F.isk[pl] || '', t = (F.tag[pl] || []).join(' '), son = F.son || '';
    if(F.cagri) s = s.split('{cagri}').join(F.cagri);
    if(son){ if(/\{hashtag\}/.test(s)) s = s.replace(/\n*\{hashtag\}/, function(x){ return '\n' + son + x; }); else s = s.replace(/\s+$/, '') + '\n' + son; }
    if(/\{hashtag\}/.test(s)) s = s.replace('{hashtag}', t); else if(t) s = s.replace(/\s+$/, '') + '\n\n' + t;
    return s.replace(/\n{3,}/g, '\n\n').replace(/\s+$/, ''); }
  function metinCiz(){
    var el = q('#kfMetin'), F = FS; if(!el) return; if(F.mec.indexOf(S.mt) < 0) S.mt = F.mec[0] || null;
    if(!F.mec.length){ el.innerHTML = '<div class="kf-bos">' + I('fa-solid fa-share-nodes') + 'Önce Mecralar sekmesinden mecra seçin; her mecraya ayrı iskelet yazılır.</div>'; return; }
    el.innerHTML = '<div class="kb-platformlar kf-mt-sek" role="tablist" aria-label="Mecra metinleri">' + F.mec.map(function(pl){ return mecBtn(pl, pl === S.mt, 'data-kf-mt'); }).join('') + '</div>'
      + F.mec.map(function(pl){ var sn = sinir(pl), hd = sn.hedef ? 'hedef ' + sn.hedef[0] + '–' + sn.hedef[1] + ' · ' : '', hmax = sn.hashtag[1];
        return '<div class="kf-mt-pan" data-kf-mtp="' + pl + '"' + (pl === S.mt ? '' : ' hidden') + '>'
          + fr(MAD[pl][1] + ' iskeleti', '<textarea class="ftext kf-isk" id="kfIsk_' + pl + '" data-kf-isk="' + pl + '" rows="6" spellcheck="false">' + esc(F.isk[pl] == null ? ISK[pl] : F.isk[pl]) + '</textarea><div class="char-meter" data-kf-say="' + pl + '"><span>' + hd + 'sınır ' + sn.metin.toLocaleString('tr') + ' (hashtag ve son satır dahil)' + (sn.link === false ? ' · link yok' : '') + '</span><b>0</b></div>', { icin: 'kfIsk_' + pl, zor: 1, ipucu: iskDok(pl) ? 'Doküman: ' + esc(iskDok(pl)) + ' · {alan} yer tutucuları gönderide dolar.' : '' })
          + (hmax > 0 ? fr('Hashtag seti', cip('kfTag_' + pl, F.tag[pl] || [], tagHavuz(), { etk: MAD[pl][1] + ' hashtag seti', yer: '#etiket', attr: ' data-kf-tag="' + pl + '" data-ipucu-yok' }) + '<div class="char-meter" data-kf-tsay="' + pl + '"><span>' + MAD[pl][1] + ': ' + (sn.hashtag[0] === sn.hashtag[1] ? sn.hashtag[1] : sn.hashtag[0] + '–' + sn.hashtag[1]) + ' hashtag · küçük harf, Türkçe karakterli, boşluksuz</span><b>0 / ' + hmax + '</b></div>', { ipucu: (function(){ var ts = tagSet(F); return 'Listeden seçin ya da yazıp Enter.' + (ts ? ' Önerilen set (' + esc(ts[0]) + '): ' + esc(ts[1]) : ''); })() })
            : '<div class="kb-bant bilgi kf-tagyok">' + I('fa-solid fa-hashtag') + '<span>' + MAD[pl][1] + '\'de hashtag kullanılmaz (doküman).</span></div>') + '</div>'; }).join('');
    if(window.kbKur) window.kbKur(el); metinSay();
  }
  function metinSay(){ var F = topla(); if(!F) return; var g = govde();
    F.mec.forEach(function(pl){ var sn = sinir(pl), n = metinKur(F, pl).length, b = g.querySelector('[data-kf-say="' + pl + '"]');
      if(b){ b.querySelector('b').textContent = n.toLocaleString('tr') + ' / ' + sn.metin.toLocaleString('tr'); b.classList.toggle('over', n > sn.metin); b.classList.toggle('warn', !!sn.hedef && n > sn.hedef[1] && n <= sn.metin); }
      var tb = g.querySelector('[data-kf-tsay="' + pl + '"]'); if(tb){ var c = (F.tag[pl] || []).length; tb.querySelector('b').textContent = c + ' / ' + sn.hashtag[1]; tb.classList.toggle('over', c > sn.hashtag[1]); tb.classList.toggle('warn', c < sn.hashtag[0]); } }); }
  function gorselCiz(){
    var el = q('#kfAltlar'), F = FS; if(!el) return; var O = oranlar(F);
    el.innerHTML = F.altlar.length ? F.altlar.map(function(a, i){
      return '<div class="kf-alt" data-kf-alt="' + i + '"><span class="kf-alt-no">' + (i + 1) + '</span>' + inp('kfAlt_' + i, a.ad, { yer: 'Alt tür adı, örn. A · Vitrin', attr: ' data-kf-alt-ad="' + i + '" aria-label="' + (i + 1) + '. alt tür adı"' })
        + '<div class="kf-slotlar">' + (O.length ? O.map(function(r){ var u = (a.g || {})[r], hh = 64, w = Math.round(hh * ORAN[r][1]), ds = !u && tasarimHtml(a.dk, r, w);
          return '<div class="kf-slot-kap"><div class="kf-slot' + (u ? ' is-yuklu' : ds ? ' is-dok' : '') + '" style="width:' + w + 'px;height:' + hh + 'px">' + (u ? '<span class="kf-slot-gor" style="background-image:url(' + u + ')"></span>' : ds || '')
            + '<button type="button" class="kf-slot-btn" data-kf-yukle="' + i + '|' + r + '" title="' + ORAN[r][0] + ' tasarım ' + (u || ds ? 'değiştir' : 'yükle') + '" aria-label="' + esc(a.ad || (i + 1) + '. alt tür') + ' · ' + ORAN[r][0] + ' tasarım ' + (u || ds ? 'değiştir' : 'yükle') + '">' + (u || ds ? '' : I('fa-solid fa-upload')) + '</button>'
            + (u ? '<button type="button" class="ia-btn kf-slot-sil" data-kf-gsil="' + i + '|' + r + '" title="Yüklenen tasarımı kaldır" aria-label="Yüklenen tasarımı kaldır">' + I('fa-solid fa-xmark') + '</button>' : '') + '</div><small>' + ORAN[r][0] + (ds ? ' · kalıp' : '') + '</small></div>'; }).join('') : '<span class="fhint">Mecra ve format seçince ölçüler gelir.</span>') + '</div>'
        + '<div class="kf-alt-eylem"><button type="button" class="ia-btn" data-kf-asira="' + i + '|-1"' + (i ? '' : ' disabled') + ' title="Yukarı taşı" aria-label="Yukarı taşı">' + I('fa-solid fa-arrow-up') + '</button><button type="button" class="ia-btn" data-kf-asira="' + i + '|1"' + (i < F.altlar.length - 1 ? '' : ' disabled') + ' title="Aşağı taşı" aria-label="Aşağı taşı">' + I('fa-solid fa-arrow-down') + '</button><button type="button" class="ia-btn danger" data-kf-asil="' + i + '" title="Alt türü sil" aria-label="Alt türü sil">' + I('fa-solid fa-trash') + '</button></div></div>';
    }).join('') : '<div class="kf-bos">' + I('fa-solid fa-image') + (F.doc && !K.d[F.doc].alts.length ? 'Dokümanda bu tamamlayıcı durumun tasarımı yok; görsel gönderide elle yüklenir. İsterseniz alt tür ekleyin.' : 'Henüz alt tür yok; en az bir alt tür ekleyin.') + '</div>';
    var sy = q('#kfAltSay'); if(sy) sy.textContent = F.altlar.length + ' alt tür · ' + (O.length ? O.map(function(r){ return ORAN[r][0]; }).join(', ') : 'ölçü yok');
  }
  function havuzCiz(){ var el = q('#kfHavuzK'), F = FS; if(!el) return;
    var ops = [['kendi', 'Bu kalıbın havuzu'], ['modul', m.ad + ' genel havuzu']].concat(tumKalip().filter(function(y){ return !y.p.arsiv && y.p.id !== F.id; }).map(function(y){ return [y.p.id, y.k.ad + ' › ' + y.p.ad]; }));
    el.innerHTML = T.secimHtml('kfHavuz', 'Havuz', ops, F.havuz || 'kendi'); if(window.kbSecimKur) window.kbSecimKur(el); }
  function onizCiz(){
    var el = q('#kfOn'), F = topla(); if(!el) return; var pl = F.mec.indexOf(S.onPl) > -1 ? S.onPl : F.mec[0]; S.onPl = pl;
    var x = bul(F.id), kon = x ? x.k.ad : (F.konSec === '__yeni' ? (F.konYeni || 'Yeni konsept') : F.konSec || '—');
    var sp = { id: F.id || 'yeni', ad: F.ad || 'Yeni kalıp', alt: F.altlar.map(function(a){ return a.ad; }), arsiv: x && x.p.arsiv, yeni: !x || x.p.yeni, surum: x ? F.surum + 1 : 1 };
    var kh = kart({ p: sp, k: { ad: kon }, ki: x ? x.ki : 0, pi: x ? x.pi : m.konseptler.length, F: F }, true);
    var gh = '';
    if(pl){ var fk = (F.bicim[pl] || [])[0], fd = fmtBul(pl, fk) || FMT[pl][0], r = fd[2], h = hesap(pl), up = null, ds = '';
      F.altlar.some(function(a){ if(a.g && a.g[r]){ up = a.g[r]; return true; } var t = tasarimHtml(a.dk, r, 0); if(t){ ds = t; return true; } return false; }); /* sıradaki ilk alt türün tasarımı */
      var foto = 'background-image:url(' + (m.id === 'gastro' ? KGOR + 'frico.jpg' : GOR + (m.gorsel || 'mentor.jpg')) + ')';
      var met = esc(metinKur(F, pl)).replace(/\{(\w+)\}/g, '<code>$1</code>').replace(/(^|\s)(#[^\s#]+)/g, '$1<span class="ksk-link">$2</span>');
      gh = '<div class="kb-platformlar kf-on-mec" role="tablist" aria-label="Önizleme mecrası">' + F.mec.map(function(p2){ return mecBtn(p2, p2 === pl, 'data-kf-onpl'); }).join('') + '</div>'
        + '<div class="kb-sosyal-kart p-' + pl + '"><div class="ksk-tg"><div class="ksk-bas"><span class="kh-ava kb-logo-isaret"></span><div><b>' + esc(h.ad) + I('fa-solid fa-circle-check') + '</b><span>' + esc(h.tut) + ' · 1 dk</span></div>' + I('fa-solid fa-ellipsis ksk-noktalar') + '</div>'
        + '<div class="ksk-metin">' + met + '</div><div class="ksk-gorsel kf-on-gor" style="aspect-ratio:' + ORAN[r][1] + ';' + (up ? 'background-image:url(' + up + ')' : ds ? 'background:#111' : foto) + '">' + ds + '</div>'
        + '<div class="ksk-eylem">' + I('fa-regular fa-comment') + I('fa-solid fa-retweet') + I('fa-regular fa-heart') + I('fa-regular fa-bookmark') + '</div></div></div>'
        + '<p class="kb-onizle-not">' + esc(fd[1] + ' ' + ORAN[r][0] + ' · ' + fd[3]) + ' · yer tutucular gönderide dolar' + (up ? '' : ds ? ' · kalıp tasarımı' : ' · tasarım yüklenmedi, havuz fotoğrafı') + '</p>';
    } else gh = '<div class="kf-bos">' + I('fa-solid fa-share-nodes') + 'Örnek gönderi için önce mecra seçin.</div>';
    el.innerHTML = '<div class="kf-on-izgara"><div><div class="kb-fs-tt kf-on-tt">Kütüphane kartı</div><div class="kf-on-kart mt-kalip-izgara" inert>' + kh + '</div></div><div><div class="kb-fs-tt kf-on-tt">Örnek gönderi</div>' + gh + '</div></div>';
    olcekle(el);
  }
  function olcekle(kok){ (kok || document).querySelectorAll('.kf-on-gor > .kf-tas').forEach(function(t){ var w = t.parentNode.clientWidth; if(w) t.style.transform = 'scale(' + (w / +t.getAttribute('data-w')) + ')'; }); }

  /* ---------- doğrulama: hatalı bölümün sekmesi işaretlenir, kayıt yapılmaz ---------- */
  function denetle(F){
    var L = [], ek = function(p, el, mt, s){ L.push({ p: p, el: el, m: mt, s: s || null }); }, Y = (KR && KR.YASAK) || {};
    if(!F.id){ if(F.konSec === '__yeni' && !F.konYeni) ek('kfP1', '#kfKonAd', 'Yeni konsept adı yazın'); if(!F.konSec) ek('kfP1', '#kfKon', 'Konsept seçin'); }
    if(!F.ad) ek('kfP1', '#kfAd', 'Kalıp adı zorunlu');
    else if(!F.doc){ var kon = F.id ? (bul(F.id) || {}).k : m.konseptler.filter(function(c){ return c.ad === (F.konSec === '__yeni' ? F.konYeni : F.konSec) && !c.devralinan; })[0];
      if(kon && kon.kaliplar.some(function(p){ return p.id !== F.id && trk(p.ad) === trk(F.ad); })) ek('kfP1', '#kfAd', 'Bu konseptte aynı adla kalıp var'); }
    if(!F.aciklama) ek('kfP1', '#kfAcik', 'Tek satır açıklama zorunlu');
    if(!F.mec.length) ek('kfP2', '.kf-mec', 'En az bir mecra seçin');
    F.mec.forEach(function(pl){ if(!(F.bicim[pl] || []).length) ek('kfP2', '[data-kf-fsatir="' + pl + '"] .chips', MAD[pl][1] + ' için en az bir format seçin'); });
    if(!F.sik) ek('kfP3', '#kfSik', 'Sıklık zorunlu');
    var si = q('#kfSaat input'); if(si && si.value.trim()) ek('kfP3', '#kfSaat', 'Yazılan saat eklenmedi: SS.dd biçiminde yazıp Enter');
    if(!F.kapi) ek('kfP3', '[data-kf-kapi]', 'Giriş kapısı seçin');
    if(!F.kaynak) ek('kfP3', (q('#kfKaynak') || {}).dataset && q('#kfKaynak').dataset.deger === '__yeni' ? '#kfKaynakAd' : '#kfKaynak', 'Kaynak seçin');
    if(!F.zor.length) ek('kfP4', '#kfZor', 'En az bir zorunlu alan ekleyin');
    var ortak = F.zor.filter(function(a){ return F.ops.indexOf(a) > -1; }); if(ortak.length) ek('kfP4', '#kfOps', '“' + ortak.join(', ') + '” hem zorunlu hem opsiyonel olamaz');
    var yasak = [].concat(Y.saglik || [], Y.ai || [], Y.abarti || []);
    F.mec.forEach(function(pl){ var sn = sinir(pl), isk = (F.isk[pl] || '').trim(), n = metinKur(F, pl).length, tg = F.tag[pl] || [];
      if(!isk) ek('kfP5', '#kfIsk_' + pl, MAD[pl][1] + ' iskeleti boş', pl);
      else if(n > sn.metin) ek('kfP5', '#kfIsk_' + pl, MAD[pl][1] + ' metni ' + n + ' karakter; sınır ' + sn.metin.toLocaleString('tr'), pl);
      if(isk && sn.link === false && /\{baglanti\}|https?:\/\/|www\./i.test(isk)) ek('kfP5', '#kfIsk_' + pl, MAD[pl][1] + ' metninde link olmaz (doküman)', pl);
      var yy = yasak.filter(function(w){ return trk(isk + ' ' + F.son + ' ' + F.cagri).indexOf(trk(w)) > -1; }); if(yy.length) ek('kfP5', '#kfIsk_' + pl, 'Yasaklı ifade: ' + yy.join(', '), pl);
      if(tg.length > sn.hashtag[1]) ek('kfP5', '#kfTag_' + pl, MAD[pl][1] + '\'de en fazla ' + sn.hashtag[1] + ' hashtag', pl);
      var kotu = tg.filter(function(t){ return !/^#[0-9a-zçğıöşü_]+$/.test(t) || (Y.etiket || []).indexOf(t) > -1; }); if(kotu.length) ek('kfP5', '#kfTag_' + pl, 'Geçersiz ya da yasak hashtag: ' + kotu.join(' '), pl);
    });
    if(!F.altlar.length && !(F.doc && !K.d[F.doc].alts.length)) ek('kfP6', '[data-kf-aekle]', 'En az bir alt tür ekleyin');
    F.altlar.forEach(function(a, i){ if(!a.ad) ek('kfP6', '#kfAlt_' + i, (i + 1) + '. alt türün adı boş'); else if(F.altlar.some(function(b, j){ return j < i && trk(b.ad) === trk(a.ad); })) ek('kfP6', '#kfAlt_' + i, '“' + a.ad + '” iki kez var'); });
    return L;
  }
  function isaretle(L, sessiz){
    var g = govde(); if(!g) return;
    g.querySelectorAll('.sa-form-tab.has-error, .kf-mt-sek .kb-platform.has-error').forEach(function(t){ t.classList.remove('has-error'); });
    L.forEach(function(h){ var t = g.querySelector('.sa-form-tab[data-panel="' + h.p + '"]'); if(t) t.classList.add('has-error'); if(h.s){ var b = g.querySelector('[data-kf-mt="' + h.s + '"]'); if(b) b.classList.add('has-error'); } });
    if(window.kbSekmeSigdir) setTimeout(window.kbSekmeSigdir, 0);
    if(sessiz || !L.length) return;
    L.forEach(function(h){ var el = g.querySelector(h.el); if(!el) return; var row = el.closest('.frow') || el.parentNode; row.classList.add('has-error');
      var f = row.querySelector(':scope > .ferr'); if(!f){ f = document.createElement('div'); f.className = 'ferr'; row.appendChild(f); } f.innerHTML = I('fa-solid fa-circle-exclamation') + '<span>' + esc(h.m) + '</span>'; });
    var ilk = L[0], t0 = g.querySelector('.sa-form-tab[data-panel="' + ilk.p + '"]'); if(t0 && !t0.classList.contains('is-on')) t0.click();
    if(ilk.s && ilk.s !== S.mt) mtSec(ilk.s);
    setTimeout(function(){ var e = g.querySelector(ilk.el); if(e){ (e.closest('.frow') || e).scrollIntoView({ block: 'center', behavior: 'smooth' }); } }, 40);
    bildir(L.length === 1 ? L[0].m : L.length + ' sorun var; işaretli sekmelere bakın (' + L.slice(0, 2).map(function(h){ return h.m; }).join(' · ') + (L.length > 2 ? ' …' : '') + ')', 'uyari');
  }
  var BOL = { Temel: ['ad', 'aciklama', 'ton', 'hassas'], Mecralar: ['mec', 'bicim'], Zamanlama: ['sik', 'gun', 'saat', 'hafta', 'yer', 'planNot', 'dm', 'kapi', 'kaynak'], Alanlar: ['zor', 'ops'], Metin: ['isk', 'tag', 'son', 'cagri'], Görsel: ['altlar', 'havuz'], 'AI talimatı': ['ai'] };
  function degisen(A, B){ return Object.keys(BOL).filter(function(b){ return BOL[b].some(function(k){ var a = A[k], c = B[k];
    if(k === 'isk' || k === 'tag' || k === 'bicim'){ var o1 = {}, o2 = {}; (A.mec || []).forEach(function(pl){ o1[pl] = (a || {})[pl]; }); (B.mec || []).forEach(function(pl){ o2[pl] = (c || {})[pl]; }); return js(o1) !== js(o2); }
    return js(a) !== js(c); }); }); }
  function kaydet(id){
    var F = topla(); if(!F) return; var L = denetle(F); if(L.length){ isaretle(L); return; }
    var ext = disa(F), deg = degisen(F0, F);
    if(id){ var x = bul(id); if(!x) return; var p = x.p, once = 'v' + (p.surum || 1);
      if(F.doc){
        var B = disa(kayit(x, true)), d = (V.kalip.degis = V.kalip.degis || {}), o = d[p.id] = d[p.id] || {};
        Object.keys(ext).forEach(function(k){ if(js(ext[k]) === js(B[k])) delete o[k]; else o[k] = ext[k]; p[k] = ext[k]; });
        o.surum = p.surum = (p.surum || 1) + 1;
        var DD = kurOku(), dd = K.d[F.doc], e = DD[F.doc] || {}, z0 = coz(F.ig), zamanAyni = js([z0.gun, z0.saat, z0.hafta, z0.yer]) === js([F.gun, F.saat, F.hafta, F.yer]) && F.planNot === F0.planNot;
        var yeni = { kaynak: F.kaynak, t: F.kapi, sik: F.sik, ig: zamanAyni ? F.ig : birles(F, F.planNot), dm: F.dm, m: F.mec.map(function(pl){ return MAD[pl][1]; }) };
        var esit = { kaynak: yeni.kaynak === dd.kaynak, t: yeni.t === (dd.t || tetik(dd.n)), sik: yeni.sik === dd.sik, ig: yeni.ig === dd.ig, dm: yeni.dm === (dd.dm || ''), m: js(yeni.m.slice().sort()) === js(dd.m.slice().sort()) };
        Object.keys(yeni).forEach(function(k){ if(esit[k]) delete e[k]; else e[k] = yeni[k]; });
        if(Object.keys(e).length) DD[F.doc] = e; else delete DD[F.doc]; kurYaz(DD); T.sakla();
      } else kDegis(p, (function(){ ext.surum = (p.surum || 1) + 1; return ext; })());
      T.iz('Kalıp güncellendi', x.k.ad + ' › ' + p.ad, once, 'v' + p.surum + (deg.length ? ' · ' + deg.join(', ') : ''));
      T.kapat(); cizKalip(); bildir(p.ad + ' kaydedildi: v' + p.surum + ' oluştu' + (deg.length ? ' (' + deg.join(', ') + ')' : '')); return; }
    var kon = F.konSec === '__yeni' ? F.konYeni : F.konSec; yeniKalip(kon, F, ext, 'Kalıp eklendi');
    T.kapat(); S.kon = 'hepsi'; S.arsiv = false; cizKalip(); bildir(F.ad + ' kalıbı eklendi; gönderi ekranında seçilebilir');
  }
  function yeniKalip(kon, F, ext, islem, kaynakAd){
    var nid = T.yeniId('k'), r = { mod: m.id, id: nid, konsept: kon, ad: F.ad, alt: ext.alt, alanlar: ext.alanlar, ton: F.ton, hassas: !!F.hassas, surum: 1 };
    (V.kalip.ekle = V.kalip.ekle || []).push(r);
    var c = m.konseptler.filter(function(y){ return y.ad === kon && !y.devralinan; })[0]; if(!c){ c = { ad: kon, kaliplar: [] }; m.konseptler.push(c); }
    var p = { id: nid, ad: F.ad, alt: ext.alt, alanlar: ext.alanlar, ton: F.ton, hassas: !!F.hassas, surum: 1, yeni: true }; c.kaliplar.push(p);
    ext.ad = F.ad; kDegis(p, ext);
    T.iz(islem, kon + ' › ' + (kaynakAd || F.ad), '—', kaynakAd ? F.ad : 'v1 · ' + F.mec.length + ' mecra · ' + F.altlar.length + ' alt tür'); return p;
  }
  function dokumanaDon(id){ var x = bul(id); if(!x) return; var p = x.p, d0 = docAd(p); if(!d0) return;
    window.kbOnay({ ikon: 'fa-rotate-left', baslik: 'Dokümandaki değerlere dönülsün mü?', metin: d0 + ' kalıbında yapılan bütün değişiklikler (mecra, format, zamanlama, kaynak, alanlar, metin, görsel, AI talimatı) silinir; Kaynak Kuralları da dokümana döner. Arşiv durumu korunur, işlem denetim izine yazılır.', evet: 'Dokümana Dön',
      evetIs: function(){ var d = V.kalip.degis || {}, o = d[p.id] || {}, ar = o.arsiv;
        Object.keys(o).forEach(function(k){ if(k !== 'arsiv') delete p[k]; }); if(ar != null) d[p.id] = { arsiv: ar }; else delete d[p.id];
        p.ad = d0; p.alt = K.d[d0].alts.map(function(a){ return a.ad; }); p.surum = 2 + x.pi;
        var DD = kurOku(); if(DD[d0]){ var ac = DD[d0].acik; delete DD[d0]; if(ac === false) DD[d0] = { acik: false }; kurYaz(DD); }
        T.sakla(); T.iz('Kalıp dokümana döndürüldü', x.k.ad + ' › ' + d0, 'Düzenlenmiş', 'Doküman değeri'); T.kapat(); cizKalip(); bildir(d0 + ' dokümandaki değerlere döndü'); } });
  }
  function mtSec(pl){ S.mt = pl; var g = govde(); if(!g) return; g.querySelectorAll('[data-kf-mt]').forEach(function(b){ var on = b.getAttribute('data-kf-mt') === pl; b.classList.toggle('is-on', on); b.setAttribute('aria-selected', on); }); g.querySelectorAll('[data-kf-mtp]').forEach(function(p){ p.hidden = p.getAttribute('data-kf-mtp') !== pl; }); }
  /* yükleme: küçük önizleme saklanır (uzun kenar 360 px) */
  var yukHedef = null;
  function kucultUzun(dosya, bitti){ var r = new FileReader(); r.onload = function(){ var img = new Image(); img.onload = function(){ var k = Math.min(1, 360 / Math.max(img.width, img.height)), w = Math.round(img.width * k), h = Math.round(img.height * k), c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(img, 0, 0, w, h); try{ bitti(c.toDataURL('image/jpeg', .74), img.width, img.height); }catch(e){ bitti(null); } }; img.onerror = function(){ bitti(null); }; img.src = r.result; }; r.onerror = function(){ bitti(null); }; r.readAsDataURL(dosya); }

  function detay(x){
    var p = x.p, k = x.k, F = kayit(x), sat = function(dt, dd){ return '<dt>' + dt + '</dt><dd>' + dd + '</dd>'; };
    T.ac(p.ad, esc(m.ad) + ' · ' + esc(k.ad) + ' · v' + (p.surum || 1),
      '<div class="kb-fs"><div class="kb-fs-tt">Alt türler</div><div class="mt-etkler">' + (F.altlar.map(function(a){ return '<span class="etk">' + esc(a.ad) + '</span>'; }).join('') || '<span class="muted">Yok</span>') + '</div>' + (F.aciklama ? '<p class="fhint">' + esc(F.aciklama) + '</p>' : '') + '</div>'
      + '<div class="kb-fs"><div class="kb-fs-tt">Alanlar</div><div class="ptable-wrap"><table class="ptable"><thead><tr><th>Alan</th><th>Tür</th><th>Durum</th></tr></thead><tbody>' + F.zor.map(function(a){ return [a, 1]; }).concat(F.ops.map(function(a){ return [a, 0]; })).map(function(a){ return '<tr><td>' + esc(a[0]) + '</td><td>' + esc(F.alTur[a[0]] || 'metin') + '</td><td>' + (a[1] ? '<span class="pstat ok">Zorunlu</span>' : '<span class="muted">Opsiyonel</span>') + '</td></tr>'; }).join('') + '</tbody></table></div></div>'
      + '<div class="kb-fs"><div class="kb-fs-tt">Mecralar ve zamanlama</div><dl class="kb-ozet-dl">' + F.mec.map(function(pl){ return sat(I(MAD[pl][2]) + ' ' + MAD[pl][1], esc((F.bicim[pl] || []).map(function(f){ var d = fmtBul(pl, f); return d ? d[1] + ' ' + ORAN[d[2]][0] : f; }).join(', '))); }).join('')
        + sat('Sıklık', esc(F.sik || '—')) + sat('Instagram', esc(birles(F, F.planNot) || F.ig || '—')) + sat('Diğer mecralar', esc(F.dm || '—')) + sat('Giriş kapısı', esc((KAPI[F.kapi] || ['', '—'])[1])) + sat('Kaynak', esc(F.kaynak || '—')) + '</dl></div>'
      + '<div class="kb-fs"><div class="kb-fs-tt">Metin iskeleti · mecra başına</div>' + F.mec.map(function(pl){ return '<div class="frow"><span class="flabel">' + I(MAD[pl][2]) + ' ' + MAD[pl][1] + '</span><pre class="mt-iskelet">' + esc(metinKur(F, pl)) + '</pre></div>'; }).join('') + '</div>'
      + '<div class="kb-fs"><div class="kb-fs-tt">Görsel kuralı</div><dl class="kb-ozet-dl"><dt>Havuz</dt><dd>' + esc(havuzMetin(F, p)) + ' · üst üste aynı görsel yok</dd><dt>Ölçüler</dt><dd>' + (oranlar(F).map(function(r){ return ORAN[r][0]; }).join(' · ') || '—') + '</dd></dl></div>'
      + '<div class="kb-fs"><div class="kb-fs-tt">AI talimatı</div><dl class="kb-ozet-dl"><dt>Ton</dt><dd>' + esc(F.ton) + '</dd><dt>Hassas konu</dt><dd>' + (F.hassas ? 'Açık: AI taslağı otomatik yayına giremez' : 'Kapalı') + '</dd><dt>Talimat</dt><dd>' + esc(F.ai || '—') + '</dd><dt>Yasaklı ifadeler</dt><dd>' + esc(((KR && KR.YASAK && KR.YASAK.saglik) || ['mucize', 'kesin sonuç', 'garanti']).join(', ')) + '</dd></dl></div>',
      (p.arsiv ? '' : '<a class="btn btn-acc btn-sm" href="gonderi.html" data-mt-kalip="' + x.ki + '-' + x.pi + '" data-mt-yetki="hazirlar">' + I('fa-solid fa-pen-to-square') + 'Bu Kalıpla Gönderi Oluştur</a>') + (p.devralinan ? '' : '<button type="button" class="btn btn-ghost btn-sm" data-kt="duzenle" data-id="' + p.id + '" data-mt-yetki="yonetir">' + I('fa-solid fa-pen') + 'Düzenle</button>'));
  }

  /* ---------- görsel havuzu ---------- */
  function gorseller(){
    var sil = (V.gorsel.sil || []), l = [];
    for(var i = 0; i < 10; i++) l.push({ id: m.id + '-g' + i, i: i, ad: m.ad + ' havuzu · ' + (i < 9 ? '0' : '') + (i + 1), kaynak: ['Unsplash', 'Pexels', 'Kendi çekimimiz'][i % 3], lisans: ['Unsplash Lisansı', 'Pexels Lisansı', 'Ticari · şirket'][i % 3] });
    (V.gorsel.ekle || []).forEach(function(g){ if(g.mod === m.id) l.push(g); });
    return l.filter(function(g){ return sil.indexOf(g.id) === -1; });
  }
  function cizHavuz(){
    var l = gorseller(), vars = ((V.gorsel.varsayilan || {})[m.id]) || (l[0] && l[0].id);
    document.getElementById('ktHavuz').innerHTML = l.map(function(g){
      var st = g.src ? 'background-image:url(' + g.src + ');background-size:cover;background-position:center' : 'background-image:url(' + GOR + (m.gorsel || 'mentor.jpg') + ');background-position:' + ((g.i * 23) % 100) + '% ' + ((g.i * 37) % 100) + '%;background-size:' + (180 + (g.i % 3) * 40) + '%';
      return '<figure class="mt-havuz-oge"><div class="mt-havuz-gor" style="' + st + '">' + (g.id === vars ? '<span class="pstat ok">' + I('fa-solid fa-star') + 'Varsayılan</span>' : '') + (g.src ? '<span class="pstat info">Yüklendi</span>' : '') + '</div>'
        + '<figcaption><b>' + esc(g.ad) + '</b><small>' + esc(g.kaynak) + (g.foto ? ' · ' + esc(g.foto) : '') + ' · ' + esc(g.lisans) + ' · ticari kullanım ✓' + (g.kalipAd ? ' · ' + esc(g.kalipAd) : '') + '</small>'
        + '<span class="mt-kontrol">' + I('fa-solid fa-check') + 'yazı yok ' + I('fa-solid fa-check') + 'logo yok ' + I('fa-solid fa-check') + 'arma yok ' + I('fa-solid fa-check') + 'tanınır yüz yok</span>'
        + '<span class="mt-havuz-eylem">' + (g.id === vars ? '' : '<button type="button" class="btn btn-ghost btn-sm" data-kt="vars" data-id="' + g.id + '" data-mt-yetki="yonetir">' + I('fa-regular fa-star') + 'Varsayılan Yap</button>')
        + (g.id === vars ? '' : '<button type="button" class="ia-btn danger" data-kt="gsil" data-id="' + g.id + '" data-mt-yetki="yonetir" aria-label="Havuzdan çıkar" title="Havuzdan çıkar">' + I('fa-solid fa-trash') + '</button>') + '</span></figcaption></figure>';
    }).join('');
    document.getElementById('ktSayH').textContent = l.length;
    if(T.yetki) T.yetki(document.getElementById('ktHavuz'));
  }
  var yuklenen = null;
  function yukleForm(){
    yuklenen = null;
    var ks = tumKalip().filter(function(x){ return !x.p.arsiv; }).map(function(x){ return [x.p.id, x.k.ad + ' › ' + x.p.ad]; });
    T.ac('Havuza Görsel Yükle', 'Lisans ve içerik kontrolü olmadan görsel havuza girmez',
      '<div class="kb-fs"><div class="kb-fs-tt">Görsel</div><label class="kb-yukle mt-dosya" for="gyDosya"><span id="gyOn">' + I('fa-solid fa-cloud-arrow-up') + '<b>Görsel seçin</b><span>JPG ya da PNG · en az 1080 px önerilir</span></span><input type="file" id="gyDosya" accept="image/jpeg,image/png,image/webp" class="sr-only"></label></div>'
      + '<div class="kb-fs"><div class="kb-fs-tt">Havuz</div>' + (ks.length ? T.secimHtml('gyKalip', 'Kalıp', ks, ks[0][0]) : '<p class="fhint">Bu modülde kalıp yok; görsel modülün genel havuzuna eklenir.</p>') + '</div>'
      + '<div class="kb-fs"><div class="kb-fs-tt">Kaynak ve lisans</div>' + T.alan('gyKaynak', 'Kaynak platform', '', { zorunlu: 1, yer: 'Unsplash, Pexels, kendi çekimimiz…' }) + T.alan('gyFoto', 'Fotoğrafçı / sahip', '', { zorunlu: 1 }) + T.alan('gyUrl', 'Sayfa adresi', '', { yer: 'https://', tip: 'url' }) + T.alan('gyLis', 'Lisans', '', { zorunlu: 1, yer: 'Örn. Unsplash Lisansı' })
      + T.anahtar('gyTic', 'Ticari kullanıma açık', 'Kapalıysa görsel havuza alınamaz', false) + '</div>'
      + '<div class="kb-fs"><div class="kb-fs-tt">İçerik kontrolü (atlanamaz)</div>' + ['Görselde yazı yok', 'Logo yok', 'Arma yok', 'Tanınır yüz yok'].map(function(t, i){ return '<label class="kb-secenek"><input type="checkbox" id="gyK' + i + '"> ' + t + '</label>'; }).join('') + '</div>',
      '<button type="button" class="btn btn-acc btn-sm" data-kt="gkaydet">' + I('fa-solid fa-upload') + 'Havuza Ekle</button>');
  }
  function kucult(dosya, bitti){
    var r = new FileReader(); r.onload = function(){ var img = new Image(); img.onload = function(){ var w = 480, h = Math.round(img.height * w / img.width); var c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(img, 0, 0, w, h); try{ bitti(c.toDataURL('image/jpeg', .72), img.width, img.height); }catch(e){ bitti(null); } }; img.onerror = function(){ bitti(null); }; img.src = r.result; }; r.readAsDataURL(dosya);
  }
  function gKaydet(){
    if(!yuklenen) return T.hata('gyDosya', 'Önce bir görsel seçin');
    var ks = T.deger('gyKaynak'), ft = T.deger('gyFoto'), url = T.deger('gyUrl'), lis = T.deger('gyLis');
    if(!ks) return T.hata('gyKaynak', 'Kaynak platform zorunlu');
    if(!ft) return T.hata('gyFoto', 'Fotoğrafçı / sahip zorunlu');
    if(url && !/^https?:\/\/\S+\.\S+/.test(url)) return T.hata('gyUrl', 'Sayfa adresi https:// ile başlamalı');
    if(!lis) return T.hata('gyLis', 'Lisans zorunlu');
    if(!T.deger('gyTic')) return T.hata('gyTic', 'Ticari kullanıma açık olmayan görsel havuza alınamaz');
    for(var i = 0; i < 4; i++) if(!T.deger('gyK' + i)) return T.hata('gyK' + i, 'İçerik kontrolünün dört maddesi de işaretlenmeli');
    var kid = T.deger('gyKalip'), kx = kid ? bul(kid) : null;
    var g = { mod: m.id, id: T.yeniId('gv'), ad: yuklenen.ad, src: yuklenen.src, kaynak: ks, foto: ft, url: url, lisans: lis, kalip: kid || null, kalipAd: kx ? kx.p.ad : '' };
    (V.gorsel.ekle = V.gorsel.ekle || []).push(g);
    try{ T.sakla(); }catch(e){ g.src = null; T.sakla(); }
    T.iz('Havuza görsel eklendi', (kx ? kx.p.ad : m.ad) + ' · ' + g.ad, '—', lis); T.kapat(); cizHavuz(); cizKalip(); bildir('Görsel havuza eklendi; her mecra için odak noktası hesaplandı');
  }

  /* ---------- olaylar ---------- */
  document.addEventListener('change', function(e){
    if(e.target.id === 'gyDosya' && e.target.files[0]){ var f = e.target.files[0];
      if(!/^image\//.test(f.type)) return T.hata('gyDosya', 'Yalnız görsel dosyası yüklenebilir');
      kucult(f, function(src, w, h){ yuklenen = { ad: f.name.replace(/\.[^.]+$/, ''), src: src };
        var on = document.getElementById('gyOn'); if(on) on.innerHTML = (src ? '<img src="' + src + '" alt="" class="mt-dosya-on">' : '') + '<b>' + esc(f.name) + '</b><span>' + (w ? w + '×' + h + ' px' : '') + (w && w < 1080 ? ' · 1080 px altı: bazı mecralarda bulanık görünebilir' : '') + '</span>'; });
      return; }
    if(e.target.id === 'kfDosya'){ var dz = e.target.files && e.target.files[0], hd = yukHedef; e.target.value = ''; if(!dz || !hd || !FS) return;
      if(!/^image\/(jpeg|png|webp)$/.test(dz.type)) return bildir('Yalnız JPG, PNG ya da WebP tasarım yüklenebilir', 'hata');
      if(!dz.size) return bildir('Dosya boş (0 bayt)', 'hata'); if(dz.size > 15 * 1024 * 1024) return bildir('Dosya 15 MB\'tan büyük', 'hata');
      kucultUzun(dz, function(src, w, h){ if(!src) return bildir('Görsel okunamadı; dosya bozuk olabilir', 'hata'); topla();
        var a = FS.altlar[hd.i]; if(!a) return; a.g = a.g || {}; a.g[hd.r] = src; gorselCiz();
        var fark = Math.abs(w / h - ORAN[hd.r][1]) / ORAN[hd.r][1]; bildir(a.ad + ' · ' + ORAN[hd.r][0] + ' tasarımı yüklendi (' + w + '×' + h + ' px)' + (fark > .03 ? '; oran ' + ORAN[hd.r][0] + ' değil, ortadan kırpılarak gösterilir' : ''), fark > .03 ? 'uyari' : null); });
      return; }
    var mc = e.target.closest && e.target.closest('[data-kf-mec]');
    if(mc && FS){ mc.closest('.kb-platform').classList.toggle('is-on', mc.checked); topla(); var pl = mc.getAttribute('data-kf-mec');
      if(mc.checked){ if(!FS.bicim[pl] || !FS.bicim[pl].length) FS.bicim[pl] = FS.doc ? fmtTuret(K.d[FS.doc], pl) : [FMT[pl][0][0]]; if(FS.isk[pl] == null) FS.isk[pl] = ISK[pl]; if(!FS.tag[pl]) FS.tag[pl] = tagVars(pl); if(!S.mt) S.mt = pl; }
      fmtCiz(); metinCiz(); gorselCiz(); }
  });
  /* kaydet: kitin zorunlu alan denetiminden önce bütün bölümler birlikte denetlenir (hatalı sekmelerin hepsi işaretlenir) */
  window.addEventListener('click', function(e){ var b = e.target.closest && e.target.closest('[data-kt="kaydet"]'); if(!b || b.classList.contains('mt-kilitli')) return; e.preventDefault(); e.stopPropagation(); kaydet(b.getAttribute('data-id')); }, true);
  function saatHata(row, v){ row.classList.add('has-error'); var f = row.querySelector(':scope > .ferr'); if(!f){ f = document.createElement('div'); f.className = 'ferr'; row.appendChild(f); } f.innerHTML = I('fa-solid fa-circle-exclamation') + '<span>“' + esc(v) + '” saat değil: SS.dd biçiminde yazın (08.00)</span>'; }
  /* kit, alandan çıkınca (change) satırdaki hatayı siler; yazılı kalan geçersiz saat için hata geri konur */
  document.addEventListener('change', function(e){ var cg = e.target.closest && e.target.closest('[data-kf-saat]'); if(!cg || e.target.tagName !== 'INPUT') return; var v = e.target.value.trim(); if(v && !saatNorm(v)) saatHata(cg.closest('.frow'), v); });
  /* saat alanı doğrulayıcısı: kitin çip girdisi Enter/virgülde ekler; önce biçim burada denetlenir ve SS.dd'ye çevrilir */
  document.addEventListener('keydown', function(e){
    var i = e.target, cg = i.closest && i.closest('[data-kf-saat]'); if(!cg || i.tagName !== 'INPUT' || (e.key !== 'Enter' && e.key !== ',')) return;
    var v = i.value.trim(); if(!v) return; var n = saatNorm(v), row = cg.closest('.frow');
    if(!n){ e.preventDefault(); e.stopImmediatePropagation(); saatHata(row, v); return; }
    i.value = n; row.classList.remove('has-error');
    if(cipler(cg).indexOf(n) > -1){ e.preventDefault(); e.stopImmediatePropagation(); i.value = ''; bildir(n + ' zaten ekli'); }
  }, true);
  document.addEventListener('kb-tarih', function(e){
    var k = e.target, id = k.getAttribute && k.getAttribute('data-kf-saat-sec'); if(!id || !k.kbSaat) return;
    var cg = document.getElementById(id), v = k.kbSaat(); k.kbAyarla(null); if(!cg || !v) return;
    var l = cipler(cg); if(l.indexOf(v) > -1){ bildir(v + ' zaten ekli'); return; }
    l.push(v); l.sort(); if(cg.kbDegerYaz) cg.kbDegerYaz(l.join('|')); var row = cg.closest('.frow'); if(row) row.classList.remove('has-error');
    cg.dispatchEvent(new Event('input', { bubbles: true }));
  });
  var zz = null;
  document.addEventListener('input', function(e){
    if(!FS || !govde() || !govde().contains(e.target)) return;
    var tg = e.target.closest('[data-kf-tag]');
    if(tg) tg.querySelectorAll('.kb-cip').forEach(function(c){ var v = c.dataset.deger, n = '#' + trk(v.replace(/^#+/, '').replace(/\s+/g, '')); if(v !== n){ c.dataset.deger = n; c.firstChild.textContent = n; } });
    if(e.target.closest('#kfMetin') || e.target.closest('#kfSon') || e.target.closest('#kfCagri')) metinSay();
    clearTimeout(zz); zz = setTimeout(function(){ if(govde() && govde().querySelector('.sa-form-tab.has-error')) isaretle(denetle(topla()), true); }, 200);
  });
  document.addEventListener('kb-secim', function(e){
    if(!FS || !govde() || !govde().contains(e.target)) return; var id = e.target.id, v = e.detail && e.detail.deger;
    if(id === 'kfKon'){ var r = q('#kfKonAdS'); if(r) r.hidden = v !== '__yeni'; }
    if(id === 'kfKaynak'){ var r2 = q('#kfKaynakAdS'); if(r2) r2.hidden = v !== '__yeni'; if(v === '__yeni') setTimeout(function(){ var a = q('#kfKaynakAd'); if(a) a.focus(); }, 30); }
  });
  document.addEventListener('click', function(e){
    var x, s = e.target.closest('[data-kt]');
    if(s && !s.classList.contains('mt-kilitli')){ var k = s.getAttribute('data-kt'), id = s.getAttribute('data-id'), it = id ? bul(id) : null;
      if(k === 'yeni'){ S.yeniKon = false; form(null); } if(k === 'yeniKon'){ S.yeniKon = true; form(null); }
      if(k === 'duzenle') form(it); if(k === 'detay') detay(it); if(k === 'iptal') T.kapat(); if(k === 'dokuman') dokumanaDon(id);
      if(k === 'cogalt'){ var Fc = kayit(it), konA = it.k.ad; Fc.doc = null; Fc.ad = it.p.ad + ' (kopya)'; Fc.altlar = Fc.altlar.map(function(a){ return { ad: a.ad, dk: a.dk, g: a.g || {} }; });
        var pc = yeniKalip(konA, Fc, disa(Fc), 'Kalıp çoğaltıldı', it.p.ad); cizKalip(); bildir(pc.ad + ' oluşturuldu; düzenleyip kaydedebilirsiniz'); }
      if(k === 'arsiv'){ var ar = !it.p.arsiv; kDegis(it.p, { arsiv: ar }); T.iz(ar ? 'Kalıp arşivlendi' : 'Kalıp arşivden çıkarıldı', it.k.ad + ' › ' + it.p.ad, ar ? 'Aktif' : 'Arşivde', ar ? 'Arşivde' : 'Aktif'); cizKalip();
        bildir(ar ? it.p.ad + ' arşivlendi; gönderi ekranında seçilemez' : it.p.ad + ' yeniden aktif', null, function(){ kDegis(it.p, { arsiv: !ar }); cizKalip(); }); }
      if(k === 'gyukle') yukleForm(); if(k === 'gkaydet') gKaydet();
      if(k === 'vars'){ var eski = ((V.gorsel.varsayilan || {})[m.id]) || m.id + '-g0'; (V.gorsel.varsayilan = V.gorsel.varsayilan || {})[m.id] = id; T.sakla(); T.iz('Varsayılan görsel değişti', m.ad + ' havuzu', eski, id); cizHavuz(); bildir('Varsayılan görsel değişti; havuz boşalırsa bu görsele dönülür'); }
      if(k === 'gsil'){ (V.gorsel.sil = V.gorsel.sil || []).push(id); T.sakla(); T.iz('Görsel havuzdan çıkarıldı', m.ad + ' havuzu', id, '—'); cizHavuz(); bildir('Görsel havuzdan çıkarıldı', null, function(){ V.gorsel.sil = V.gorsel.sil.filter(function(x){ return x !== id; }); T.sakla(); cizHavuz(); }); }
      return; }
    if(FS && govde() && govde().contains(e.target)){
      if((x = e.target.closest('[data-kf-fmt]'))){ x.classList.toggle('is-on'); x.setAttribute('aria-pressed', x.classList.contains('is-on')); topla(); gorselCiz(); return; }
      if((x = e.target.closest('[data-kf-gun], [data-kf-hafta]'))){ x.classList.toggle('is-on'); x.setAttribute('aria-pressed', x.classList.contains('is-on')); return; }
      if((x = e.target.closest('[data-kf-kapi]'))){ x.parentNode.querySelectorAll('.chip').forEach(function(c){ c.classList.toggle('is-on', c === x); c.setAttribute('aria-pressed', c === x); }); return; }
      if((x = e.target.closest('[data-kf-mt]'))){ mtSec(x.getAttribute('data-kf-mt')); return; }
      if((x = e.target.closest('[data-kf-onpl]'))){ S.onPl = x.getAttribute('data-kf-onpl'); onizCiz(); return; }
      if((x = e.target.closest('.sa-form-tab[data-panel]'))){ var pn = x.getAttribute('data-panel'); if(pn === 'kfP8') setTimeout(onizCiz, 0); if(pn === 'kfP6'){ topla(); setTimeout(gorselCiz, 0); } if(pn === 'kfP5') setTimeout(metinSay, 0); return; }
      if(e.target.closest('[data-kf-aekle]')){ topla(); FS.altlar.push({ ad: '', dk: null, g: {} }); gorselCiz(); var yi = q('#kfAlt_' + (FS.altlar.length - 1)); if(yi) yi.focus(); return; }
      if((x = e.target.closest('[data-kf-asira]'))){ topla(); var ps = x.getAttribute('data-kf-asira').split('|'), i0 = +ps[0], j0 = i0 + (+ps[1]); if(j0 < 0 || j0 >= FS.altlar.length) return; var t0 = FS.altlar[i0]; FS.altlar[i0] = FS.altlar[j0]; FS.altlar[j0] = t0; gorselCiz(); var fb = q('[data-kf-asira="' + j0 + '|' + ps[1] + '"]'); if(fb && !fb.disabled) fb.focus(); return; }
      if((x = e.target.closest('[data-kf-asil]'))){ topla(); var si = +x.getAttribute('data-kf-asil'), sa = FS.altlar[si];
        window.kbOnay({ tehlike: true, baslik: '“' + (sa.ad || (si + 1) + '. alt tür') + '” silinsin mi?', metin: 'Alt tür ve yüklenen tasarımları formdan kalkar; kalıp kaydedilince geçerli olur. Yayımlanmış gönderiler eski sürümde kalır.', evet: 'Sil',
          evetIs: function(){ var sk = FS.altlar.splice(si, 1)[0]; gorselCiz(); bildir('“' + (sk.ad || 'Alt tür') + '” silindi', null, function(){ topla(); FS.altlar.splice(si, 0, sk); gorselCiz(); }); } }); return; }
      if((x = e.target.closest('[data-kf-yukle]'))){ topla(); var yp = x.getAttribute('data-kf-yukle').split('|'); yukHedef = { i: +yp[0], r: yp[1] }; var fi = q('#kfDosya'); if(fi) fi.click(); return; }
      if((x = e.target.closest('[data-kf-gsil]'))){ topla(); var gp = x.getAttribute('data-kf-gsil').split('|'), ga = FS.altlar[+gp[0]], eskiG = ga && ga.g[gp[1]]; if(!eskiG) return; delete ga.g[gp[1]]; gorselCiz();
        bildir(ORAN[gp[1]][0] + ' tasarımı kaldırıldı', null, function(){ topla(); ga.g[gp[1]] = eskiG; gorselCiz(); }); return; }
    }
    if((x = e.target.closest('[data-kt-sekme]'))){ var sk = x.getAttribute('data-kt-sekme'); document.querySelectorAll('[data-kt-sekme]').forEach(function(c){ c.classList.toggle('is-on', c === x); }); document.querySelectorAll('[data-kt-panel]').forEach(function(p){ p.hidden = p.getAttribute('data-kt-panel') !== sk; }); }
    if((x = e.target.closest('[data-kt-kon]'))){ S.kon = x.getAttribute('data-kt-kon'); S.arsiv = false; cizKalip(); }
    if(e.target.closest('[data-kt-arsiv]')){ S.arsiv = !S.arsiv; S.kon = 'hepsi'; cizKalip(); }
  });
  window.addEventListener('resize', function(){ var o = q('#kfOn'); if(o) olcekle(o); });
  function bas(){ esc = T.esc; I = T.I; bildir = T.bildir; pik = T.pik; pad = T.pad; cizKalip(); cizHavuz();
    var a = document.getElementById('ktAra'); if(a) a.addEventListener('input', function(){ S.ara = a.value.trim().toLocaleLowerCase('tr'); cizKalip(); }); }
  if(document.readyState === 'complete') setTimeout(bas, 10); else window.addEventListener('load', function(){ setTimeout(bas, 10); });
})();
