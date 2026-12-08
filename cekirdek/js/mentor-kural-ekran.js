/* Dada Mentor v2 · Kural Kitabı ekranı (kurallar.html) ve Gönderi ekranındaki canlı kural denetimi.
   İkisi de window.MENTOR_KURAL verisini okur; backend aynı yapıyı esas alır. */
(function(){
  var K = window.MENTOR_KURAL; if(!K) return;
  function esc(t){ return String(t == null ? '' : t).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function I(c){ return '<i class="' + c + '" aria-hidden="true"></i>'; }
  var DUR = { denetim: ['ok', 'Panel kısmen denetliyor'], veri: ['info', 'Panelde veri'], yok: ['wait', 'Panelde henüz yok'] };

  /* ---------- Kural Kitabı ekranı ---------- */
  function kitap(){
    var kok = document.getElementById('krKok'); if(!kok) return;
    var S = { g: K.GRUP[0].id, q: '' }, say = { denetim: 0, veri: 0, yok: 0 }, top = 0;
    K.GRUP.forEach(function(g){ g.blok.forEach(function(b){ say[b.d]++; top += b.sat.length; }); });
    function blokHtml(b, q){
      var sat = b.sat.filter(function(s){ return !q || (Array.isArray(s) ? s.join(' ') : s).toLocaleLowerCase('tr').indexOf(q) >= 0 || b.ad.toLocaleLowerCase('tr').indexOf(q) >= 0; });
      if(!sat.length) return '';
      var d = DUR[b.d], g = '<section class="pnl-card kr-blok"><div class="pc-head"><h2 class="pc-title">' + esc(b.ad) + '</h2><span class="pstat ' + d[0] + '">' + d[1] + '</span></div>';
      if(b.tur === 'tablo') g += '<div class="ptable-wrap"><table class="ptable kr-tablo"><thead><tr>' + b.bas.map(function(h){ return '<th>' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' + sat.map(function(s){ return '<tr>' + s.map(function(c, i){ return '<td' + (i === 0 ? ' class="kr-ilk"' : '') + '>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
      else g += '<ul class="kr-liste">' + sat.map(function(s){ return '<li>' + esc(s) + '</li>'; }).join('') + '</ul>';
      if(b.not) g += '<p class="kr-not">' + I('fa-solid fa-circle-info') + '<span>' + esc(b.not) + '</span></p>';
      return g + '</section>';
    }
    function ciz(){
      var q = S.q.toLocaleLowerCase('tr').trim();
      document.getElementById('krSek').innerHTML = K.GRUP.map(function(g){ return '<button type="button" class="chip' + (!q && g.id === S.g ? ' is-on' : '') + '" data-kr-g="' + g.id + '">' + I(g.ikon) + esc(g.ad) + '<span class="ch-cnt">' + g.blok.length + '</span></button>'; }).join('');
      var h = (q ? K.GRUP : K.GRUP.filter(function(g){ return g.id === S.g; })).map(function(g){ var ic = g.blok.map(function(b){ return blokHtml(b, q); }).join(''); return ic ? (q ? '<h3 class="kr-grup">' + esc(g.ad) + '</h3>' : '') + ic : ''; }).join('');
      kok.innerHTML = h || '<section class="pnl-card"><div class="pnl-empty"><div class="pe-ico">' + I('fa-solid fa-magnifying-glass') + '</div><h2>Bu aramaya uyan kural yok</h2><p>Başka bir kelime deneyin ya da aramayı temizleyin.</p></div></section>';
    }
    document.getElementById('krOzet').innerHTML = '<span class="pstat ok">' + say.denetim + ' bölüm kısmen denetleniyor</span><span class="pstat info">' + say.veri + ' bölüm panelde veri</span><span class="pstat wait">' + say.yok + ' bölüm panelde henüz yok</span><span class="mt-pc-alt">' + top + ' kural satırı · ' + esc(K.kaynak) + '</span>';
    document.addEventListener('click', function(e){ var b = e.target.closest('[data-kr-g]'); if(b){ S.g = b.getAttribute('data-kr-g'); S.q = ''; var a = document.getElementById('krAra'); if(a) a.value = ''; ciz(); } });
    var ara = document.getElementById('krAra'); if(ara) ara.addEventListener('input', function(){ S.q = ara.value; ciz(); });
    ciz();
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
