# -*- coding: utf-8 -*-
# v2: Otomatik Yayın ve Onay Ayarları sayfasını denetim.html kabuğundan üretir; Havuz'a giriş düğmesi ekler.
import io, re
k=io.open('moduller/sosyal-merkez/denetim.html',encoding='utf-8').read()
h=k.replace('data-sayfa="denetim-izi.liste">','data-sayfa="mentor.havuz">',1)
h=re.sub(r'<title>.*?</title>','<title>Otomatik Yayın ve Onay Ayarları · Dada Mentor Yönetim Paneli</title>',h,1)
m='''<div class="pnl-page-head"><div><h1>Otomatik Yayın ve Onay Ayarları</h1><div class="mt-iz" data-mt-iz></div><div class="ph-sub">İçerik havuzu · kim onaylar, ne kendiliğinden çıkar, görsel ve mecra kuralları, yazım talimatı</div></div><div class="ph-actions"><a class="btn btn-ghost btn-sm" href="havuz.html"><i class="fa-solid fa-arrow-left" aria-hidden="true"></i>İçerik Havuzu</a><a class="btn btn-ghost btn-sm" href="denetim.html"><i class="fa-solid fa-clipboard-list" aria-hidden="true"></i>Denetim İzi</a></div></div>
<div class="form-layout"><section class="pnl-card"><div class="mt-arac"><div class="chips" role="tablist" aria-label="Ayar sekmeleri" id="aySek"></div></div><div id="ayGovde"></div></section><aside class="side-card" aria-label="Özet" id="ayYan"></aside></div>
<div class="kb-kaydet"><div class="kk-durum"><i class="fa-solid fa-circle-check" aria-hidden="true"></i><span>Değerler öneridir · karar Yasin Bey'de</span></div><button type="button" class="btn btn-acc" data-ay-kaydet data-mt-yetki="yonetir"><i class="fa-solid fa-floppy-disk" aria-hidden="true"></i>Kaydet</button></div>'''
i=h.index('<main'); j=h.index('</main>'); h=h[:i]+'<main class="pnl-main" id="icerik">\n'+m+'\n'+h[j:]
old='<script src="../../cekirdek/js/mentor-denetim.js"></script>'; assert h.count(old)==1
io.open('moduller/sosyal-merkez/ayarlar.html','w',encoding='utf-8').write(h.replace(old,'<script src="../../cekirdek/js/mentor-ayar.js"></script>'))
p='moduller/sosyal-merkez/havuz.html'; t=io.open(p,encoding='utf-8').read()
a='<div class="ph-actions"><a class="btn btn-ghost btn-sm" href="kaynaklar.html">'
if 'href="ayarlar.html"' not in t:
    assert t.count(a)==1
    t=t.replace(a,'<div class="ph-actions"><a class="btn btn-ghost btn-sm" href="ayarlar.html"><i class="fa-solid fa-sliders" aria-hidden="true"></i>Otomatik Yayın ve Onay</a><a class="btn btn-ghost btn-sm" href="kaynaklar.html">')
    t=t.replace("karar Yasin Bey'de.</span></div>","karar Yasin Bey'de.</span><a class=\"btn btn-ghost btn-sm kb-bant-eylem\" href=\"ayarlar.html\"><i class=\"fa-solid fa-sliders\" aria-hidden=\"true\"></i>Ayarlar</a></div>")
    io.open(p,'w',encoding='utf-8').write(t)
print('ok', 'ayarlar.html' )
