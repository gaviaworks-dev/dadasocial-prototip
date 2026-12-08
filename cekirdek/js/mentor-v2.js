/* Dada Mentor v2 · genel davranışlar: uzun sayfalarda bölümleri sekmeye çevirir, listelere ortalı sayfalama verir. */
(function(){
  function sekmele(){
    var main = document.querySelector('main'); if(!main || document.body.getAttribute('data-sayfa') !== 'sosyal-medya.hesaplar' || main.querySelector('.v2-sek')) return;
    var K = Array.prototype.filter.call(main.children, function(c){ return c.tagName === 'SECTION' && c.querySelector('.pc-title'); }); if(K.length < 3) return;
    var bar = document.createElement('div'); bar.className = 'v2-sek chips'; bar.setAttribute('role', 'tablist'); bar.setAttribute('aria-label', 'Bölümler');
    bar.innerHTML = K.map(function(c, i){ return '<button type="button" class="chip" role="tab" data-v2-sek="' + i + '">' + c.querySelector('.pc-title').innerHTML + '</button>'; }).join('');
    main.insertBefore(bar, K[0]);
    function goster(i){ K.forEach(function(c, j){ c.hidden = j !== i; }); bar.querySelectorAll('.chip').forEach(function(b, j){ b.classList.toggle('is-on', j === i); }); try{ sessionStorage.setItem('v2sek', i); }catch(e){} }
    bar.addEventListener('click', function(e){ var b = e.target.closest('[data-v2-sek]'); if(b) goster(+b.getAttribute('data-v2-sek')); });
    var ilk = 0; try{ ilk = +sessionStorage.getItem('v2sek') || 0; }catch(e){} goster(Math.min(ilk, K.length - 1));
  }
  /* V2Sayfa(toplam, boy, sayfa) → ortalı sayfalama HTML'i; düğmeler data-v2-s taşır */
  window.V2Sayfa = function(toplam, boy, s){
    var n = Math.max(1, Math.ceil(toplam / boy)); s = Math.min(Math.max(1, s), n); if(toplam <= boy) return '';
    var b = function(h, ik, ad, pas){ return '<button type="button" class="ia-btn" data-v2-s="' + h + '" title="' + ad + '" aria-label="' + ad + '"' + (pas ? ' disabled' : '') + '><i class="fa-solid ' + ik + '" aria-hidden="true"></i></button>'; };
    var no = ''; for(var i = Math.max(1, s - 2); i <= Math.min(n, s + 2); i++) no += '<button type="button" class="ia-btn' + (i === s ? ' is-on' : '') + '" data-v2-s="' + i + '">' + i + '</button>';
    return '<div class="v2-sayfa"><span class="mt-pc-alt">' + toplam + ' sonuçtan ' + ((s - 1) * boy + 1) + '–' + Math.min(toplam, s * boy) + '</span><div class="v2-d">' + b(1, 'fa-angles-left', 'İlk sayfa', s === 1) + b(s - 1, 'fa-angle-left', 'Önceki', s === 1) + no + b(s + 1, 'fa-angle-right', 'Sonraki', s === n) + b(n, 'fa-angles-right', 'Son sayfa', s === n) + '</div><span></span></div>';
  };
  function bas(){ sekmele(); setTimeout(sekmele, 500); }
  if(document.readyState === 'complete') setTimeout(bas, 30); else window.addEventListener('load', function(){ setTimeout(bas, 30); });
})();

/* v2 · etkin menü grubu da daraltılabilir (çekirdek yalnız etkin olmayan grupları kapatıyordu) */
document.addEventListener('click', function(e){
  var b = e.target.closest('.sa-mgrp.is-etkin > .sa-msec'); if(!b) return;
  var g = b.parentNode, k = g.classList.toggle('v2-kapali'); b.setAttribute('aria-expanded', k ? 'false' : 'true');
});

/* V2-MARKA-RENK · seçili modülün ana rengi --marka değişkenine yazılır; durum rozetleri bu renkle boyanır */
(function(){
  var R = { gastro: '#DC3D17', kids: '#DC3D17', diet: '#009A44', fit: '#0093D0', gurme: '#742982', mentor: '#8A6A00' };
  function uygula(){ try { var T = window.MT || {}, m = typeof T.mod === 'function' ? T.mod() : T.mod, id = m && (m.id || m); document.documentElement.style.setProperty('--marka', R[id] || R.gastro); } catch(e){} }
  uygula(); document.addEventListener('click', function(){ setTimeout(uygula, 60); });
})();

