# -*- coding: utf-8 -*-
# v2 arayüz kuralları: gereksiz satır açılmaz (eylemler tek satır), eylem düğmelerinin hover rengi anlamına göre; Kütüphane'de gerçek yemek fotoğrafı.
import io
p='cekirdek/css/mentor.css'; s=io.open(p,encoding='utf-8').read()
if 'V2-ARAYUZ' not in s:
    s+='''
/* V2-ARAYUZ · tek satır kuralı: bir düğme için yeni satır açılmaz */
.kb-kap-alt-cubuk{flex-wrap:nowrap;gap:8px}
.kb-kap-alt-cubuk .btn{white-space:nowrap;padding-inline:12px;flex:0 1 auto;min-width:0}
.mt-kalip-alt{display:flex;flex-wrap:nowrap;align-items:center;gap:6px}
.mt-kalip-alt .btn-acc{flex:1 1 auto;white-space:nowrap;padding-inline:10px;min-width:0;justify-content:center}
.mt-kalip-alt .btn-ghost{flex:none;font-size:0;gap:0;width:36px;padding:0;justify-content:center}
.mt-kalip-alt .btn-ghost i{font-size:14px;margin:0}
.mt-kalip-alt .ia-btn{flex:none}
.mt-ai-eylem{flex-wrap:nowrap;white-space:nowrap}
@media(max-width:640px){.kb-kap-alt-cubuk{flex-wrap:wrap}}
/* V2-ARAYUZ · hover rengi eylemin anlamına göre: olumlu yeşil, düzenleme mavi, geri alma kehribar, olumsuz kırmızı */
.btn-ghost:has(>.fa-check):hover,.ia-btn:has(>.fa-check):hover{background:#E7F6EF!important;border-color:#12805C!important;color:#0E6B4C!important}
.btn-ghost:has(>.fa-pen):hover,.btn-ghost:has(>.fa-pen-to-square):hover,.btn-ghost:has(>.fa-clock):hover,.ia-btn:has(>.fa-pen):hover,.ia-btn:has(>.fa-clone):hover{background:#E8EFFD!important;border-color:#1D4ED8!important;color:#1D4ED8!important}
.btn-ghost:has(>.fa-rotate-left):hover,.btn-ghost:has(>.fa-arrow-rotate-left):hover,.btn-ghost:has(>.fa-rotate):hover,.ia-btn:has(>.fa-box-open):hover{background:#FDF3E1!important;border-color:#B45309!important;color:#92400E!important}
.btn-ghost:has(>.fa-xmark):hover,.btn-ghost:has(>.fa-ban):hover,.btn-ghost:has(>.fa-trash):hover,.btn-ghost:has(>.fa-trash-can):hover,.ia-btn:has(>.fa-trash):hover,.ia-btn:has(>.fa-trash-can):hover,.ia-btn:has(>.fa-box-archive):hover,.ia-btn:has(>.fa-xmark):hover{background:#FDECEA!important;border-color:#D92D20!important;color:#B42318!important}
.btn-ghost:has(>.fa-xmark):active,.btn-ghost:has(>.fa-ban):active,.btn-ghost:has(>.fa-trash):active,.ia-btn:has(>.fa-box-archive):active{background:#D92D20!important;border-color:#D92D20!important;color:#fff!important}
'''
    io.open(p,'w',encoding='utf-8').write(s)
p='cekirdek/js/mentor-kutuphane.js'; s=io.open(p,encoding='utf-8').read()
a="    return '<article class=\"mt-kalip'"
if 'FOTO_V2' not in s:
    assert s.count(a)==1
    s=s.replace(a,"    var FOTO_V2 = ['frico', 'tigelle', 'pommes', 'polpo', 'seppie', 'mozza', 'pilav', 'corba', 'makarna', 'kofte'];\n    if(m.id === 'gastro') bg = 'background-image:url(' + GOR + 'kalip/' + FOTO_V2[(x.ki * 7 + x.pi) % FOTO_V2.length] + '.jpg);background-size:cover;background-position:50% 50%';\n"+a)
    s=s.replace("data-kt=\"detay\" data-id=\"' + p.id + '\">","data-kt=\"detay\" data-id=\"' + p.id + '\" title=\"Ayrıntı\" aria-label=\"Ayrıntı\">")
    io.open(p,'w',encoding='utf-8').write(s)
print('tamam')
