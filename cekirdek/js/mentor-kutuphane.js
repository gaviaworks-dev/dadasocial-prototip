/* Dada Mentor · Kütüphane
   - Konseptler ve kalıplar: ekle, düzenle (yeni sürüm), çoğalt, arşivle / geri al, ayrıntı (alanlar, mecra iskeletleri, görsel kuralı, AI talimatı)
   - Görsel havuzu: lisans ve içerik kontrolüyle yükleme (dosya seçilir, küçük önizleme saklanır), varsayılan yap, havuzdan çıkar
   Kurallar: konsept ilk kalıbıyla oluşur · yayımlanmış gönderi eski sürümde kalır · ticari lisans + "yazı/logo/arma/tanınır yüz yok" olmadan görsel havuza girmez. */
(function(){
  var M = window.MENTOR, T = window.MT; if(!M || !T) return;
  var V = T.V, m = T.MOD[T.mod], BAS = window.MENTOR_BASLANGIC || [];
  var esc, I, bildir, pik, pad;
  var S = { kon: 'hepsi', ara: '', arsiv: false };
  var GOR = '../../veri/gorsel/';
  function alanlar(kp, kon){ if(kp.alanlar) return kp.alanlar; var A = M.alanlar || {}; for(var k in A){ if(kon.ad.indexOf(k.split(' ')[0]) === 0) return A[k]; } return A['Mentorluk'] || []; }
  function hassas(kp, kon){ return kp.hassas != null ? kp.hassas : /^(Diyetisyen|Antrenör)/.test(kon.ad); }
  function iskelet(pl, kon){ var g = (M.iskelet || {})[/^(Tarif|Bugün)/.test(kon.ad) ? 'tarif' : 'genel'] || {}; return g[pl] || '{baslik}\n{ana_mesaj}\n\n{baglanti}'; }
  function havuzSay(kp){ var n = 0; for(var i = 0; i < kp.id.length; i++) n += kp.id.charCodeAt(i); return 6 + n % 19 + gorseller().filter(function(g){ return g.kalip === kp.id; }).length; }
  function tumKalip(){ var l = []; m.konseptler.forEach(function(k, ki){ k.kaliplar.forEach(function(p, pi){ l.push({ k: k, p: p, ki: ki, pi: pi }); }); }); return l; }
  function bul(id){ return tumKalip().filter(function(x){ return x.p.id === id; })[0]; }
  function kDegis(p, ek){ var d = (V.kalip.degis = V.kalip.degis || {}); d[p.id] = d[p.id] || {}; for(var k in ek){ d[p.id][k] = ek[k]; p[k] = ek[k]; } T.sakla(); }

  /* ---------- kalıp kartları ---------- */
  function kart(x){
    var p = x.p, k = x.k, al = alanlar(p, k), zor = al.filter(function(a){ return a[2]; }).map(function(a){ return a[0]; }).join(', ');
    var bg = 'background-image:url(' + GOR + (m.gorsel || 'mentor.jpg') + ');background-size:' + (150 + (x.ki + x.pi) % 3 * 40) + '%;background-position:' + ((x.pi * 37 + x.ki * 21) % 100) + '% ' + ((x.pi * 23 + x.ki * 41) % 100) + '%';
    var FOTO_V2 = ['frico', 'tigelle', 'pommes', 'polpo', 'seppie', 'mozza', 'pilav', 'corba', 'makarna', 'kofte'];
    if(m.id === 'gastro') bg = 'background-image:url(' + GOR + 'kalip/' + FOTO_V2[(x.ki * 7 + x.pi) % FOTO_V2.length] + '.jpg);background-size:cover;background-position:50% 50%';
    return '<article class="mt-kalip' + (p.arsiv ? ' is-arsiv' : '') + '"><div class="mt-kalip-gor" style="' + bg + '"><span class="pstat ' + (p.arsiv ? 'off' : 'ok') + '">' + (p.arsiv ? 'Arşivde' : 'Aktif') + '</span>' + (hassas(p, k) ? '<span class="pstat warm">' + I('fa-solid fa-shield-halved') + 'Hassas konu</span>' : '') + (p.yeni ? '<span class="pstat info">Yeni</span>' : '') + (p.devralinan ? '<span class="pstat off">' + I('fa-solid fa-link') + esc(p.devralinan) + '\'dan</span>' : '') + '</div>'
      + '<div class="mt-kalip-ic"><b>' + esc(p.ad) + '</b><small>' + esc(k.ad) + ' · v' + (p.surum || 1) + ' · ' + (p.alt || []).length + ' alt tür</small><div class="mt-etkler">' + (p.alt || []).map(function(a){ return '<span class="etk">' + esc(a) + '</span>'; }).join('') + '</div>'
      + '<dl class="mt-dl"><dt>Zorunlu alanlar</dt><dd>' + esc(zor || '—') + '</dd><dt>Görsel havuzu</dt><dd>' + havuzSay(p) + ' görsel · sırayla döner</dd><dt>Mecralar</dt><dd class="mt-mecler">' + BAS.map(function(x){ return '<span title="' + pad(x) + '">' + I(pik(x)) + '</span>'; }).join('') + '</dd></dl>'
      + '<div class="mt-kalip-alt">' + (p.arsiv ? '' : '<a class="btn btn-acc btn-sm" href="gonderi.html" data-mt-kalip="' + x.ki + '-' + x.pi + '" data-mt-yetki="hazirlar">' + I('fa-solid fa-pen-to-square') + 'Gönderi Oluştur</a>')
      + '<button type="button" class="btn btn-ghost btn-sm" data-kt="detay" data-id="' + p.id + '" title="Ayrıntı" aria-label="Ayrıntı">' + I('fa-solid fa-eye') + 'Ayrıntı</button>'
      + (p.devralinan ? '' : '<button type="button" class="ia-btn" data-kt="duzenle" data-id="' + p.id + '" data-mt-yetki="yonetir" aria-label="Düzenle" title="Düzenle">' + I('fa-solid fa-pen') + '</button>')
      + '<button type="button" class="ia-btn" data-kt="cogalt" data-id="' + p.id + '" data-mt-yetki="yonetir" aria-label="Çoğalt" title="Çoğalt">' + I('fa-solid fa-clone') + '</button>'
      + (p.devralinan ? '' : '<button type="button" class="ia-btn" data-kt="arsiv" data-id="' + p.id + '" data-mt-yetki="yonetir" aria-label="' + (p.arsiv ? 'Arşivden çıkar' : 'Arşivle') + '" title="' + (p.arsiv ? 'Arşivden çıkar' : 'Arşivle') + '">' + I(p.arsiv ? 'fa-solid fa-box-open' : 'fa-solid fa-box-archive') + '</button>') + '</div></div></article>';
  }
  function cizKalip(){
    var gov = document.getElementById('ktGovde'), h = '', gor = 0;
    m.konseptler.forEach(function(k, ki){
      if(S.kon !== 'hepsi' && k.ad !== S.kon) return;
      var l = k.kaliplar.map(function(p, pi){ return { k: k, p: p, ki: ki, pi: pi }; }).filter(function(x){ return !!x.p.arsiv === S.arsiv && (!S.ara || (k.ad + ' ' + x.p.ad + ' ' + (x.p.alt || []).join(' ')).toLocaleLowerCase('tr').indexOf(S.ara) > -1); });
      if(!l.length) return; gor += l.length;
      h += '<div class="mt-konsept"><div class="form-sec-tt">' + I('fa-solid fa-shapes') + esc(k.ad) + (k.devralinan ? ' <span class="etk">devralınan · salt okunur</span>' : '') + '<span class="fs-ek">' + k.kaliplar.filter(function(p){ return !p.arsiv; }).length + ' aktif kalıp</span></div><div class="mt-kalip-izgara">' + l.map(kart).join('') + '</div></div>';
    });
    gov.innerHTML = h || '<div class="pnl-empty"><div class="pe-ico">' + I(S.arsiv ? 'fa-solid fa-box-archive' : 'fa-solid fa-layer-group') + '</div><h2>' + (S.arsiv ? 'Arşivde kalıp yok' : m.konseptler.length ? 'Bu aramayla kalıp yok' : 'Bu modülde henüz kalıp yok') + '</h2><p>' + (S.arsiv ? 'Arşivlenen kalıplar burada durur; gönderi ekranında seçilemez.' : 'Yeni bir kalıp ekleyin; konsept ilk kalıbıyla oluşur.') + '</p>' + (S.arsiv ? '' : '<button type="button" class="pe-tag" data-kt="yeni" data-mt-yetki="yonetir">' + I('fa-solid fa-plus') + 'Yeni Kalıp</button>') + '</div>';
    document.getElementById('ktKonsept').innerHTML = '<button type="button" class="chip' + (S.kon === 'hepsi' ? ' is-on' : '') + '" data-kt-kon="hepsi">Bütün konseptler</button>' + m.konseptler.map(function(k){ return '<button type="button" class="chip' + (S.kon === k.ad ? ' is-on' : '') + '" data-kt-kon="' + esc(k.ad) + '">' + I('fa-solid fa-shapes') + esc(k.ad) + '</button>'; }).join('')
      + '<button type="button" class="chip' + (S.arsiv ? ' is-on' : '') + '" data-kt-arsiv>' + I('fa-solid fa-box-archive') + 'Arşiv<span class="ch-cnt">' + tumKalip().filter(function(x){ return x.p.arsiv; }).length + '</span></button>';
    document.getElementById('ktSayK').textContent = tumKalip().filter(function(x){ return !x.p.arsiv; }).length;
    if(T.yetki) T.yetki(gov);
  }

  /* ---------- kalıp formu ---------- */
  function form(x){
    var p = x ? x.p : {}, k = x ? x.k : null, al = x ? alanlar(p, k) : [];
    var konS = m.konseptler.map(function(c){ return [c.ad, c.ad]; }).concat([['__yeni', '+ Yeni konsept']]);
    var g = '<div class="kb-fs"><div class="kb-fs-tt">Konsept</div>' + (x ? '<p class="fhint">Konsept: <b>' + esc(k.ad) + '</b> · kalıbın konsepti sürüm içinde değişmez; başka konsept için çoğaltın.</p>'
        : T.secimHtml('kfKon', 'Konsept', konS, S.yeniKon ? '__yeni' : (m.konseptler[0] ? m.konseptler[0].ad : '__yeni')) + T.alan('kfKonAd', 'Yeni konsept adı', '', { yer: 'Örn. Antrenör, Tarif, Mentorluk', ipucu: 'Yalnız “+ Yeni konsept” seçiliyse kullanılır.' })) + '</div>'
      + '<div class="kb-fs"><div class="kb-fs-tt">Kalıp</div>' + T.alan('kfAd', 'Kalıp adı', p.ad, { zorunlu: 1 }) + T.alan('kfAlt', 'Alt türler', (p.alt || []).join(', '), { yer: 'virgülle ayırın: Ana yemek, Çorba' })
      + T.alan('kfZor', 'Zorunlu alanlar', al.filter(function(a){ return a[2]; }).map(function(a){ return a[0]; }).join(', '), { zorunlu: 1, yer: 'virgülle: Konu, Ana mesaj' })
      + T.alan('kfOps', 'Opsiyonel alanlar', al.filter(function(a){ return !a[2]; }).map(function(a){ return a[0]; }).join(', '), { yer: 'virgülle' }) + '</div>'
      + '<div class="kb-fs"><div class="kb-fs-tt">AI talimatı</div>' + T.alan('kfTon', 'Ton', p.ton || 'Sıcak, pratik, kısa cümleler') + T.anahtar('kfHas', 'Hassas konu (sağlık, diyet, kriz)', 'Açıkken AI taslağı otomatik yayına giremez; tıbbi iddia içeren metin editöre düşer', x ? hassas(p, k) : false) + '</div>'
      + (x ? '<p class="fhint">Kaydedince v' + ((p.surum || 1) + 1) + ' oluşur; yayımlanmış gönderiler v' + (p.surum || 1) + '\'de kalır.</p>' : '');
    T.ac(x ? 'Kalıbı Düzenle' : 'Yeni Kalıp', x ? esc(m.ad) + ' · ' + esc(k.ad) + ' · v' + (p.surum || 1) : esc(m.ad) + ' kütüphanesi', g, '<button type="button" class="btn btn-acc btn-sm" data-kt="kaydet"' + (x ? ' data-id="' + p.id + '"' : '') + '>' + I('fa-solid fa-floppy-disk') + 'Kaydet</button>');
  }
  function liste(s){ return s.split(',').map(function(x){ return x.trim(); }).filter(Boolean); }
  function kaydet(id){
    var ad = T.deger('kfAd'), zor = liste(T.deger('kfZor')), ops = liste(T.deger('kfOps')), alt = liste(T.deger('kfAlt'));
    if(!ad) return T.hata('kfAd', 'Kalıp adı zorunlu');
    if(!zor.length) return T.hata('kfZor', 'En az bir zorunlu alan yazın');
    var al = zor.map(function(a){ return [a, 'metin', 1]; }).concat(ops.map(function(a){ return [a, 'metin', 0]; }));
    if(id){ var x = bul(id), once = 'v' + (x.p.surum || 1);
      kDegis(x.p, { ad: ad, alt: alt, alanlar: al, ton: T.deger('kfTon'), hassas: T.deger('kfHas'), surum: (x.p.surum || 1) + 1 });
      T.iz('Kalıp güncellendi', x.k.ad + ' › ' + ad, once, 'v' + x.p.surum); T.kapat(); cizKalip(); bildir(ad + ' kaydedildi: v' + x.p.surum + ' oluştu'); return; }
    var kon = T.deger('kfKon'); if(kon === '__yeni'){ kon = T.deger('kfKonAd'); if(!kon) return T.hata('kfKonAd', 'Yeni konsept adı yazın'); }
    if(m.konseptler.some(function(c){ return c.ad === kon && c.kaliplar.some(function(p){ return p.ad === ad; }); })) return T.hata('kfAd', 'Bu konseptte aynı adla kalıp var');
    var k = { mod: m.id, id: T.yeniId('k'), konsept: kon, ad: ad, alt: alt, alanlar: al, ton: T.deger('kfTon'), hassas: T.deger('kfHas'), surum: 1 };
    (V.kalip.ekle = V.kalip.ekle || []).push(k); T.sakla();
    var c = m.konseptler.filter(function(x){ return x.ad === kon; })[0]; if(!c){ c = { ad: kon, kaliplar: [] }; m.konseptler.push(c); }
    c.kaliplar.push({ id: k.id, ad: ad, alt: alt, alanlar: al, ton: k.ton, hassas: k.hassas, surum: 1, yeni: true });
    T.iz('Kalıp eklendi', kon + ' › ' + ad, '—', 'v1'); T.kapat(); S.kon = 'hepsi'; S.arsiv = false; cizKalip(); bildir(ad + ' kalıbı eklendi; gönderi ekranında seçilebilir');
  }
  function detay(x){
    var p = x.p, k = x.k, al = alanlar(p, k);
    T.ac(p.ad, esc(m.ad) + ' · ' + esc(k.ad) + ' · v' + (p.surum || 1),
      '<div class="kb-fs"><div class="kb-fs-tt">Alt türler</div><div class="mt-etkler">' + ((p.alt || []).map(function(a){ return '<span class="etk">' + esc(a) + '</span>'; }).join('') || '<span class="muted">Yok</span>') + '</div></div>'
      + '<div class="kb-fs"><div class="kb-fs-tt">Alanlar</div><div class="ptable-wrap"><table class="ptable"><thead><tr><th>Alan</th><th>Tür</th><th>Durum</th></tr></thead><tbody>' + al.map(function(a){ return '<tr><td>' + esc(a[0]) + '</td><td>' + esc(a[1]) + '</td><td>' + (a[2] ? '<span class="pstat ok">Zorunlu</span>' : '<span class="muted">Opsiyonel</span>') + '</td></tr>'; }).join('') + '</tbody></table></div></div>'
      + '<div class="kb-fs"><div class="kb-fs-tt">Metin iskeleti · mecra başına</div>' + BAS.map(function(pl){ return '<div class="frow"><span class="flabel">' + I(pik(pl)) + ' ' + pad(pl) + '</span><pre class="mt-iskelet">' + esc(iskelet(pl, k)) + '</pre></div>'; }).join('') + '</div>'
      + '<div class="kb-fs"><div class="kb-fs-tt">Görsel kuralı</div><dl class="kb-ozet-dl"><dt>Havuz</dt><dd>' + havuzSay(p) + ' görsel · sırayla döner, üst üste aynı görsel yok · aynı hesapta 7 gün tekrar yok</dd><dt>Katmanlar</dt><dd>Başlık kutusu (üst güvenli alan) · marka damgası · vurgu kutusu</dd><dt>Oranlar</dt><dd>16:9 · 1.91:1 · 1:1 · 4:5 — odak noktasından</dd></dl></div>'
      + '<div class="kb-fs"><div class="kb-fs-tt">AI talimatı</div><dl class="kb-ozet-dl"><dt>Ton</dt><dd>' + esc(p.ton || (m.id === 'campus' ? 'Friendly, clear, international' : 'Sıcak, pratik, kısa cümleler')) + '</dd><dt>Hassas konu</dt><dd>' + (hassas(p, k) ? 'Açık: AI taslağı otomatik yayına giremez' : 'Kapalı') + '</dd><dt>Yasaklı ifadeler</dt><dd>“mucize”, “kesin sonuç”, “garanti”</dd></dl></div>',
      (p.arsiv ? '' : '<a class="btn btn-acc btn-sm" href="gonderi.html" data-mt-kalip="' + x.ki + '-' + x.pi + '" data-mt-yetki="hazirlar">' + I('fa-solid fa-pen-to-square') + 'Bu Kalıpla Gönderi Oluştur</a>') + '<button type="button" class="btn btn-ghost btn-sm" data-kt="duzenle" data-id="' + p.id + '" data-mt-yetki="yonetir">' + I('fa-solid fa-pen') + 'Düzenle</button>');
  }

  /* ---------- görsel havuzu ---------- */
  function gorseller(){
    var sil = (V.gorsel.sil || []), l = [];
    for(var i = 0; i < 10; i++) l.push({ id: m.id + '-g' + i, i: i, ad: m.ad + ' havuzu · ' + (i < 9 ? '0' : '') + (i + 1), kaynak: ['Unsplash', 'Pexels', 'Kendi çekimimiz'][i % 3], lisans: ['Unsplash Lisansı', 'Pexels Lisansı', 'Ticari · şirket'][i % 3] });
    (V.gorsel.ekle || []).forEach(function(g){ if(g.mod === m.id) l.push(g); });
    return l.filter(function(g){ return sil.indexOf(g.id) === -1; });
  }
  function cizHavuz(){
    var l = gorseller(), vars = ((V.gorsel.varsayilan || {})[m.id]) || (l[0] && l[0].id);
    document.getElementById('ktHavuz').innerHTML = l.map(function(g){
      var st = g.src ? 'background-image:url(' + g.src + ');background-size:cover;background-position:center' : 'background-image:url(' + GOR + (m.gorsel || 'mentor.jpg') + ');background-position:' + ((g.i * 23) % 100) + '% ' + ((g.i * 37) % 100) + '%;background-size:' + (180 + (g.i % 3) * 40) + '%';
      return '<figure class="mt-havuz-oge"><div class="mt-havuz-gor" style="' + st + '">' + (g.id === vars ? '<span class="pstat ok">' + I('fa-solid fa-star') + 'Varsayılan</span>' : '') + (g.src ? '<span class="pstat info">Yüklendi</span>' : '') + '</div>'
        + '<figcaption><b>' + esc(g.ad) + '</b><small>' + esc(g.kaynak) + (g.foto ? ' · ' + esc(g.foto) : '') + ' · ' + esc(g.lisans) + ' · ticari kullanım ✓' + (g.kalipAd ? ' · ' + esc(g.kalipAd) : '') + '</small>'
        + '<span class="mt-kontrol">' + I('fa-solid fa-check') + 'yazı yok ' + I('fa-solid fa-check') + 'logo yok ' + I('fa-solid fa-check') + 'arma yok ' + I('fa-solid fa-check') + 'tanınır yüz yok</span>'
        + '<span class="mt-havuz-eylem">' + (g.id === vars ? '' : '<button type="button" class="btn btn-ghost btn-sm" data-kt="vars" data-id="' + g.id + '" data-mt-yetki="yonetir">' + I('fa-regular fa-star') + 'Varsayılan Yap</button>')
        + (g.id === vars ? '' : '<button type="button" class="ia-btn danger" data-kt="gsil" data-id="' + g.id + '" data-mt-yetki="yonetir" aria-label="Havuzdan çıkar" title="Havuzdan çıkar">' + I('fa-solid fa-trash') + '</button>') + '</span></figcaption></figure>';
    }).join('');
    document.getElementById('ktSayH').textContent = l.length;
    if(T.yetki) T.yetki(document.getElementById('ktHavuz'));
  }
  var yuklenen = null;
  function yukleForm(){
    yuklenen = null;
    var ks = tumKalip().filter(function(x){ return !x.p.arsiv; }).map(function(x){ return [x.p.id, x.k.ad + ' › ' + x.p.ad]; });
    T.ac('Havuza Görsel Yükle', 'Lisans ve içerik kontrolü olmadan görsel havuza girmez',
      '<div class="kb-fs"><div class="kb-fs-tt">Görsel</div><label class="kb-yukle mt-dosya" for="gyDosya"><span id="gyOn">' + I('fa-solid fa-cloud-arrow-up') + '<b>Görsel seçin</b><span>JPG ya da PNG · en az 1080 px önerilir</span></span><input type="file" id="gyDosya" accept="image/jpeg,image/png,image/webp" class="sr-only"></label></div>'
      + '<div class="kb-fs"><div class="kb-fs-tt">Havuz</div>' + (ks.length ? T.secimHtml('gyKalip', 'Kalıp', ks, ks[0][0]) : '<p class="fhint">Bu modülde kalıp yok; görsel modülün genel havuzuna eklenir.</p>') + '</div>'
      + '<div class="kb-fs"><div class="kb-fs-tt">Kaynak ve lisans</div>' + T.alan('gyKaynak', 'Kaynak platform', '', { zorunlu: 1, yer: 'Unsplash, Pexels, kendi çekimimiz…' }) + T.alan('gyFoto', 'Fotoğrafçı / sahip', '', { zorunlu: 1 }) + T.alan('gyUrl', 'Sayfa adresi', '', { yer: 'https://', tip: 'url' }) + T.alan('gyLis', 'Lisans', '', { zorunlu: 1, yer: 'Örn. Unsplash Lisansı' })
      + T.anahtar('gyTic', 'Ticari kullanıma açık', 'Kapalıysa görsel havuza alınamaz', false) + '</div>'
      + '<div class="kb-fs"><div class="kb-fs-tt">İçerik kontrolü (atlanamaz)</div>' + ['Görselde yazı yok', 'Logo yok', 'Arma yok', 'Tanınır yüz yok'].map(function(t, i){ return '<label class="kb-secenek"><input type="checkbox" id="gyK' + i + '"> ' + t + '</label>'; }).join('') + '</div>',
      '<button type="button" class="btn btn-acc btn-sm" data-kt="gkaydet">' + I('fa-solid fa-upload') + 'Havuza Ekle</button>');
  }
  function kucult(dosya, bitti){
    var r = new FileReader(); r.onload = function(){ var img = new Image(); img.onload = function(){ var w = 480, h = Math.round(img.height * w / img.width); var c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(img, 0, 0, w, h); try{ bitti(c.toDataURL('image/jpeg', .72), img.width, img.height); }catch(e){ bitti(null); } }; img.onerror = function(){ bitti(null); }; img.src = r.result; }; r.readAsDataURL(dosya);
  }
  function gKaydet(){
    if(!yuklenen) return T.hata('gyDosya', 'Önce bir görsel seçin');
    var ks = T.deger('gyKaynak'), ft = T.deger('gyFoto'), url = T.deger('gyUrl'), lis = T.deger('gyLis');
    if(!ks) return T.hata('gyKaynak', 'Kaynak platform zorunlu');
    if(!ft) return T.hata('gyFoto', 'Fotoğrafçı / sahip zorunlu');
    if(url && !/^https?:\/\/\S+\.\S+/.test(url)) return T.hata('gyUrl', 'Sayfa adresi https:// ile başlamalı');
    if(!lis) return T.hata('gyLis', 'Lisans zorunlu');
    if(!T.deger('gyTic')) return T.hata('gyTic', 'Ticari kullanıma açık olmayan görsel havuza alınamaz');
    for(var i = 0; i < 4; i++) if(!T.deger('gyK' + i)) return T.hata('gyK' + i, 'İçerik kontrolünün dört maddesi de işaretlenmeli');
    var kid = T.deger('gyKalip'), kx = kid ? bul(kid) : null;
    var g = { mod: m.id, id: T.yeniId('gv'), ad: yuklenen.ad, src: yuklenen.src, kaynak: ks, foto: ft, url: url, lisans: lis, kalip: kid || null, kalipAd: kx ? kx.p.ad : '' };
    (V.gorsel.ekle = V.gorsel.ekle || []).push(g);
    try{ T.sakla(); }catch(e){ g.src = null; T.sakla(); }
    T.iz('Havuza görsel eklendi', (kx ? kx.p.ad : m.ad) + ' · ' + g.ad, '—', lis); T.kapat(); cizHavuz(); cizKalip(); bildir('Görsel havuza eklendi; her mecra için odak noktası hesaplandı');
  }

  document.addEventListener('change', function(e){
    if(e.target.id !== 'gyDosya' || !e.target.files[0]) return; var f = e.target.files[0];
    if(!/^image\//.test(f.type)) return T.hata('gyDosya', 'Yalnız görsel dosyası yüklenebilir');
    kucult(f, function(src, w, h){ yuklenen = { ad: f.name.replace(/\.[^.]+$/, ''), src: src };
      var on = document.getElementById('gyOn'); if(on) on.innerHTML = (src ? '<img src="' + src + '" alt="" class="mt-dosya-on">' : '') + '<b>' + esc(f.name) + '</b><span>' + (w ? w + '×' + h + ' px' : '') + (w && w < 1080 ? ' · 1080 px altı: bazı mecralarda bulanık görünebilir' : '') + '</span>'; });
  });
  document.addEventListener('click', function(e){
    var x, s = e.target.closest('[data-kt]');
    if(s && !s.classList.contains('mt-kilitli')){ var k = s.getAttribute('data-kt'), id = s.getAttribute('data-id'), it = id ? bul(id) : null;
      if(k === 'yeni'){ S.yeniKon = false; form(null); } if(k === 'yeniKon'){ S.yeniKon = true; form(null); }
      if(k === 'duzenle') form(it); if(k === 'detay') detay(it); if(k === 'kaydet') kaydet(id);
      if(k === 'cogalt'){ var c = { mod: m.id, id: T.yeniId('k'), konsept: it.k.ad, ad: it.p.ad + ' (kopya)', alt: (it.p.alt || []).slice(), alanlar: alanlar(it.p, it.k), ton: it.p.ton, hassas: hassas(it.p, it.k), surum: 1 };
        (V.kalip.ekle = V.kalip.ekle || []).push(c); T.sakla();
        if(it.k.devralinan){ var own = m.konseptler.filter(function(x){ return x.ad === it.k.ad && !x.devralinan; })[0]; if(!own){ own = { ad: it.k.ad, kaliplar: [] }; m.konseptler.push(own); } it = { k: own, p: it.p }; }
        it.k.kaliplar.push({ id: c.id, ad: c.ad, alt: c.alt, alanlar: c.alanlar, ton: c.ton, hassas: c.hassas, surum: 1, yeni: true });
        T.iz('Kalıp çoğaltıldı', it.k.ad + ' › ' + it.p.ad, '—', c.ad); cizKalip(); bildir(c.ad + ' oluşturuldu; düzenleyip kaydedebilirsiniz'); }
      if(k === 'arsiv'){ var ar = !it.p.arsiv; kDegis(it.p, { arsiv: ar }); T.iz(ar ? 'Kalıp arşivlendi' : 'Kalıp arşivden çıkarıldı', it.k.ad + ' › ' + it.p.ad, ar ? 'Aktif' : 'Arşivde', ar ? 'Arşivde' : 'Aktif'); cizKalip();
        bildir(ar ? it.p.ad + ' arşivlendi; gönderi ekranında seçilemez' : it.p.ad + ' yeniden aktif', null, function(){ kDegis(it.p, { arsiv: !ar }); cizKalip(); }); }
      if(k === 'gyukle') yukleForm(); if(k === 'gkaydet') gKaydet();
      if(k === 'vars'){ var eski = ((V.gorsel.varsayilan || {})[m.id]) || m.id + '-g0'; (V.gorsel.varsayilan = V.gorsel.varsayilan || {})[m.id] = id; T.sakla(); T.iz('Varsayılan görsel değişti', m.ad + ' havuzu', eski, id); cizHavuz(); bildir('Varsayılan görsel değişti; havuz boşalırsa bu görsele dönülür'); }
      if(k === 'gsil'){ (V.gorsel.sil = V.gorsel.sil || []).push(id); T.sakla(); T.iz('Görsel havuzdan çıkarıldı', m.ad + ' havuzu', id, '—'); cizHavuz(); bildir('Görsel havuzdan çıkarıldı', null, function(){ V.gorsel.sil = V.gorsel.sil.filter(function(x){ return x !== id; }); T.sakla(); cizHavuz(); }); }
      return; }
    if((x = e.target.closest('[data-kt-sekme]'))){ var sk = x.getAttribute('data-kt-sekme'); document.querySelectorAll('[data-kt-sekme]').forEach(function(c){ c.classList.toggle('is-on', c === x); }); document.querySelectorAll('[data-kt-panel]').forEach(function(p){ p.hidden = p.getAttribute('data-kt-panel') !== sk; }); }
    if((x = e.target.closest('[data-kt-kon]'))){ S.kon = x.getAttribute('data-kt-kon'); S.arsiv = false; cizKalip(); }
    if(e.target.closest('[data-kt-arsiv]')){ S.arsiv = !S.arsiv; S.kon = 'hepsi'; cizKalip(); }
  });
  function bas(){ esc = T.esc; I = T.I; bildir = T.bildir; pik = T.pik; pad = T.pad; cizKalip(); cizHavuz();
    var a = document.getElementById('ktAra'); if(a) a.addEventListener('input', function(){ S.ara = a.value.trim().toLocaleLowerCase('tr'); cizKalip(); }); }
  if(document.readyState === 'complete') setTimeout(bas, 10); else window.addEventListener('load', function(){ setTimeout(bas, 10); });
})();
