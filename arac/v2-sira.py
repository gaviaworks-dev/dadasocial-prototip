# -*- coding: utf-8 -*-
# v2: İçerik Havuzu'na "Sosyal Sıra" sekmesi (Dada Haber'deki gibi): onaylananların yayın sırası, yukarı/aşağı, sıradan çıkar.
import io
p='cekirdek/js/mentor-havuz.js'; s=io.open(p,encoding='utf-8').read()
def rep(a,b):
    global s
    assert s.count(a)==1, a[:50]; s=s.replace(a,b)
if 'siraSatir' not in s:
    rep("return VERI.filter(function(v){ return v.hal === h; }).length; };","return VERI.filter(function(v){ return v.hal === (h === 'sira' ? 'onay' : h); }).length; };")
    rep("var g = VERI.filter(function(v){ return v.hal === S.hal && ","var g = VERI.filter(function(v){ return v.hal === (S.hal === 'sira' ? 'onay' : S.hal) && ")
    rep("    $('hvGovde').innerHTML = g.length ? g.map(function(v){\n","    var BAS = S.hal === 'sira' ? ['Sıra ve İçerik', 'Kaynak', 'Mecralar', 'Plan', 'Durum', ''] : ['İçerik', 'Kaynak', 'Tetik', 'Mecralar', 'Havuza Düştü', '']; document.querySelectorAll('.ptable thead th').forEach(function(th, i){ th.textContent = BAS[i]; });\n    $('hvGovde').innerHTML = g.length ? g.map(function(v, i){\n      if(S.hal === 'sira') return siraSatir(v, i, g.length);\n")
    rep("  function ciz(){\n","""  var MIK = { Instagram: 'fa-brands fa-instagram', Facebook: 'fa-brands fa-facebook', X: 'fa-brands fa-x-twitter', Telegram: 'fa-brands fa-telegram', Pinterest: 'fa-brands fa-pinterest', LinkedIn: 'fa-brands fa-linkedin', YouTube: 'fa-brands fa-youtube', NSosyal: 'fa-solid fa-n' }, GUNLUK = 4;
  function siraSatir(v, i, n){
    var D = (K && K.d[v.durum]) || { kaynak: '—', m: [], ig: '' }, yer = i < GUNLUK, esc = T.esc, I = T.I;
    var b = function(is, ik, ad, pas){ return '<button type="button" class="ia-btn" data-hv-sira="' + is + '" data-hv-id="' + v.id + '" title="' + ad + '" aria-label="' + ad + '"' + (pas ? ' disabled' : '') + '>' + I(ik) + '</button>'; };
    return '<tr><td class="kb-ana" style="min-width:330px"><div style="display:flex;gap:12px;align-items:center"><span class="pstat warm" style="min-width:30px;justify-content:center">' + (i + 1) + '</span><span class="rcp-thumb" style="background-image:url(' + GOR + v.gorsel + '.jpg)"></span><div><div class="rcp-name">' + esc(v.baslik) + '</div><div class="rcp-by"><span class="kb-ai-etk">' + I('fa-solid fa-layer-group') + esc(v.durum) + '</span></div></div></div></td>'
      + '<td class="kb-gizle-m">' + esc(D.kaynak) + '</td><td><span class="mt-mecler" style="display:inline-flex;gap:8px">' + D.m.map(function(x){ return '<span title="' + x + '">' + I(MIK[x] || 'fa-solid fa-share-nodes') + '</span>'; }).join('') + '</span></td>'
      + '<td class="kb-gizle-m">' + esc(D.ig) + '</td><td class="kb-gizle-m"><span class="pstat ' + (yer ? 'info' : 'warm') + '">' + (yer ? 'Sırada' : 'Bugün yer yok') + '</span></td>'
      + '<td><div style="display:flex;gap:6px;justify-content:flex-end;flex-wrap:nowrap">' + b('yukari', 'fa-solid fa-arrow-up', 'Yukarı al', i === 0) + b('asagi', 'fa-solid fa-arrow-down', 'Aşağı al', i === n - 1) + '<a class="ia-btn" href="gonderi.html" title="Düzenle" aria-label="Düzenle">' + I('fa-solid fa-pen') + '</a>' + b('cikar', 'fa-solid fa-ban', 'Sıradan çıkar') + '</div></td></tr>';
  }
  function ciz(){
""")
    rep("    x = e.target.closest('[data-hv-is]'); if(x){","""    x = e.target.closest('[data-hv-sira]'); if(x){
      var L = VERI.filter(function(r){ return r.hal === 'onay'; }), si = L.map(function(r){ return r.id; }).indexOf(x.getAttribute('data-hv-id')), sis = x.getAttribute('data-hv-sira'), sj = sis === 'yukari' ? si - 1 : si + 1; if(si < 0) return;
      if(sis === 'cikar'){ L[si].hal = 'taslak'; sakli[L[si].id] = 'taslak'; try{ localStorage.setItem('mtHavuz', JSON.stringify(sakli)); }catch(err){} if(T.iz) T.iz('Sosyal sıradan çıkarıldı', L[si].durum + ' · ' + L[si].baslik, 'Sırada', 'Taslak'); T.bildir('Sıradan çıkarıldı; taslaklara döndü'); }
      else if(L[sj]){ var ia = VERI.indexOf(L[si]), ib = VERI.indexOf(L[sj]); VERI[ia] = L[sj]; VERI[ib] = L[si]; T.bildir('Sıra güncellendi'); }
      ciz(); return;
    }
    x = e.target.closest('[data-hv-is]'); if(x){""")
    io.open(p,'w',encoding='utf-8').write(s)
h='moduller/sosyal-merkez/havuz.html'; t=io.open(h,encoding='utf-8').read()
a='data-hv-hal="red">Reddedilen<span class="ch-cnt">0</span></button>'
if 'data-hv-hal="sira"' not in t:
    assert t.count(a)==1
    io.open(h,'w',encoding='utf-8').write(t.replace(a,a+'<button type="button" class="chip" data-hv-hal="sira">Sosyal Sıra<span class="ch-cnt">0</span></button>'))
print('ok')
