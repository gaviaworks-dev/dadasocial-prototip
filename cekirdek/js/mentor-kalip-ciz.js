/* Dada Mentor v2 · Gönderi ekranı: seçili durumun kalıbını canlı önizlemede çizer (yalnız kalıp verisi olan modülde). */
(function(){
  var K = window.MENTOR_KALIP, T = window.MT; if(!K || !T || T.mod !== 'gastro') return;
  var plan = document.getElementById('mtPlan'), kap = document.getElementById('mtKalip'); if(!plan || !kap) return;
  var GOR = '../../veri/gorsel/kalip/', FNT = '../../assets/font/';
  var FM = [['45', '4:5 Gönderi', 1080, 1350], ['916', '9:16 Reels', 1080, 1920], ['23', '2:3 Pin', 1080, 1620]];
  var st = { d: '', a: 0, f: '45' };
  var css = document.createElement('style');
  css.textContent = '@font-face{font-family:GilroyK;src:url(' + FNT + 'Gilroy-Light.otf);font-weight:300}@font-face{font-family:GilroyK;src:url(' + FNT + 'Gilroy-Medium.ttf);font-weight:400 600}@font-face{font-family:GilroyK;src:url(' + FNT + 'Gilroy-ExtraBold.otf);font-weight:700 900}'
    + '.mk-cips{display:flex;flex-wrap:nowrap;gap:6px;margin:10px 0}.mk-cip{flex:1 1 0;min-width:0;white-space:nowrap;text-align:center;border:1px solid rgba(0,0,0,.16);background:transparent;border-radius:10px;padding:6px 4px;font:inherit;font-size:12px;font-weight:700;cursor:pointer;color:inherit}.mk-cip.on{background:#DC3D17;border-color:#DC3D17;color:#fff}'
    + '.mk-sahne{position:relative;overflow:hidden;border-radius:14px;background:#111}.mk-sahne>div{position:absolute;left:0;top:0;transform-origin:0 0}.mk-bilgi{display:grid;grid-template-columns:auto 1fr;gap:4px 10px;font-size:12px;margin:0 0 4px}.mk-bilgi b{font-weight:800}';
  document.head.appendChild(css);
  var kart = document.createElement('section'); kart.className = 'pnl-card'; kart.id = 'mkKart';
  kart.innerHTML = '<div class="pc-head"><h2 class="pc-title"><i class="fa-solid fa-image" aria-hidden="true"></i>Kalıp Görseli</h2><span class="kb-kap-alt" id="mkAd"></span></div><div class="pc-body"><div class="mk-bilgi" id="mkBilgi"></div><div class="mk-cips" id="mkFmt"></div><div class="mk-sahne" id="mkSahne"></div><div class="mk-cips" id="mkAlt"></div><p class="kb-onizle-not">Tasarım alternatifleri karar değildir; seçim Yasin Bey\'de. Fotoğraf ve sayılar örnek.</p></div>';
  var oz = document.querySelector('[data-sosyal-onizle]'), hedef = (oz && oz.closest('section')) || plan.closest('section'); var bas0 = hedef.querySelector('.pc-head'); if(oz && bas0) bas0.parentNode.insertBefore(kart, bas0.nextSibling); else hedef.parentNode.insertBefore(kart, hedef);
  /* seçim üstte, sonuç hemen altındaki Canlı Önizleme'de; büyük sahne isteğe bağlı açılır */
  kart.classList.add('mk-dar'); var ac = document.createElement('button'); ac.type = 'button'; ac.className = 'ia-btn'; ac.title = 'Kalıbı büyük göster'; ac.setAttribute('aria-label', 'Kalıbı büyük göster'); ac.innerHTML = '<i class="fa-solid fa-up-right-and-down-left-from-center" aria-hidden="true"></i>';
  ac.addEventListener('click', function(){ kart.classList.toggle('mk-dar'); }); kart.querySelector('.pc-head').appendChild(ac);
  var $ = function(id){ return document.getElementById(id); };
  function oku(){ var d = '', a = ''; kap.querySelectorAll('.kb-secim').forEach(function(s){ if(s.id === 'mtKalip') d = s.dataset.deger || ''; if(s.id === 'mtAlt') a = s.dataset.deger || ''; }); return { d: d, a: a }; }
  function ciz(){
    onizle();
    var D = K.d[st.d]; kart.hidden = !D; if(!D) return;
    var A = D.alts[st.a] || D.alts[0], f = FM.filter(function(x){ return x[0] === st.f; })[0] || FM[0];
    $('mkAd').textContent = String(D.n).padStart(2, '0') + ' · ' + st.d;
    $('mkBilgi').innerHTML = '<b>Format</b><span>' + T.esc(D.fmt) + '</span><b>Instagram</b><span>' + T.esc(D.ig) + '</span><b>Kaynak</b><span>' + T.esc(D.kaynak) + '</span><b>Mecralar</b><span>' + T.esc(D.m.join(' · ')) + '</span>';
    $('mkFmt').innerHTML = FM.map(function(x){ return '<button type="button" class="mk-cip' + (x[0] === f[0] ? ' on' : '') + '" data-mk-f="' + x[0] + '">' + x[1] + '</button>'; }).join('');
    $('mkAlt').innerHTML = D.alts.map(function(x, i){ return '<button type="button" class="mk-cip' + (x === A ? ' on' : '') + '" data-mk-a="' + i + '" title="' + T.esc(x.ad) + '" aria-label="' + T.esc(x.ad) + '">' + T.esc(x.L) + '</button>'; }).join('');
    var s = $('mkSahne'), w = s.clientWidth || 320, k = w / f[2];
    if(!A){ $('mkFmt').innerHTML = ''; s.style.height = 'auto'; s.style.background = 'transparent'; s.innerHTML = '<div class="pnl-empty mk-yok" style="position:static"><div class="pe-ico"><i class="fa-solid fa-image" aria-hidden="true"></i></div><h2>Kalıp tasarımı henüz yok</h2><p>Bu tamamlayıcı durum seçilebilir ve gönderi hazırlanabilir; görsel elle yüklenir. Tasarımı 22 ana durumdan sonra çıkacak.</p></div>'; return; }
    s.style.background = '';
    s.style.height = Math.round(f[3] * k) + 'px';
    s.innerHTML = '<div style="width:' + f[2] + 'px;height:' + f[3] + 'px;transform:scale(' + k + ')">' + (A.f[f[0]] || A.f['45']).replace(/@@(\w+)@@/g, function(_, x){ return GOR + x + (x === 'ikon' ? '.png' : '.jpg'); }) + '</div>';
  }
  /* Canlı Önizleme: gönderi görselinin yerine seçili kalıp, seçili oranda */
  function cerceve(A, f, H, met){
    var esc = function(t){ return String(t).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var W = Math.round(H * f[2] / f[3]), pano = '<div style="position:absolute;left:0;top:0;transform-origin:0 0;width:' + f[2] + 'px;height:' + f[3] + 'px;transform:scale(' + (W / f[2]) + ')">' + (A.f[f[0]] || A.f['45']).replace(/@@(\w+)@@/g, function(_, x){ return GOR + x + (x === 'ikon' ? '.png' : '.jpg'); }) + '</div>';
    var ik = function(c, t){ return '<span class="mo-ik"><i class="' + c + '" aria-hidden="true"></i>' + (t ? '<small>' + t + '</small>' : '') + '</span>'; };
    return f[0] === '916'
      ? '<div class="mo-cer" style="width:' + W + 'px;height:' + (H + 30) + 'px">' + pano + '<div class="mo-ust">Reels<i class="fa-solid fa-camera" aria-hidden="true"></i></div><div class="mo-sag">' + ik('fa-regular fa-heart', '1,2 B') + ik('fa-regular fa-comment', '48') + ik('fa-solid fa-retweet', '12') + ik('fa-regular fa-paper-plane', '96') + ik('fa-solid fa-ellipsis', '') + '<span class="mo-ses"></span></div><div class="mo-alt"><b><span class="mo-av"></span>dadagastro<em>Takip Et</em></b><p>' + esc(met) + '</p><small><i class="fa-solid fa-music" aria-hidden="true"></i>dadagastro · Özgün ses</small></div><div class="mo-nav"><i class="fa-solid fa-house"></i><i class="fa-solid fa-magnifying-glass"></i><i class="fa-regular fa-square-plus"></i><i class="fa-solid fa-clapperboard"></i><span class="mo-av"></span></div></div>'
      : '<div class="mo-pk"><div class="mo-cer" style="width:' + W + 'px;height:' + H + 'px">' + pano + '</div><div class="mo-pe"><span><i class="fa-regular fa-heart"></i>214</span><span><i class="fa-regular fa-comment"></i>9</span><i class="fa-solid fa-arrow-up-from-bracket"></i><i class="fa-solid fa-ellipsis"></i><em class="mo-kay">Kaydet</em></div><div class="mo-pb"><b>' + esc(met || st.d) + '</b></div><div class="mo-ph"><span class="mo-av"></span><span><b>Dada Gastro</b><small>12,4 B takipçi</small></span><em>Takip et</em></div></div>';
  }
  document.addEventListener('click', function(e){
    var buyuk = document.getElementById('mkBuyuk'); if(buyuk){ buyuk.remove(); return; }
    if(!e.target.closest('#mkOz')) return;
    var D = K.d[st.d], A = D && (D.alts[st.a] || D.alts[0]), f = FM.filter(function(x){ return x[0] === st.f; })[0]; if(!A || !f) return;
    var ta = document.querySelector('.kb-kap textarea, main textarea'), met = ((ta && ta.value) || '').split('\n')[0];
    buyuk = document.createElement('div'); buyuk.id = 'mkBuyuk'; buyuk.className = f[0] === '916' ? 'mo-reels' : 'mo-pin'; buyuk.title = 'Kapatmak için tıklayın';
    buyuk.innerHTML = '<div id="mkOzB" class="' + buyuk.className + '">' + cerceve(A, f, Math.max(320, Math.min(760, window.innerHeight - (f[0] === '916' ? 110 : 230))), met) + '</div>'; document.body.appendChild(buyuk);
  });
  document.addEventListener('keydown', function(e){ var b = document.getElementById('mkBuyuk'); if(b && e.key === 'Escape') b.remove(); });
  function onizle(){
    var D = K.d[st.d], A = D && (D.alts[st.a] || D.alts[0]), f = FM.filter(function(x){ return x[0] === st.f; })[0] || FM[0];
    /* mk-sigdir: önizleme sağ sütunun görünen yüksekliğine tam sığar; tıklayınca büyük açılır */
    var yan = kart.closest('aside'), sabit = yan && getComputedStyle(yan).position === 'sticky', bos = (sabit ? yan.clientHeight : 860) - kart.offsetHeight - 112;
    var ozk = document.querySelector('[data-sosyal-onizle]'), kutu = document.getElementById('mkOz');
    var etk = kart.parentNode.querySelector('.pc-head > :last-child'); if(etk && etk.tagName !== 'H2'){ if(etk.dataset.as == null) etk.dataset.as = etk.innerHTML; if(f[0] === '45' || !A) etk.innerHTML = etk.dataset.as; else etk.innerHTML = f[0] === '916' ? '<i class="fa-brands fa-instagram" aria-hidden="true"></i> Instagram Reels' : '<i class="fa-brands fa-pinterest" aria-hidden="true"></i> Pinterest pini'; }
    if(ozk && A && f[0] !== '45'){
      if(!kutu){ kutu = document.createElement('div'); kutu.id = 'mkOz'; kutu.title = 'Büyütmek için tıklayın'; ozk.parentNode.insertBefore(kutu, ozk); }
      ozk.style.display = 'none';
      var ta = document.querySelector('.kb-kap textarea, main textarea'), met = ((ta && ta.value) || '').split('\n')[0];
      var H = f[0] === '916' ? Math.max(300, Math.min(540, bos - 30)) : Math.max(210, Math.min(400, bos - 128)), kk = st.d + '|' + st.a + '|' + f[0] + '|' + met + '|' + H;
      if(kutu.dataset.k !== kk){ kutu.dataset.k = kk; kutu.className = f[0] === '916' ? 'mo-reels' : 'mo-pin'; kutu.innerHTML = cerceve(A, f, H, met); }
      return;
    }
    if(kutu) kutu.remove(); if(ozk) ozk.style.display = '';
    document.querySelectorAll('[data-sosyal-onizle] .ksk-gorsel, [data-sosyal-onizle] .ksp-gorsel').forEach(function(el){
      if(!A){ if(el.dataset.mk){ el.innerHTML = ''; delete el.dataset.mkw; ['aspect-ratio','height','max-height','padding','width','margin-left','margin-right'].forEach(function(k){ el.style.removeProperty(k); }); el.style.backgroundImage = 'url(../../veri/gorsel/gastro.jpg)'; delete el.dataset.mk; } return; }
      /* uzun formatlar (Reels, Pin) kartın altından taşmasın: yükseklik 400 pikselle sınırlı, görsel ortalanır */
      var pw = (el.parentNode && el.parentNode.clientWidth) || 300, w = Math.min(el.dataset.mkw ? +el.dataset.mkw : (el.clientWidth || pw), Math.round(Math.max(170, Math.min(400, bos - 235)) * f[2] / f[3])); if(!el.dataset.mkw) el.dataset.mkw = el.clientWidth || pw; el.style.setProperty('width', w + 'px', 'important'); el.style.setProperty('margin-left', 'auto', 'important'); el.style.setProperty('margin-right', 'auto', 'important');
      var key = st.d + '|' + st.a + '|' + f[0] + '|' + w; if(el.dataset.mk === key) return; el.dataset.mk = key;
      el.style.backgroundImage = 'none'; el.style.setProperty('aspect-ratio', 'auto', 'important'); el.style.setProperty('height', Math.round(w * f[3] / f[2]) + 'px', 'important'); el.style.setProperty('max-height', 'none', 'important'); el.style.setProperty('padding', '0', 'important'); el.style.position = 'relative'; el.style.overflow = 'hidden';
      el.innerHTML = '<div style="position:absolute;left:0;top:0;transform-origin:0 0;width:' + f[2] + 'px;height:' + f[3] + 'px;transform:scale(' + (w / f[2]) + ')">' + (A.f[f[0]] || A.f['45']).replace(/@@(\w+)@@/g, function(_, x){ return GOR + x + (x === 'ikon' ? '.png' : '.jpg'); }) + '</div>';
    });
  }
  function esle(){ var o = oku(); if(o.d !== st.d){ st.d = o.d; st.a = 0; } var D = K.d[st.d]; if(D && o.a){ var i = D.alts.map(function(x){ return x.ad; }).indexOf(o.a); if(i >= 0) st.a = i; } ciz(); }
  kart.addEventListener('click', function(e){
    var b = e.target.closest('[data-mk-f]'); if(b){ st.f = b.getAttribute('data-mk-f'); ciz(); return; }
    b = e.target.closest('[data-mk-a]'); if(b){ /* mk-esle: kart ile Alt Tür açılır listesi birbirini yönetir */
      st.a = +b.getAttribute('data-mk-a'); var D = K.d[st.d], ad = D && D.alts[st.a] && D.alts[st.a].ad, sec = null;
      kap.querySelectorAll('.kb-secim').forEach(function(x){ if(x.id === 'mtAlt') sec = x; });
      var opt = sec && Array.prototype.filter.call(sec.querySelectorAll('.kb-secim-liste button'), function(o){ return o.getAttribute('data-deger') === ad; })[0];
      if(opt && !opt.classList.contains('is-sec')) opt.click(); else ciz(); }
  });
  new MutationObserver(esle).observe(kap, { childList: true });
  var oz = document.querySelector('[data-sosyal-onizle]'); if(oz) new MutationObserver(function(){ onizle(); }).observe(oz, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  window.addEventListener('resize', ciz); esle();
})();
