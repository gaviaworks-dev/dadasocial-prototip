# -*- coding: utf-8 -*-
# v2: kalıbı Canlı Önizleme'deki gönderi görselinin içine çizer (Dada Haber'deki gibi); Gastro örnek metni gerçek tarife çekilir.
import io, json, shutil
p='cekirdek/js/mentor-kalip-ciz.js'; s=io.open(p,encoding='utf-8').read()
if 'function onizle' not in s:
    a="  function esle(){"
    assert s.count(a)==1
    yeni='''  /* Canlı Önizleme: gönderi görselinin yerine seçili kalıp, seçili oranda */
  function onizle(){
    var D = K.d[st.d], A = D && (D.alts[st.a] || D.alts[0]), f = FM.filter(function(x){ return x[0] === st.f; })[0] || FM[0];
    document.querySelectorAll('[data-sosyal-onizle] .ksk-gorsel, [data-sosyal-onizle] .ksp-gorsel').forEach(function(el){
      if(!A){ if(el.dataset.mk){ el.innerHTML = ''; el.style.aspectRatio = ''; el.style.backgroundImage = 'url(../../veri/gorsel/gastro.jpg)'; delete el.dataset.mk; } return; }
      var w = el.clientWidth || 300, key = st.d + '|' + st.a + '|' + f[0] + '|' + w; if(el.dataset.mk === key) return; el.dataset.mk = key;
      el.style.backgroundImage = 'none'; el.style.aspectRatio = f[2] + ' / ' + f[3]; el.style.height = 'auto'; el.style.position = 'relative'; el.style.overflow = 'hidden';
      el.innerHTML = '<div style="position:absolute;left:0;top:0;transform-origin:0 0;width:' + f[2] + 'px;height:' + f[3] + 'px;transform:scale(' + (w / f[2]) + ')">' + (A.f[f[0]] || A.f['45']).replace(/@@(\\w+)@@/g, function(_, x){ return GOR + x + (x === 'ikon' ? '.png' : '.jpg'); }) + '</div>';
    });
  }
'''
    s=s.replace(a,yeni+a)
    b="    var D = K.d[st.d]; kart.hidden = !D; if(!D) return;"
    assert s.count(b)==1; s=s.replace(b,"    onizle();\n"+b)
    c="  new MutationObserver(esle).observe(kap, { childList: true });"
    assert s.count(c)==1
    s=s.replace(c,c+"\n  var oz = document.querySelector('[data-sosyal-onizle]'); if(oz) new MutationObserver(function(){ onizle(); }).observe(oz, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });")
    io.open(p,'w',encoding='utf-8').write(s)
p='cekirdek/js/mentor-veri.js'; s=io.open(p,encoding='utf-8').read(); key='window.MENTOR = '; i=s.index(key)+len(key)
d,n=json.JSONDecoder().raw_decode(s[i:]); tail=s[i+n:]
g=[m for m in d['moduller'] if m['id']=='gastro'][0]
def cev(t): 
    for a,b in (('Fırında sebzeli tavuk','Friuli usulü Frico'),('fırında sebzeli tavuk','Friuli usulü Frico'),('firinda-sebzeli-tavuk','frico'),('45 dakika','65 dakika'),('45 dk','65 dk'),('Tek tepside','Tek tavada'),('tek tepside','tek tavada'),('🍗','🧀')): t=t.replace(a,b)
    return t
g['baslik']=cev(g['baslik']); g['metin']={k:cev(v) for k,v in g['metin'].items()}; g['gorsel']='gastro.jpg'
io.open(p,'w',encoding='utf-8').write(s[:i]+json.dumps(d,ensure_ascii=False)+tail)
h='moduller/sosyal-merkez/gonderi.html'; t=io.open(h,encoding='utf-8').read(); io.open(h,'w',encoding='utf-8').write(t.replace('Fırında sebzeli tavuk','Friuli usulü Frico'))
shutil.copyfile('veri/gorsel/kalip/frico.jpg','veri/gorsel/gastro.jpg')
print(g['baslik']); print(g['metin']['x'])
