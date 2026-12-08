/* Dada Mentor v2 · İçerik Havuzu: marka sitesinden düşen taslaklar (örnek veri). Olay / takvim / elle; onaysız yayın yok. */
(function(){
  var M = window.MENTOR, T = window.MT, K = window.MENTOR_KALIP; if(!M || !T) return;
  var GOR = '../../veri/gorsel/kalip/';
  var TET = { olay: ['fa-solid fa-bolt', 'Olay'], takvim: ['fa-solid fa-calendar-day', 'Takvim'], elle: ['fa-solid fa-hand', 'Elle'] };
  var HAM = T.mod === 'gastro' && K ? [
    ['h1', 'Şefin Tarifi', 'Friuli usulü çıtır peynir krebi: Frico', 'olay', 'Berkan Güneş tarif yayınladı', '02.12.2026 12.55', 'frico', 'taslak'],
    ['h2', 'Tarif', 'Modena usulü Tigelle', 'olay', 'Berkan Güneş tarif yayınladı', '02.12.2026 12.20', 'tigelle', 'taslak'],
    ['h3', 'Adım Adım Tarif', 'Pommes Dauphine, adım adım', 'olay', 'Tarif yayınlandı · adım fotoğrafları tam', '02.12.2026 11.45', 'pommes', 'taslak'],
    ['h4', 'Püf Noktası', 'Kesilmiş avokado 2 gün nasıl yeşil kalır?', 'olay', 'Püf Noktaları\'na yeni kayıt', '02.12.2026 11.10', 'mozza', 'taslak'],
    ['h5', 'Mutfak Sırrı', 'Pilavı demlerken kapağın altına havlu koy', 'olay', 'Mutfak Sırları\'na yeni kayıt', '02.12.2026 10.35', 'pilav', 'taslak'],
    ['h6', 'Bugün Ne Pişirsem?', 'Bugün ne pişirsem? 3 cevap', 'takvim', 'Her gün · arşivden 3 tarif seçildi', '02.12.2026 10.00', 'corba', 'taslak'],
    ['h7', 'Besin Değeri', 'Bal kabağı çorbası: 1 porsiyon', 'olay', 'Tarifin besin analizi tamamlandı', '02.12.2026 09.20', 'corba', 'taslak'],
    ['h9', 'Sizden Gelenler', 'Bu hafta mutfağımız: üye tarifi', 'olay', 'Üye tarifi editör onayından geçti', '01.12.2026 18.44', 'makarna', 'onay'],
    ['h10', 'Malzeme Kartı', 'Bal kabağı: doğru seçim 3 işaret', 'olay', 'Malzeme ansiklopedisine yeni kayıt', '01.12.2026 12.10', 'corba', 'onay'],
    ['h11', 'Tarif', 'Ahtapot salatası', 'olay', 'Tarif yayınlandı', '01.12.2026 11.32', 'polpo', 'red'],
    ['h12', 'Duyuru', 'Yeni: Fiş okutma', 'elle', 'Ekip hazırladı', '30.11.2026 10.00', 'seppie', 'onay'],
    ['h13', 'Püf Noktası', 'Püf noktası: pilav tane tane', 'olay', 'Püf Noktaları\'na yeni kayıt', '30.11.2026 09.15', 'pilav', 'onay', ['Ece Demirel', '30.11.2026 10.20']],
    ['h8', 'Haftalık Plan · Pro', 'Haftanın sofrası: 7 gün, 7 tarif', 'takvim', 'Her pazartesi', '30.11.2026 09.00', 'kofte', 'onay']
  ] : [];
  var sakli = {}; try{ sakli = JSON.parse(localStorage.getItem('mtHavuz') || '{}'); }catch(e){}
  var VERI = HAM.map(function(r){ return { id: r[0], durum: r[1], baslik: r[2], tetik: r[3], neden: r[4], zaman: r[5], gorsel: r[6], hal: sakli[r[0]] || r[7], onay: r[8] || null }; });
  /* Otomasyon Haritası aynı örnek veriyi okur; havuz ekranı dışında çizim ve tıklama dinleyicisi kurulmaz */
  window.MENTOR_HAVUZ = VERI; if(!document.getElementById('hvGovde')) return;
  var S = { hal: 'taslak', tetik: 'hepsi', ara: '' };
  var $ = function(id){ return document.getElementById(id); };
  function kpi(cls, ic, n, l, d){ return '<div class="kpi-card ' + cls + '"><div class="kpi-ico">' + T.I(ic) + '</div><div><div class="kpi-num">' + n + '</div><div class="kpi-lbl">' + l + '</div><div class="kpi-delta flat">' + d + '</div></div></div>'; }
  var DIK = { 'Tarif': 'fa-solid fa-utensils', 'Adım Adım Tarif': 'fa-solid fa-list-ol', 'Mutfak Sırrı': 'fa-solid fa-lightbulb', 'Bugün Ne Pişirsem?': 'fa-solid fa-bowl-food', 'Püf Noktası': 'fa-solid fa-wand-magic-sparkles', 'Malzeme Kartı': 'fa-solid fa-carrot', 'Besin Değeri': 'fa-solid fa-scale-balanced', 'Şefin Tarifi': 'fa-solid fa-kitchen-set', 'Sizden Gelenler': 'fa-solid fa-users', 'Haftalık Plan · Pro': 'fa-solid fa-calendar-week', 'Duyuru': 'fa-solid fa-bullhorn', 'Video ve Reels Kapağı': 'fa-solid fa-video' };
  var MIK = { Instagram: 'fa-brands fa-instagram', Facebook: 'fa-brands fa-facebook', X: 'fa-brands fa-x-twitter', Telegram: 'fa-brands fa-telegram', Pinterest: 'fa-brands fa-pinterest', LinkedIn: 'fa-brands fa-linkedin', YouTube: 'fa-brands fa-youtube', NSosyal: 'fa-solid fa-n' }, GUNLUK = 4;
  function siraSatir(v, i, n){
    var D = (K && K.d[v.durum]) || { kaynak: '—', m: [], ig: '' }, yer = i < GUNLUK, esc = T.esc, I = T.I;
    var b = function(is, ik, ad, pas){ return '<button type="button" class="ia-btn" data-hv-sira="' + is + '" data-hv-id="' + v.id + '" title="' + ad + '" aria-label="' + ad + '"' + (pas ? ' disabled' : '') + '>' + I(ik) + '</button>'; };
    return '<tr><td class="kb-ana" style="min-width:330px"><div style="display:flex;gap:12px;align-items:center"><span class="pstat warm" style="min-width:30px;justify-content:center">' + (i + 1) + '</span><span class="rcp-thumb" style="background-image:url(' + GOR + v.gorsel + '.jpg)"></span><div style="min-width:0"><div class="rcp-name" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:270px" title="' + esc(v.baslik) + '">' + esc(v.baslik) + '</div><div class="rcp-by"><span class="kb-ai-etk">' + I(DIK[v.durum] || 'fa-solid fa-layer-group') + esc(v.durum) + '</span></div></div></div></td>'
      + '<td class="kb-gizle-m" style="white-space:nowrap">' + esc(D.kaynak) + '</td><td><span class="mt-mecler" style="display:inline-flex;gap:8px">' + D.m.map(function(x){ return '<span title="' + x + '">' + I(MIK[x] || 'fa-solid fa-share-nodes') + '</span>'; }).join('') + '</span></td>'
      + '<td class="kb-gizle-m">' + esc(D.ig) + '</td><td class="kb-gizle-m"><span class="pstat ' + (yer ? 'info' : 'warm') + '">' + (yer ? 'Sırada' : 'Bugün yer yok') + '</span></td>'
      + '<td><div style="display:flex;gap:6px;justify-content:flex-end;flex-wrap:nowrap">' + b('yukari', 'fa-solid fa-arrow-up', 'Yukarı al', i === 0) + b('asagi', 'fa-solid fa-arrow-down', 'Aşağı al', i === n - 1) + '<a class="ia-btn" href="gonderi.html?taslak=' + v.id + '" title="Düzenle" aria-label="Düzenle">' + I('fa-solid fa-pen') + '</a>' + b('cikar', 'fa-solid fa-ban', 'Sıradan çıkar') + '</div></td></tr>';
  }
  function ciz(){
    var esc = T.esc, I = T.I;
    var say = function(h){ return VERI.filter(function(v){ return v.hal === (h === 'sira' ? 'onay' : h); }).length; };
    $('hvKpi').innerHTML = kpi('warm', 'fa-solid fa-inbox', say('taslak'), 'Taslak Onay Bekliyor', 'onaysız yayın yok')
      + kpi('info', 'fa-solid fa-bolt', VERI.filter(function(v){ return v.zaman.indexOf('02.12.2026') === 0; }).length, 'Bugün Havuza Düşen', 'olay ve takvim tetikleri')
      + kpi('ok', 'fa-solid fa-circle-check', say('onay'), 'Onaylanıp Akışa Geçti', 'Yayın Akışı\'nda zamanlandı')
      + kpi('', 'fa-solid fa-diagram-project', K ? Object.keys(K.d).length : 0, 'Kaynak Kuralı', 'hangi içerik hangi durumu açar');
    document.querySelectorAll('[data-hv-hal]').forEach(function(c){ var h = c.getAttribute('data-hv-hal'); c.classList.toggle('is-on', h === S.hal); c.querySelector('.ch-cnt').textContent = say(h); });
    document.querySelectorAll('[data-hv-tetik]').forEach(function(c){ c.classList.toggle('is-on', c.getAttribute('data-hv-tetik') === S.tetik); });
    var g = VERI.filter(function(v){ return v.hal === (S.hal === 'sira' ? 'onay' : S.hal) && (S.tetik === 'hepsi' || v.tetik === S.tetik) && (!S.ara || (v.baslik + ' ' + v.durum + ' ' + v.neden).toLocaleLowerCase('tr').indexOf(S.ara) > -1); });
    var BAS = S.hal === 'sira' ? ['Sıra ve İçerik', 'Kaynak', 'Mecralar', 'Plan', 'Durum', ''] : ['İçerik', 'Kaynak', 'Tetik', 'Mecralar', 'Havuza Düştü', '']; document.querySelectorAll('.ptable thead th').forEach(function(th, i){ th.textContent = BAS[i]; });
    $('hvGovde').innerHTML = g.length ? g.map(function(v, i){
      if(S.hal === 'sira') return siraSatir(v, i, g.length);
      var D = (K && K.d[v.durum]) || { kaynak: '—', m: [], ig: '' }, t = TET[v.tetik], pu = 70 + (v.id.charCodeAt(1) * 7 + v.id.length * 5) % 29;
      var ey = '<a class="ia-btn" href="gonderi.html?taslak=' + v.id + '" title="Aç ve düzenle" aria-label="Aç ve düzenle">' + I('fa-solid fa-pen') + '</a>';
      if(v.hal === 'taslak') ey += '<button type="button" class="ia-btn" data-hv-is="onay" data-hv-id="' + v.id + '" title="Onayla" aria-label="Onayla">' + I('fa-solid fa-check') + '</button><button type="button" class="ia-btn" data-hv-is="red" data-hv-id="' + v.id + '" title="Reddet" aria-label="Reddet">' + I('fa-solid fa-xmark') + '</button>';
      else ey += '<button type="button" class="ia-btn" data-hv-is="taslak" data-hv-id="' + v.id + '" title="Taslağa Al" aria-label="Taslağa Al">' + I('fa-solid fa-rotate-left') + '</button>';
      return '<tr><td class="kb-ana" style="min-width:330px"><div style="display:flex;gap:12px;align-items:center"><span class="rcp-thumb" style="background-image:url(' + GOR + v.gorsel + '.jpg)"></span><div style="min-width:0"><div class="rcp-name" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:270px" title="' + esc(v.baslik) + '">' + esc(v.baslik) + '</div><div class="rcp-by"><span class="kb-ai-etk">' + I(DIK[v.durum] || 'fa-solid fa-layer-group') + esc(v.durum) + '</span></div></div></div></td>'
        + '<td class="kb-gizle-m" style="white-space:nowrap">' + esc(D.kaynak) + '<div style="display:flex;align-items:center;gap:6px;margin-top:4px" title="Hazırlık puanı: alanlar, görsel ve mecra kilitleri"><span style="width:46px;height:5px;border-radius:3px;background:rgba(0,0,0,.1);overflow:hidden;display:inline-block"><span style="display:block;height:100%;width:' + pu + '%;background:#12805C"></span></span><b style="font-size:12px;color:#0E6B4C">%' + pu + ' hazır</b></div></td>'
        + '<td><div class="rcp-name"><span class="hv-tetik t-' + (t[1] === 'Takvim' ? 'takvim' : t[1] === 'Elle' ? 'elle' : 'olay') + '">' + I(t[0]) + t[1] + '</span></div><div class="rcp-by">' + esc(v.neden) + '</div></td>'
        + '<td class="kb-gizle-m"><div class="rcp-name mt-mecler" style="display:flex;gap:8px">' + (D.m.length ? D.m.map(function(x){ return '<span title="' + x + '">' + I(MIK[x] || 'fa-solid fa-share-nodes') + '</span>'; }).join('') : '—') + '</div><div class="rcp-by">' + esc(D.ig) + '</div></td>'
        + '<td class="kb-gizle-m"><span class="kb-tarih">' + esc(v.zaman) + '</span></td>'
        + '<td><div style="display:flex;gap:6px;justify-content:flex-end;flex-wrap:nowrap">' + ey + '</div></td></tr>';
    }).join('') : '<tr><td colspan="6"><div class="pnl-empty"><div class="pe-ico">' + I('fa-solid fa-inbox') + '</div><h2>' + (HAM.length ? 'Bu süzgeçte içerik yok' : 'Bu modülün sitesi henüz bağlı değil') + '</h2><p>' + (HAM.length ? 'Süzgeci değiştirin ya da aramayı kısaltın.' : 'İlk bağlanan Dada Gastro. Modül sitesi bağlanınca yayınlanan içerikler buraya taslak olarak düşer.') + '</p></div></td></tr>';
    $('hvSay').textContent = g.length + ' içerik';
  }
  document.addEventListener('click', function(e){
    var x = e.target.closest('[data-hv-hal]'); if(x){ S.hal = x.getAttribute('data-hv-hal'); ciz(); return; }
    x = e.target.closest('[data-hv-tetik]'); if(x){ S.tetik = x.getAttribute('data-hv-tetik'); ciz(); return; }
    x = e.target.closest('[data-hv-sira]'); if(x){
      var L = VERI.filter(function(r){ return r.hal === 'onay'; }), si = L.map(function(r){ return r.id; }).indexOf(x.getAttribute('data-hv-id')), sis = x.getAttribute('data-hv-sira'), sj = sis === 'yukari' ? si - 1 : si + 1; if(si < 0) return;
      if(sis === 'cikar'){ L[si].hal = 'taslak'; sakli[L[si].id] = 'taslak'; try{ localStorage.setItem('mtHavuz', JSON.stringify(sakli)); }catch(err){} if(T.iz) T.iz('Sosyal sıradan çıkarıldı', L[si].durum + ' · ' + L[si].baslik, 'Sırada', 'Taslak'); T.bildir('Sıradan çıkarıldı; taslaklara döndü'); }
      else if(L[sj]){ var ia = VERI.indexOf(L[si]), ib = VERI.indexOf(L[sj]); VERI[ia] = L[sj]; VERI[ib] = L[si]; T.bildir('Sıra güncellendi'); }
      ciz(); return;
    }
    /* hv-satir-ac: satırın kendisine tıklamak içeriği Gönderi ekranında açar */
    if(!e.target.closest('a,button,[data-hv-is],[data-hv-sira]')){ var sr = e.target.closest('tbody tr'); if(sr && sr.querySelector('.rcp-thumb')){ var ah = sr.querySelector('a[href^="gonderi.html"]'); location.href = ah ? ah.getAttribute('href') : 'gonderi.html'; return; } }
    x = e.target.closest('[data-hv-is]'); if(x){
      var v = VERI.filter(function(r){ return r.id === x.getAttribute('data-hv-id'); })[0], is = x.getAttribute('data-hv-is'); if(!v) return;
      var once = v.hal; v.hal = is; sakli[v.id] = is; try{ localStorage.setItem('mtHavuz', JSON.stringify(sakli)); }catch(err){}
      var AD = { onay: 'Onaylandı', red: 'Reddedildi', taslak: 'Taslak' };
      if(T.iz) T.iz('Havuz içeriği ' + (is === 'onay' ? 'onaylandı' : is === 'red' ? 'reddedildi' : 'taslağa alındı'), v.durum + ' · ' + v.baslik, AD[once], AD[is]);
      T.bildir(is === 'onay' ? 'Onaylandı; Yayın Akışı\'nda plan saatine zamanlandı' : is === 'red' ? 'Reddedildi; hiçbir mecraya gitmeyecek' : 'Taslağa alındı'); ciz();
    }
  });
  function bas(){ var a = $('hvAra'); if(a) a.addEventListener('input', function(){ S.ara = a.value.trim().toLocaleLowerCase('tr'); ciz(); }); ciz(); }
  if(document.readyState === 'complete') setTimeout(bas, 10); else window.addEventListener('load', function(){ setTimeout(bas, 10); });
})();
