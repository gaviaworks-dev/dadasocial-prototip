/* Dada Mentor · Denetim İzi: temel kayıtlar + bu tarayıcıdaki işlemler (en yeni üstte). Seçili modül ve sistem (*) kayıtları; arama ve kim süzgeci. */
(function(){
  var M = window.MENTOR, T = window.MT; if(!M || !T) return;
  var ara = '', kim = 'hepsi', syf = 1, BOY = 20;
  function liste(){ return T.V.denetim.concat(M.denetim || []).filter(function(r){ return r.m === T.mod || r.m === '*'; }); }
  function ciz(){
    var esc = T.esc, I = T.I, l = liste();
    var kimler = []; l.forEach(function(r){ var k = r.k === 'AI' || r.k === 'Sistem' ? r.k : 'Kişi'; if(kimler.indexOf(k) === -1) kimler.push(k); });
    document.getElementById('dnKim').innerHTML = ['hepsi'].concat(kimler).map(function(k){ return '<button type="button" class="chip' + (kim === k ? ' is-on' : '') + '" data-dn-kim="' + k + '">' + (k === 'hepsi' ? 'Hepsi' : k) + '</button>'; }).join('');
    var g = l.filter(function(r){ var k = r.k === 'AI' || r.k === 'Sistem' ? r.k : 'Kişi'; return (kim === 'hepsi' || k === kim) && (!ara || (r.k + ' ' + r.i + ' ' + r.h + ' ' + r.o + ' ' + r.s).toLocaleLowerCase('tr').indexOf(ara) > -1); });
    var tum = g.length; g = g.slice((syf - 1) * BOY, syf * BOY); var sy = document.getElementById('dnSayfa'); if(sy) sy.innerHTML = window.V2Sayfa ? window.V2Sayfa(tum, BOY, syf) : '';
    document.getElementById('dnGovde').innerHTML = g.length ? g.map(function(r){ return '<tr><td class="kb-gizle-m"><span class="kb-tarih">' + esc(r.t) + '</span></td><td>' + (r.k === 'AI' ? '<span class="kb-ai-etk">' + I('fa-solid fa-robot') + 'AI</span>' : esc(r.k)) + '</td><td class="kb-ana"><div class="rcp-name">' + esc(r.i) + '</div><div class="rcp-by">' + esc(r.h) + (r.m === '*' ? ' · sistem' : '') + '</div></td><td class="kb-gizle-m"><span class="muted">' + esc(r.o) + '</span></td><td>' + esc(r.s) + '</td></tr>'; }).join('')
      : '<tr><td colspan="5"><div class="pnl-empty"><div class="pe-ico">' + I('fa-solid fa-clipboard-list') + '</div><h2>Kayıt bulunamadı</h2><p>Aramayı kısaltın ya da süzgeci kaldırın.</p></div></td></tr>';
    document.getElementById('dnSay').textContent = tum + ' kayıt';
  }
  document.addEventListener('click', function(e){ var x = e.target.closest('[data-dn-kim]'); if(x){ kim = x.getAttribute('data-dn-kim'); syf = 1; ciz(); return; } var y = e.target.closest('#dnSayfa [data-v2-s]'); if(y){ syf = +y.getAttribute('data-v2-s'); ciz(); } });
  function bas(){ var a = document.getElementById('dnAra'); if(a) a.addEventListener('input', function(){ ara = a.value.trim().toLocaleLowerCase('tr'); syf = 1; ciz(); }); ciz(); }
  if(document.readyState === 'complete') setTimeout(bas, 10); else window.addEventListener('load', function(){ setTimeout(bas, 10); });
})();