/* V2-SAAT · "08.00–22.00" metin kutusu yerine başlangıç ve bitiş saati seçicisi; değer aynı biçimde gizli kutuya yazılır */
(function(){
  function kur(){
    var el = document.getElementById('maPencere'); if(!el || el.dataset.v2saat) return; el.dataset.v2saat = '1';
    var m = (el.value || '08.00–22.00').match(/(\d{2})[.:](\d{2})\s*[–-]\s*(\d{2})[.:](\d{2})/) || [0, '08', '00', '22', '00'];
    function sec(deg, etiket){ var s = document.createElement('select'); s.className = el.className; s.setAttribute('aria-label', etiket);
      for(var h = 0; h < 24; h++) ['00', '30'].forEach(function(d){ var v = (h < 10 ? '0' : '') + h + '.' + d, o = document.createElement('option'); o.value = v; o.textContent = v; if(v === deg) o.selected = true; s.appendChild(o); });
      return s; }
    var a = sec(m[1] + '.' + (m[2] === '30' ? '30' : '00'), 'Yayın başlangıç saati'), b = sec(m[3] + '.' + (m[4] === '30' ? '30' : '00'), 'Yayın bitiş saati'), k = document.createElement('div'), ara = document.createElement('span');
    k.className = 'v2-saat'; ara.textContent = '–'; k.appendChild(a); k.appendChild(ara); k.appendChild(b);
    el.type = 'hidden'; el.parentNode.insertBefore(k, el);
    function yaz(){ if(b.value <= a.value){ b.value = a.value < '23.30' ? (function(){ var i = a.selectedIndex + 1; return a.options[Math.min(i, a.options.length - 1)].value; })() : '23.30'; }
      el.value = a.value + '–' + b.value; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); }
    a.addEventListener('change', yaz); b.addEventListener('change', yaz);
  }
  if(document.readyState === 'complete') setTimeout(kur, 60); else window.addEventListener('load', function(){ setTimeout(kur, 60); });
  document.addEventListener('click', function(){ setTimeout(kur, 80); });
})();

/* V2-GENEL-SAYFA · sayfalama kuralı: kendi sayfalaması olmayan her tablo (20 satır) ve kart ızgarası (12 kart) kendiliğinden sayfalanır.
   Liste yeniden çizilince ya da süzülünce birinci sayfaya döner; tek sayfalık listede çubuk görünmez. */
