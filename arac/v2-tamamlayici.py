# -*- coding: utf-8 -*-
# v2: PDF'teki 20 tamamlayıcı durumu (23–42) seçenek olarak ekler; kalıp tasarımı yok. Kökten: python3 arac/v2-tamamlayici.py
import io, json
T=[(23,'3 Malzemeyle','Yalnızca 3 malzemeli tarif','4:5 post + Pinterest pini','Tarif arşivi','takvim'),
(24,'15 Dakikada','15 dakika ve altı hızlı tarif','9:16 Reels + Pinterest pini','Tarif arşivi','takvim'),
(25,'Şefin Tekniği','Tek teknik: julyen, beurre blanc, hamur katlama','9:16 Reels + karusel','Şef videoları','elle'),
(26,'Yoksa Bunu Kullan','Malzeme ikamesi','4:5 post + Pinterest pini','Tarif malzeme alternatifleri','takvim'),
(27,'Ölçü Çevirici','Su bardağı, gram, kaşık karşılıkları','4:5 post + Pinterest pini','Ölçü birimleri','takvim'),
(28,'Mutfak Terimi','Sözlükten tek terim ve anlamı','4:5 post','Mutfak sözlüğü','takvim'),
(29,'Ayın Sebze ve Meyvesi','Mevsim takvimi ve o ürünle 3 tarif','4:5 karusel + Pinterest pini','Malzeme ansiklopedisi','takvim'),
(30,'Sıfır İsraf','Artan malzemeyi değerlendirme, Kilerim\'e bağlanır','4:5 karusel','Uygulama: Kilerim','takvim'),
(31,'Yaşam Modu','Glutensiz, diyabete uygun, kalp dostu tarif','4:5 post + Pinterest pini','Yaşam modu filtreleri','takvim'),
(32,'Bebek ve Çocuk Tarifi','Yaşa göre tarif, Gastro Kids\'e bağlanır','4:5 post + Pinterest pini','Bebek/çocuk tarifleri','takvim'),
(33,'Yöresel Lezzet','Bölge ve şehir mutfağından tarif','4:5 karusel + Pinterest pini','Tarif arşivi','takvim'),
(34,'Ekonomik Sofra','₺ seviyesi düşük, 4 kişilik tarifler','4:5 karusel + Pinterest pini','Tarif fiyat seviyesi','takvim'),
(35,'Doğru mu?','Mutfak mitlerinin teyidi','4:5 post','Mutfak Sırları + uzman','elle'),
(36,'Bunu Yapma','Sık yapılan mutfak hatası','4:5 post','Mutfak Sırları','takvim'),
(37,'Hangisi?','İki seçenekli anket ve soru kartı','Story anketi + 4:5','Ekip','elle'),
(38,'Haftanın En Çok Kaydedilenleri','En popüler 5 tarif','4:5 karusel','Site istatistikleri','takvim'),
(39,'Ayın Özeti','Ayın tarifleri, üyeleri, rakamları','4:5 karusel','Site istatistikleri','takvim'),
(40,'Onur Listesi','Rozet kazanan üyeler ve şefler','4:5 post','Rozetler, Onur Listesi','takvim'),
(41,'Mutfağa Giriş Dersi','6 modüllük serinin bölüm kapakları','9:16 + YouTube kapağı','Mutfağa Giriş','elle'),
(42,'Sofra Kurma','Masa düzeni ve servis rehberi','4:5 karusel + Pinterest pini','Sofra kurma rehberi','takvim')]
ek={ad:{'n':n,'ne':ne,'fmt':f,'sik':'Dönüşümlü slot','ig':'Yayın Planı\'ndan','kaynak':k,'m':[],'alts':[],'t':t} for n,ad,ne,f,k,t in T}
p='cekirdek/js/mentor-kalip.js'; s=io.open(p,encoding='utf-8').read()
if 'TAMAMLAYICI' not in s:
    s+='/* TAMAMLAYICI: 23–42, kalıp tasarımı henüz yok */\n(function(){var e='+json.dumps(ek,ensure_ascii=False)+';for(var k in e) window.MENTOR_KALIP.d[k]=e[k];})();\n'
    io.open(p,'w',encoding='utf-8').write(s)
p='cekirdek/js/mentor-veri.js'; s=io.open(p,encoding='utf-8').read(); key='window.MENTOR = '; i=s.index(key)+len(key)
d,n=json.JSONDecoder().raw_decode(s[i:]); tail=s[i+n:]
g=[m for m in d['moduller'] if m['id']=='gastro'][0]
if not any(k['ad']=='Tamamlayıcı Durumlar' for k in g['konseptler']):
    g['konseptler'].append({'ad':'Tamamlayıcı Durumlar','kaliplar':[{'ad':ad,'alt':[],'surum':1} for _,ad,_,_,_,_ in T]})
    d['alanlar']['Tamamlayıcı Durumlar']=d['alanlar'].get('İçerik Durumları',[])
    io.open(p,'w',encoding='utf-8').write(s[:i]+json.dumps(d,ensure_ascii=False)+tail)
p='cekirdek/js/mentor-kalip-ciz.js'; s=io.open(p,encoding='utf-8').read()
a="var s = $('mkSahne'), w = s.clientWidth || 320, k = w / f[2];"
if 'mk-yok' not in s:
    assert s.count(a)==1
    s=s.replace(a, a+"\n    if(!A){ $('mkFmt').innerHTML = ''; s.style.height = 'auto'; s.style.background = 'transparent'; s.innerHTML = '<div class=\"pnl-empty mk-yok\" style=\"position:static\"><div class=\"pe-ico\"><i class=\"fa-solid fa-image\" aria-hidden=\"true\"></i></div><h2>Kalıp tasarımı henüz yok</h2><p>Bu tamamlayıcı durum seçilebilir ve gönderi hazırlanabilir; görsel elle yüklenir. Tasarımı 22 ana durumdan sonra çıkacak.</p></div>'; return; }\n    s.style.background = '';")
    s=s.replace("'<b>Mecralar</b><span>' + T.esc(D.m.join(' · ')) + '</span>'","(D.m.length ? '<b>Mecralar</b><span>' + T.esc(D.m.join(' · ')) + '</span>' : '')")
    io.open(p,'w',encoding='utf-8').write(s)
p='cekirdek/js/mentor-kaynak.js'; s=io.open(p,encoding='utf-8').read()
s=s.replace("t: tetik(d.n) }","t: d.t || tetik(d.n) }").replace("esc(r.d.m.join(' · '))","esc(r.d.m.join(' · ') || '—')"); io.open(p,'w',encoding='utf-8').write(s)
p='cekirdek/js/mentor-havuz.js'; s=io.open(p,encoding='utf-8').read()
s=s.replace("D.m.length + ' mecra'","(D.m.length || '—') + ' mecra'"); io.open(p,'w',encoding='utf-8').write(s)
print('durum:',22+len(T))
