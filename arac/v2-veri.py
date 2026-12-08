# -*- coding: utf-8 -*-
# v2 veri düzeltmesi: modül ağacı, marka adları, Dada Gastro'nun 22 ana durumu. Kökten çalıştırılır: python3 arac/v2-veri.py
import json, io
p='cekirdek/js/mentor-veri.js'; s=io.open(p,encoding='utf-8').read()
key='window.MENTOR = '; i=s.index(key)+len(key)
d,n=json.JSONDecoder().raw_decode(s[i:]); tail=s[i+n:]
CIK={'gavia','campus'}
d['moduller']=[m for m in d['moduller'] if m['id'] not in CIK]
for k,f in (('akis','mod'),('yorumlar','mod'),('denetim','m')):
    d[k]=[x for x in d[k] if x.get(f) not in CIK]
for k in d['personel']:
    for c in CIK: k.get('yetki',{}).pop(c,None)
kon=json.load(io.open('arac/gastro-konsept.json',encoding='utf-8'))
ESKI={'Tarif kartı':'Tarif','Adım adım tarif':'Adım Adım Tarif','Tek ipucu':'Mutfak Sırrı','Hata / doğrusu':'Püf Noktası','Günün menüsü':'Bugün Ne Pişirsem?'}
for m in d['moduller']:
    if m['id']=='gastro': m['konseptler']=kon
    if m['id']=='fit': m['alan']='dadafit.com.tr'
    if m['id']=='gurme': m['ad']='Dada Gourmet'; m['alan']='dadagourmet.com'
for a in d['akis']:
    if a.get('mod')=='gastro' and a.get('kalip') in ESKI: a['kalip']=ESKI[a['kalip']]; a['konsept']='İçerik Durumları'
al=d['alanlar']
al['İçerik Durumları']=al.get('Tarif',[]); al['Uygulama Durumları']=[["Özellik adı","metin",1],["3 maddelik akış","liste",1],["Ekran görüntüsü ya da kaydı","bağlantı",1],["Mağaza bağlantısı","bağlantı",1]]; al['Kurumsal Durumlar']=[["Başlık","metin",1],["Ana mesaj","metin",1],["İkinci marka","seçim",0]]
out=json.dumps(d,ensure_ascii=False)
out=out.replace('Dada Gurme','Dada Gourmet').replace('dadagurme.com','dadagourmet.com').replace('dadafit.com.tr','dadafit.com').replace('dadafit.com','dadafit.com.tr')
io.open(p,'w',encoding='utf-8').write(s[:i]+out+tail)
g='moduller/sosyal-merkez/gonderi.html'; h=io.open(g,encoding='utf-8').read()
old='<script src="../../cekirdek/js/mentor.js"></script>'
if 'mentor-kalip-ciz.js' not in h:
    assert h.count(old)==1, h.count(old)
    h=h.replace(old, old+'<script src="../../cekirdek/js/mentor-kalip.js"></script><script src="../../cekirdek/js/mentor-kalip-ciz.js"></script>')
    io.open(g,'w',encoding='utf-8').write(h)
print('modüller:',[m['id'] for m in d['moduller']],'| akış:',len(d['akis']),'| gastro kalıp:',sum(len(k['kaliplar']) for k in kon))
