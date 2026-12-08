# -*- coding: utf-8 -*-
# v2: menüye İçerik Havuzu + Kaynak Kuralları ekler, iki sayfayı denetim.html kabuğundan üretir. Kökten: python3 arac/v2-sayfa.py
import io, re, glob
R='data-roller="super gyy editor kat-ed sosyal analist"'
def link(h,s,ad,ik): return '<a class="sa-mlink" href="%s" data-sayfa="%s" %s data-tip="%s"><i class="fa-solid %s" aria-hidden="true"></i><span class="ml-ad">%s</span></a>'%(h,s,R,ad,ik,ad)
L1=link('havuz.html','mentor.havuz','İçerik Havuzu','fa-inbox'); L2=link('kaynaklar.html','mentor.kaynaklar','Kaynak Kuralları','fa-diagram-project')
for f in glob.glob('moduller/sosyal-merkez/*.html'):
    h=io.open(f,encoding='utf-8').read()
    if 'href="havuz.html"' in h: continue
    a='<a class="sa-mlink" href="gonderi.html"'; b='<a class="sa-mlink" href="entegrasyonlar.html"'
    assert h.count(a)==1 and h.count(b)==1, f
    io.open(f,'w',encoding='utf-8').write(h.replace(a,L1+a).replace(b,L2+b))
k=io.open('moduller/sosyal-merkez/denetim.html',encoding='utf-8').read()
def cip(attr,v,ad,ik='',say=True,on=False): return '<button type="button" class="chip%s" %s="%s">%s%s%s</button>'%(' is-on' if on else '',attr,v,('<i class="fa-solid %s" aria-hidden="true"></i>'%ik) if ik else '',ad,'<span class="ch-cnt">0</span>' if say else '')
def sayfa(dosya,sid,baslik,alt,eylem,arac,basliklar,govde,sayid,js,ust=''):
    h=k.replace('data-sayfa="denetim-izi.liste">','data-sayfa="'+sid+'">',1)
    h=re.sub(r'<title>.*?</title>','<title>'+baslik+' · Dada Mentor Yönetim Paneli</title>',h,1)
    m='<div class="pnl-page-head"><div><h1>'+baslik+'</h1><div class="mt-iz" data-mt-iz></div><div class="ph-sub">'+alt+'</div></div><div class="ph-actions">'+eylem+'</div></div>'+ust+'<section class="pnl-card"><div class="mt-arac">'+arac+'<span class="mt-pc-alt" id="'+sayid+'"></span></div><div class="ptable-wrap"><table class="ptable"><thead><tr>'+basliklar+'</tr></thead><tbody id="'+govde+'"></tbody></table></div></section>'
    i=h.index('<main'); j=h.index('</main>'); h=h[:i]+'<main class="pnl-main" id="icerik">\n'+m+'\n'+h[j:]
    old='<script src="../../cekirdek/js/mentor-denetim.js"></script>'; assert h.count(old)==1
    io.open('moduller/sosyal-merkez/'+dosya,'w',encoding='utf-8').write(h.replace(old,'<script src="../../cekirdek/js/mentor-kalip.js"></script><script src="../../cekirdek/js/'+js+'"></script>'))
def btn(h,ik,ad): return '<a class="btn btn-ghost btn-sm" href="%s"><i class="fa-solid %s" aria-hidden="true"></i>%s</a>'%(h,ik,ad)
tet=lambda a,say: cip(a,'olay','Olay','fa-bolt',say)+cip(a,'takvim','Takvim','fa-calendar-day',say)+cip(a,'elle','Elle','fa-hand',say)
sayfa('havuz.html','mentor.havuz','İçerik Havuzu',"Marka sitesinde yayınlanan içerik buraya taslak olarak düşer · kalıbı ve mecra metinleri hazır gelir · onaylanınca Yayın Akışı'na geçer",
  btn('kaynaklar.html','fa-diagram-project','Kaynak Kuralları')+btn('akis.html','fa-calendar-check','Yayın Akışı'),
  '<div class="chips" role="tablist" aria-label="Duruma göre">'+cip('data-hv-hal','taslak','Taslak',on=True)+cip('data-hv-hal','onay','Onaylanan')+cip('data-hv-hal','red','Reddedilen')+'</div><div class="chips" role="group" aria-label="Tetik">'+cip('data-hv-tetik','hepsi','Hepsi',say=False,on=True)+tet('data-hv-tetik',False)+'</div><div class="mt-ara"><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i><label class="sr-only" for="hvAra">Havuzda ara</label><input id="hvAra" type="search" placeholder="İçerik, durum ya da tetik ara" autocomplete="off"></div>',
  '<th class="kb-ana">İçerik</th><th class="kb-gizle-m">Kaynak</th><th>Tetik</th><th class="kb-gizle-m">Mecralar</th><th class="kb-gizle-m">Havuza Düştü</th><th></th>','hvGovde','hvSay','mentor-havuz.js',
  ust='<div class="kpi-grid dash-row" id="hvKpi"></div><div class="kb-bant bilgi dash-row"><i class="fa-solid fa-circle-info" aria-hidden="true"></i><span><b>Otomatik yayın kapalı.</b> Taslaklar editör onayı olmadan hiçbir mecraya gitmez. Tetik ve onay kuralı prototip varsayımıdır; karar Yasin Bey\'de.</span></div>')
sayfa('kaynaklar.html','mentor.kaynaklar','Kaynak Kuralları','Sitedeki hangi içerik ya da hangi takvim, hangi durumu açar · kaynak, sıklık ve mecralar içerik durumları dokümanından',
  btn('havuz.html','fa-inbox','İçerik Havuzu'),
  '<div class="chips" role="tablist" aria-label="Tetiğe göre">'+cip('data-kk-t','hepsi','Tümü',on=True)+tet('data-kk-t',True)+'</div>',
  '<th>#</th><th class="kb-ana">Durum</th><th>Kaynak</th><th>Tetik</th><th class="kb-gizle-m">Sıklık ve Instagram</th><th class="kb-gizle-m">Mecralar</th><th>Etkin</th>','kkGovde','kkSay','mentor-kaynak.js')
print('tamam')
