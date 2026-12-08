/* Dada Mentor v2 · Kaynak Kuralları: hangi içerik ya da takvim hangi durumu açar (PDF tablosu + tetik varsayımı).
   Her kural düzenlenebilir; değişiklik bu tarayıcıda saklanır (mtKural) ve denetim izine yazılır. */
(function(){
  var T = window.MT, K = window.MENTOR_KALIP; if(!T) return;
  var TET = { olay: ['fa-solid fa-bolt', 'Olay', 'Kayıt yayınlanınca taslak düşer'], takvim: ['fa-solid fa-calendar-day', 'Takvim', 'Zamanı gelince arşivden seçilir'], elle: ['fa-solid fa-hand', 'Elle', 'Ekip hazırlar'] };
  var MEC = ['Instagram', 'Facebook', 'X', 'Telegram', 'LinkedIn', 'YouTube', 'Pinterest', 'NSosyal'];
  var MIK = { Instagram: 'fa-brands fa-instagram', Facebook: 'fa-brands fa-facebook', X: 'fa-brands fa-x-twitter', Telegram: 'fa-brands fa-telegram', Pinterest: 'fa-brands fa-pinterest', LinkedIn: 'fa-brands fa-linkedin', YouTube: 'fa-brands fa-youtube', NSosyal: 'fa-solid fa-n' };
  /* "Ayda 2" → "Ayda 2 kez"; "+ bilgi mecraları" → "bilgi mecralarında da" (yalnız gösterim, veri aynı kalır) */
  function sikYaz(t){ return String(t || '').replace(/^(Ayda|Haftada|Günde|Yılda)\s+(\d+)(?!\s*kez)/, '$1 $2 kez').replace(/\s*\+\s*bilgi mecraları/, ' · bilgi mecralarında da'); }
  function tetik(n){ return n === 4 || n === 19 ? 'takvim' : n >= 11 ? 'elle' : 'olay'; }
  var S = { t: 'hepsi', s: 1 }, BOY = 20, D = {};
  try { D = JSON.parse(localStorage.getItem('mtKural') || '{}') || {}; } catch(e){ D = {}; }
  function sakla(){ try { localStorage.setItem('mtKural', JSON.stringify(D)); } catch(e){} }
  function kural(ad){ var d = K.d[ad], o = D[ad] || {};
    return { ad: ad, n: d.n, fmt: d.fmt, kaynak: o.kaynak != null ? o.kaynak : d.kaynak, t: o.t || d.t || tetik(d.n), sik: o.sik != null ? o.sik : d.sik, ig: o.ig != null ? o.ig : d.ig, m: o.m || d.m, dm: o.dm != null ? o.dm : (d.dm || ''), acik: o.acik !== false, degisti: !!D[ad] && Object.keys(o).some(function(k){ return k !== 'acik'; }) }; }
  function kaynaklar(){ var g = {}; Object.keys(K.d).forEach(function(a){ g[K.d[a].kaynak] = 1; }); Object.keys(D).forEach(function(a){ if(D[a].kaynak) g[D[a].kaynak] = 1; }); return Object.keys(g).sort(function(a, b){ return a.localeCompare(b, 'tr'); }); }
  function liste(){ return T.mod === 'gastro' && K ? Object.keys(K.d).map(kural).sort(function(a, b){ return a.n - b.n; }) : []; }
  function ciz(){
    var esc = T.esc, I = T.I, L = liste();
    document.querySelectorAll('[data-kk-t]').forEach(function(c){ var t = c.getAttribute('data-kk-t'); c.classList.toggle('is-on', t === S.t); c.querySelector('.ch-cnt').textContent = L.filter(function(r){ return t === 'hepsi' || r.t === t; }).length; });
    var g = L.filter(function(r){ return S.t === 'hepsi' || r.t === S.t; });
    var tum = g.length; g = g.slice((S.s - 1) * BOY, S.s * BOY); var sy = document.getElementById('kkSayfa'); if(sy) sy.innerHTML = window.V2Sayfa ? window.V2Sayfa(tum, BOY, S.s) : '';
    document.getElementById('kkGovde').innerHTML = g.length ? g.map(function(r){ var t = TET[r.t];
      return '<tr data-kk-satir="' + esc(r.ad) + '"' + (r.acik ? '' : ' style="opacity:.55"') + '><td><span class="kb-tarih">' + String(r.n).padStart(2, '0') + '</span></td>'
        + '<td class="kb-ana" style="min-width:220px"><div class="rcp-name">' + esc(r.ad) + (r.degisti ? ' <span class="pstat wait" title="Dokümandaki değerden farklı">Düzenlendi</span>' : '') + '</div><div class="rcp-by">' + I('fa-solid fa-database') + ' ' + esc(r.kaynak) + ' · ' + esc(r.fmt) + '</div></td>'
        + '<td><div class="rcp-name"><span class="hv-tetik t-' + r.t + '">' + I(t[0]) + t[1] + '</span></div><div class="rcp-by">' + t[2] + '</div></td>'
        + '<td class="kb-gizle-m"><div class="rcp-name">' + esc(sikYaz(r.sik)) + '</div><div class="rcp-by">' + esc(r.ig) + '</div></td>'
        + '<td class="kb-gizle-m" title="' + esc(r.dm) + '"><div class="rcp-name mt-mecler" style="display:flex;gap:9px;flex-wrap:nowrap">' + (r.m.length ? r.m.map(function(x){ return '<span title="' + x + '">' + I(MIK[x] || 'fa-solid fa-share-nodes') + '</span>'; }).join('') : '—') + '</div></td>'
        + '<td><div style="display:flex;gap:8px;align-items:center;justify-content:flex-end;flex-wrap:nowrap"><button type="button" class="ia-btn" data-kk-duz="' + esc(r.ad) + '" title="Kuralı düzenle" aria-label="' + esc(r.ad) + ' kuralını düzenle">' + I('fa-solid fa-pen') + '</button><label class="toggle"><input type="checkbox"' + (r.acik ? ' checked' : '') + ' data-kk-ac="' + esc(r.ad) + '" aria-label="' + esc(r.ad) + ' kuralı etkin"><span class="toggle-track"></span><span class="toggle-thumb"></span></label></div></td></tr>';
    }).join('') : '<tr><td colspan="6"><div class="pnl-empty"><div class="pe-ico">' + I('fa-solid fa-diagram-project') + '</div><h2>Bu modülde kaynak kuralı yok</h2><p>İlk bağlanan Dada Gastro; diğer markalar kendi içerik durumları onaylanınca eklenir.</p></div></td></tr>';
    document.getElementById('kkSay').textContent = tum + ' kural';
  }
  function duzenle(ad){
    var r = kural(ad), esc = T.esc, I = T.I;
    var g = '<div class="kb-fs"><div class="kb-fs-tt">Kaynak ve tetik</div>'
      + '<div class="frow"><label>Kaynak <span class="kb-zorunlu" aria-hidden="true">*</span></label>' + T.secimHtml('kkKaynak', 'Kaynak', kaynaklar().map(function(k){ return [k, k]; }), r.kaynak) + '<span class="fhint">İçeriğin çekildiği yer: site bölümü, uygulama özelliği ya da ekip</span></div>'
      + '<div class="frow"><label>Tetik</label><div class="chips" id="kkTetik">' + Object.keys(TET).map(function(k){ return '<button type="button" class="chip' + (k === r.t ? ' is-on' : '') + '" data-kk-tet="' + k + '">' + I(TET[k][0]) + TET[k][1] + '</button>'; }).join('') + '</div><span class="fhint">Olay: kayıt yayınlanınca · Takvim: zamanı gelince · Elle: ekip hazırlar</span></div></div>'
      + '<div class="kb-fs"><div class="kb-fs-tt">Sıklık ve yer</div>' + T.alan('kkSik', 'Sıklık', r.sik) + T.alan('kkIg', 'Instagram yeri', r.ig, { ipucu: 'Yayın planındaki gün, saat ve hafta (Hf = ayın haftası)' }) + T.alan('kkDm', 'Diğer mecra saatleri', r.dm, { ipucu: 'Dokümandaki "Diğer mecralar (saat)" sütunu' }) + '</div>'
      + '<div class="kb-fs"><div class="kb-fs-tt">Mecralar</div><div class="chips" id="kkMec" style="flex-wrap:wrap">' + MEC.map(function(m){ return '<button type="button" class="chip' + (r.m.indexOf(m) >= 0 ? ' is-on' : '') + '" data-kk-mec="' + m + '">' + m + '</button>'; }).join('') + '</div></div>'
      + T.anahtar('kkAcik', 'Kural etkin', 'Kapalıysa bu durum için havuza taslak düşmez', r.acik)
      + '<div class="kb-bant"><i class="fa-solid fa-circle-info" aria-hidden="true"></i><span>Başlangıç değerleri içerik durumları dokümanından gelir. Tetik türü dokümanda yok, prototip varsayımıdır; karar Yasin Bey\'de.</span></div>';
    var c = '<button type="button" class="btn btn-ghost btn-sm" data-kk-sifir="' + esc(ad) + '">' + I('fa-solid fa-rotate-left') + 'Dokümana Dön</button><button type="button" class="btn btn-ghost btn-sm" data-kk-iptal>İptal Et</button><button type="button" class="btn btn-acc btn-sm" data-kk-kaydet="' + esc(ad) + '">' + I('fa-solid fa-check') + 'Kaydet</button>';
    T.ac(String(r.n).padStart(2, '0') + ' · ' + ad, 'Kaynak kuralı · ' + r.fmt, g, c);
  }
  document.addEventListener('click', function(e){
    var x = e.target.closest('[data-kk-t]'); if(x){ S.t = x.getAttribute('data-kk-t'); S.s = 1; ciz(); return; }
    var y = e.target.closest('#kkSayfa [data-v2-s]'); if(y){ S.s = +y.getAttribute('data-v2-s'); ciz(); return; }
    x = e.target.closest('[data-kk-duz]'); if(x){ duzenle(x.getAttribute('data-kk-duz')); return; }
    x = e.target.closest('[data-kk-tet]'); if(x){ x.parentNode.querySelectorAll('.chip').forEach(function(c){ c.classList.toggle('is-on', c === x); }); return; }
    x = e.target.closest('[data-kk-mec]'); if(x){ x.classList.toggle('is-on'); return; }
    if(e.target.closest('[data-kk-iptal]')){ T.kapat(); return; }
    x = e.target.closest('[data-kk-sifir]'); if(x){ var a0 = x.getAttribute('data-kk-sifir'); delete D[a0]; sakla(); if(T.iz) T.iz('Kaynak kuralı dokümana döndürüldü', a0, 'Düzenlenmiş', 'Doküman değeri'); T.kapat(); ciz(); T.bildir('Kural dokümandaki değerlere döndü'); return; }
    x = e.target.closest('[data-kk-kaydet]'); if(x){
      var ad = x.getAttribute('data-kk-kaydet'), kok = x.closest('.kb-kap, .kb-cekmece, body'), eski = kural(ad);
      var q = function(id){ var el = kok.querySelector('#' + id) || document.getElementById(id); return el; };
      var kay = (T.deger('kkKaynak') || '').trim(); if(!kay){ T.bildir('Kaynak seçin'); return; }
      var tt = kok.querySelector('[data-kk-tet].is-on'), mm = Array.prototype.map.call(kok.querySelectorAll('[data-kk-mec].is-on'), function(c){ return c.getAttribute('data-kk-mec'); });
      if(!mm.length){ T.bildir('En az bir mecra seçin'); return; }
      D[ad] = { kaynak: kay, t: tt ? tt.getAttribute('data-kk-tet') : eski.t, sik: (q('kkSik').value || '').trim(), ig: (q('kkIg').value || '').trim(), dm: (q('kkDm').value || '').trim(), m: mm, acik: q('kkAcik').checked };
      sakla(); var yeni = kural(ad);
      if(T.iz) T.iz('Kaynak kuralı düzenlendi', ad, eski.kaynak + ' · ' + TET[eski.t][1] + ' · ' + eski.m.length + ' mecra', yeni.kaynak + ' · ' + TET[yeni.t][1] + ' · ' + yeni.m.length + ' mecra');
      T.kapat(); ciz(); T.bildir('Kural kaydedildi');
    }
  });
  document.addEventListener('change', function(e){ var x = e.target.closest('[data-kk-ac]'); if(x){ var ad = x.getAttribute('data-kk-ac'); D[ad] = D[ad] || {}; D[ad].acik = x.checked; sakla(); if(T.iz) T.iz('Kaynak kuralı ' + (x.checked ? 'açıldı' : 'kapatıldı'), ad, x.checked ? 'Kapalı' : 'Etkin', x.checked ? 'Etkin' : 'Kapalı'); T.bildir(x.checked ? 'Kural açıldı; yeni içerikler havuza düşer' : 'Kural kapatıldı; bu durum için taslak düşmez'); ciz(); } });
  if(document.readyState === 'complete') setTimeout(ciz, 10); else window.addEventListener('load', function(){ setTimeout(ciz, 10); });
})();