(function(){
  var SEC = [['main tbody', 20], ['main .mt-kalip-izgara', 12], ['main .mt-havuz-izgara', 12], ['main .kb-entegre-izgara', 12]];
  function kur(el, boy){
    if(el.dataset.v2s || el.id === 'kkGovde') return; var kap = el.closest('section, .pnl-card') || el.parentNode;
    if(el.tagName === 'TBODY' && kap.querySelector('.kb-sayfala, .pager, .v2-sayfa')) return;
    el.dataset.v2s = '1'; var s = 1, cub = document.createElement('div'); cub.className = 'v2-sayfa-kap';
    var yer = el.tagName === 'TBODY' ? (el.closest('.ptable-wrap') || el.closest('table')) : el; yer.parentNode.insertBefore(cub, yer.nextSibling);
    function uygula(){
      var c = Array.prototype.filter.call(el.children, function(x){ return !x.hasAttribute('hidden') && !(x.tagName === 'TR' && x.children.length === 1 && x.children[0].colSpan > 1); });
      var n = Math.max(1, Math.ceil(c.length / boy)); if(s > n) s = 1;
      c.forEach(function(x, i){ x.classList.toggle('v2-gizli', !(i >= (s - 1) * boy && i < s * boy)); });
      cub.innerHTML = window.V2Sayfa ? window.V2Sayfa(c.length, boy, s) : '';
    }
    cub.addEventListener('click', function(e){ var b = e.target.closest('[data-v2-s]'); if(!b || b.disabled) return; s = +b.getAttribute('data-v2-s'); uygula(); (el.closest('section') || el).scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
    new MutationObserver(function(){ s = 1; uygula(); }).observe(el, { childList: true, attributes: true, subtree: false, attributeFilter: ['hidden'] });
    uygula();
  }
  function tara(){ SEC.forEach(function(x){ document.querySelectorAll(x[0]).forEach(function(el){ kur(el, x[1]); }); }); }
  if(document.readyState === 'complete') setTimeout(tara, 120); else window.addEventListener('load', function(){ setTimeout(tara, 120); });
  document.addEventListener('click', function(){ setTimeout(tara, 150); });
})();

/* V2-BASLIK · modül izi başlığın yanına: iz, h1 içine taşınır (aynı satır, aynı hiza) */
(function(){
  function tasi(){ return; /* artık yalnız CSS ile: taşıma yok, açılışta üst üste binme olmaz */ document.querySelectorAll('.pnl-page-head').forEach(function(b){ var h = b.querySelector('h1'), iz = b.querySelector('.mt-iz'); if(h && iz && iz.parentNode !== h && iz.children.length){ h.appendChild(iz); iz.style.fontSize = '14px'; iz.style.fontWeight = '500'; iz.style.letterSpacing = '0'; } }); }
  if(document.readyState === 'complete') setTimeout(tasi, 80); else window.addEventListener('load', function(){ setTimeout(tasi, 80); });
  setTimeout(tasi, 600);
})();

/* V2-SEVIYE · yetki menüsü açılınca hücrenin şu anki seviyesi işaretlenir */
document.addEventListener('click', function(e){ var h = e.target.closest && e.target.closest('[data-mt-sev]'); if(!h) return; var s = h.getAttribute('data-mt-sev'); setTimeout(function(){ document.querySelectorAll('.mt-sev-menu [data-sev-sec]').forEach(function(b){ b.classList.toggle('is-sec', b.getAttribute('data-sev-sec') === s); }); }, 30); });

/* V2-SEVIYE-PENCERE · yetki seviyesi seçimi ekranın ortasında açılan pencere: perde, başlıkta kişi ve modül, Esc ya da dışarı tıklayınca kapanır */
(function(){
  var perde = null;
  function kur(menu){ if(menu.dataset.v2p) return; menu.dataset.v2p = '1';
    var bas = document.createElement('div'); bas.className = 'mt-sev-bas'; bas.innerHTML = '<div><b></b><small></small></div><button type="button" class="ia-btn" data-sev-kapat title="Kapat" aria-label="Kapat"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>'; menu.insertBefore(bas, menu.firstChild);
    perde = document.createElement('div'); perde.className = 'mt-sev-perde'; document.body.appendChild(perde);
    new MutationObserver(function(){ perde.classList.toggle('open', menu.classList.contains('open')); }).observe(menu, { attributes: true, attributeFilter: ['class'] });
    bas.querySelector('[data-sev-kapat]').addEventListener('click', function(e){ e.stopPropagation(); menu.classList.remove('open'); }); }
  document.addEventListener('click', function(e){ var h = e.target.closest && e.target.closest('[data-mt-sev]'); if(!h) return;
    setTimeout(function(){ var menu = document.querySelector('.mt-sev-menu'); if(!menu) return; kur(menu);
      var tr = h.closest('tr'), ad = tr && tr.querySelector('.rcp-name'), T = window.MT || {}, m = T.MOD && T.MOD[h.getAttribute('data-mod')];
      menu.querySelector('.mt-sev-bas b').textContent = ad ? ad.textContent.trim() : 'Yetki seviyesi'; menu.querySelector('.mt-sev-bas small').textContent = (m ? m.ad : '') + ' modülündeki yetkisi';
      perde.classList.toggle('open', menu.classList.contains('open')); }, 20); });
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape'){ var m = document.querySelector('.mt-sev-menu.open'); if(m) m.classList.remove('open'); } });
})();

/* V2-SEVIYE-ONAY · yetki seviyesi değişmeden önce onay adımı: "eski → yeni, emin misin?" */
(function(){
  var gec = false, bekleyen = null;
  function temizle(menu){ menu.classList.remove('is-onay'); var o = menu.querySelector('.mt-sev-onay'); if(o) o.remove(); bekleyen = null; }
  document.addEventListener('click', function(e){
    var menu = document.querySelector('.mt-sev-menu'); if(!menu) return;
    if(e.target.closest('[data-mt-sev]')){ temizle(menu); return; }
    var v = e.target.closest('[data-sev-vazgec]'); if(v){ e.stopPropagation(); temizle(menu); return; }
    var ev = e.target.closest('[data-sev-evet]'); if(ev){ e.stopPropagation(); var b0 = bekleyen; temizle(menu); if(b0){ gec = true; b0.click(); gec = false; } return; }
    var b = e.target.closest('.mt-sev-menu [data-sev-sec]'); if(!b || gec) return;
    var simdi = menu.querySelector('[data-sev-sec].is-sec'); if(simdi === b) return; /* aynı seviye: değişiklik yok */
    e.stopPropagation(); e.preventDefault(); bekleyen = b;
    var kim = (menu.querySelector('.mt-sev-bas b') || {}).textContent || '', mod = ((menu.querySelector('.mt-sev-bas small') || {}).textContent || '').replace(' modülündeki yetkisi', '');
    var o = document.createElement('div'); o.className = 'mt-sev-onay';
    o.innerHTML = '<p><b></b> kişisinin <b></b> yetkisi değişecek:</p><div class="mt-sev-gecis">' + (simdi ? simdi.querySelector('.mt-sev').outerHTML : '') + '<i class="fa-solid fa-arrow-right" aria-hidden="true"></i>' + b.querySelector('.mt-sev').outerHTML + '</div><p class="mt-sev-not">' + b.querySelector('small').textContent + '. Değişiklik denetim izine yazılır.</p><div class="mt-sev-dug"><button type="button" class="btn btn-ghost btn-sm" data-sev-vazgec>Vazgeç</button><button type="button" class="btn btn-acc btn-sm" data-sev-evet>Evet, Değiştir</button></div>';
    var bb = o.querySelectorAll('p b'); bb[0].textContent = kim; bb[1].textContent = mod;
    var eski = menu.querySelector('.mt-sev-onay'); if(eski) eski.remove(); menu.appendChild(o); menu.classList.add('is-onay');
  }, true);
})();
