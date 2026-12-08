/* Dada Mentor · oturum bağlamı ve prototip deposu (head'de, çekirdekten önce).
   - Prototip deposu: eklenen/değişen her kayıt (modül, hesap, kalıp, görsel, kullanıcı, yetki, gönderi, yorum durumu) tarayıcıda saklanır
     ve sayfa açılırken temel verinin üstüne işlenir. Full-stack'te bunların hepsi API'den gelir; arayüz aynı kalır.
   - Her işlem denetim izine yazılır (MT.iz).
   - Kullanıcı yalnız yetkili olduğu modülleri görür; seçili modül dışındaki satırlar çekirdek kurulmadan kaldırılır.
   Saklama: localStorage, yoksa window.name (aynı sekmede kalır). */
(function(){
  var M = window.MENTOR; if(!M) return;
  function oku(k){ var v = null; try{ v = localStorage.getItem(k); }catch(e){}
    if(!v){ try{ var w = window.name.indexOf('mentor:') === 0 ? JSON.parse(window.name.slice(7)) : {}; v = w[k] || null; }catch(e){} }
    try{ return JSON.parse(v) || {}; }catch(e){ return {}; } }
  function yaz(k, d){ var v = JSON.stringify(d); try{ localStorage.setItem(k, v); }catch(e){}
    try{ var w = window.name.indexOf('mentor:') === 0 ? JSON.parse(window.name.slice(7)) : {}; w[k] = v; window.name = 'mentor:' + JSON.stringify(w); }catch(e){} }
  var D = oku('mentor.durum');
  var V = oku('mentor.veri');
  ['modul', 'hesap', 'kalip', 'gorsel', 'kullanici', 'akis', 'yorum'].forEach(function(k){ V[k] = V[k] || {}; });
  V.denetim = V.denetim || [];

  /* ---------- temel verinin üstüne kayıtlar ---------- */
  (V.modul.ekle || []).forEach(function(m){ if(!M.moduller.some(function(x){ return x.id === m.id; })) M.moduller.push(m); });
  var MOD = {}; M.moduller.forEach(function(m){ MOD[m.id] = m; m.hesaplar = m.hesaplar || {}; m.konseptler = m.konseptler || []; m.metin = m.metin || {}; });
  M.moduller.forEach(function(m){ var o = (V.modul.degis || {})[m.id]; if(o) for(var k in o) m[k] = o[k]; });
  (V.hesap.ekle || []).forEach(function(h){ var m = MOD[h.mod]; if(!m) return; var l = m.hesaplar[h.pl] = m.hesaplar[h.pl] || []; if(!l.some(function(x){ return x.id === h.id; })) l.push(h); });
  M.moduller.forEach(function(m){ Object.keys(m.hesaplar).forEach(function(pl){
    m.hesaplar[pl] = m.hesaplar[pl].filter(function(h){ return (V.hesap.sil || []).indexOf(h.id) === -1; });
    m.hesaplar[pl].forEach(function(h){ var o = (V.hesap.degis || {})[h.id]; if(o) for(var k in o) h[k] = o[k]; });
    var v = (V.hesap.varsayilan || {})[m.id + ':' + pl]; if(v) m.hesaplar[pl].forEach(function(h){ h.varsayilan = h.id === v ? 1 : 0; });
    if(!m.hesaplar[pl].some(function(h){ return h.varsayilan; }) && m.hesaplar[pl][0]) m.hesaplar[pl][0].varsayilan = 1;
    if(!m.hesaplar[pl].length) delete m.hesaplar[pl];
  }); });
  (V.kalip.ekle || []).forEach(function(k){ var m = MOD[k.mod]; if(!m) return; var kon = m.konseptler.filter(function(x){ return x.ad === k.konsept; })[0];
    if(!kon){ kon = { ad: k.konsept, kaliplar: [] }; m.konseptler.push(kon); }
    if(!kon.kaliplar.some(function(x){ return x.id === k.id; })) kon.kaliplar.push({ id: k.id, ad: k.ad, alt: k.alt, alanlar: k.alanlar, hassas: k.hassas, ton: k.ton, surum: k.surum || 1, yeni: true }); });
  M.moduller.forEach(function(m){ m.konseptler.forEach(function(kon, ki){ kon.kaliplar.forEach(function(p, pi){
    p.id = p.id || (m.id + '-' + ki + '-' + pi); var o = (V.kalip.degis || {})[p.id]; if(o) for(var k in o) p[k] = o[k]; p.surum = p.surum || (2 + pi); }); }); });
  /* kalıp devralma: açıksa üst modülün konseptleri salt okunur eklenir (hesap ve token asla devralınmaz) */
  M.moduller.forEach(function(m){ if(!m.devral || !m.ust || !MOD[m.ust]) return;
    if(!Object.keys(m.metin).length){ var um = MOD[m.ust].metin || {}; for(var mk in um) m.metin[mk] = um[mk]; }
    MOD[m.ust].konseptler.forEach(function(k){ if(k.devralinan) return; m.konseptler.push({ ad: k.ad, devralinan: MOD[m.ust].ad, kaliplar: k.kaliplar.map(function(p){ var c = {}; for(var x in p) c[x] = p[x]; c.devralinan = MOD[m.ust].ad; return c; }) }); }); });
  (V.kullanici.ekle || []).forEach(function(p){ if(!M.personel.some(function(x){ return x.id === p.id; })) M.personel.push(p); });
  M.personel.forEach(function(p){ var o = (V.kullanici.yetki || {})[p.id]; if(o) for(var k in o) p.yetki[k] = o[k];
    var d = (V.kullanici.degis || {})[p.id]; if(d) for(var k2 in d) p[k2] = d[k2];
    M.moduller.forEach(function(m){ if(!p.yetki[m.id]) p.yetki[m.id] = p.admin ? 'yonetir' : 'yok'; }); });
  (V.akis.ekle || []).forEach(function(a){ if(!M.akis.some(function(x){ return x.id === a.id; })) M.akis.push(a); });
  M.akis.forEach(function(a){ var o = (V.akis.degis || {})[a.id]; if(o) for(var k in o) a[k] = o[k]; });

  /* ---------- oturum ---------- */
  var KISI = {}; M.personel.forEach(function(p){ KISI[p.id] = p; });
  var kisi = KISI[D.kisi] && KISI[D.kisi].aktif !== false ? D.kisi : 'selin', P = KISI[kisi];
  var SIRA = M.seviye.map(function(s){ return s[0]; });
  var izinli = M.moduller.filter(function(m){ return (P.yetki[m.id] || 'yok') !== 'yok'; }).map(function(m){ return m.id; });
  var mod = izinli.indexOf(D.mod) > -1 ? D.mod : (izinli.indexOf(M.varsayilan) > -1 ? M.varsayilan : izinli[0]);
  D.kisi = kisi; D.mod = mod; yaz('mentor.durum', D);
  var sayi = 0;
  window.MT = {
    D: D, V: V, kisi: P, mod: mod, izinli: izinli, seviye: P.yetki[mod] || 'yok', MOD: MOD,
    yeter: function(gerek){ return SIRA.indexOf(window.MT.seviye) >= SIRA.indexOf(gerek); },
    kaydet: function(ek){ for(var k in ek) D[k] = ek[k]; yaz('mentor.durum', D); },
    sakla: function(){ yaz('mentor.veri', V); },
    yeniId: function(on){ sayi++; return on + Date.now().toString(36) + sayi; },
    simdiYaz: function(){ var d = new Date(), p = function(n){ return (n < 10 ? '0' : '') + n; }; return p(d.getDate()) + '.' + p(d.getMonth() + 1) + '.' + d.getFullYear() + ' ' + p(d.getHours()) + '.' + p(d.getMinutes()); },
    /* denetim izi: kim, ne, hangi kayıt, önce, sonra */
    iz: function(islem, hedef, once, sonra, modul){ V.denetim.unshift({ m: modul || mod, t: window.MT.simdiYaz(), k: P.ad, i: islem, h: hedef, o: once == null ? '—' : String(once), s: sonra == null ? '—' : String(sonra) }); V.denetim = V.denetim.slice(0, 300); window.MT.sakla(); },
    sifirla: function(){ try{ localStorage.removeItem('mentor.veri'); localStorage.removeItem('mentor.durum'); }catch(e){} try{ window.name = ''; }catch(e){} }
  };
  var per = { ad: P.ad, bas_harf: P.bh, unvan: P.unvan, eposta: P.eposta };
  var pp = (window.PANEL || {}).personalar || {}; Object.keys(pp).forEach(function(k){ pp[k] = per; });

  /* ---------- modül izolasyonu + yorum durum kayıtları (çekirdek liste kurulmadan önce) ---------- */
  /* bekleyen = İncelenecek: yasaklı etikete takılıp mecrada gizlenen ya da yalnız işaretlenen yorum, ekip bakacak (onay adımı yok). cop = mecradan silindi. */
  var YDUR = { bekleyen: ['wait', 'İncelenecek'], yanit: ['info', 'Yanıt Bekliyor'], yayinda: ['ok', 'Yayında'], gizli: ['off', 'Gizli'], spam: ['warm', 'Spam'], cop: ['off', 'Silindi'] };
  window.MT.YDUR = YDUR;
  window.MT.ayikla = function(){
    document.querySelectorAll('[data-modul]').forEach(function(el){ var v = el.getAttribute('data-modul'); if(v !== mod && v !== '*') el.remove(); });
    document.querySelectorAll('tr[data-satir][data-yorum]').forEach(function(tr){ var o = (V.yorum.durum || {})[tr.getAttribute('data-satir')]; if(!o) return;
      tr.setAttribute('data-durum', o); var st = tr.querySelector('[data-yr-durum]'); if(st && YDUR[o]){ st.className = 'pstat ' + YDUR[o][0]; st.textContent = YDUR[o][1]; } });
  };
  document.addEventListener('DOMContentLoaded', window.MT.ayikla);
})();
