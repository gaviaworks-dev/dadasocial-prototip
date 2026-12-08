/* Dada Mentor v2 · Otomatik Yayın ve Onay Ayarları (Dada Haber'deki ekranın Mentor'a uyarlanmış hali; değerler öneridir, karar Yasin Bey'de). */
(function(){
  var T = window.MT, M = window.MENTOR; if(!T || !M) return;
  var S = { sekme: 'onay' }, V = { oto: false, esik: 80, oku: true, bekle: 3, gunluk: 13, yazim: 60, butce: 3, eski: 7 };
  try{ var k = JSON.parse(localStorage.getItem('mtAyar') || '{}'); for(var a in k) V[a] = k[a]; }catch(e){}
  var I = T.I, $ = function(id){ return document.getElementById(id); };
  var SEK = [['onay', 'fa-solid fa-user-check', 'Onay ve İnceleme'], ['oto', 'fa-solid fa-robot', 'Otomatik Yayın'], ['gorsel', 'fa-solid fa-image', 'Görsel ve Mecralar'], ['yazim', 'fa-solid fa-pen-nib', 'Yazım Talimatı']];
  function bas(ik, t, alt){ return '<div class="pc-head"><h2 class="pc-title">' + I(ik) + t + '</h2>' + (alt ? '<span class="kb-kap-alt">' + alt + '</span>' : '') + '</div>'; }
  function kutu(l){ return '<div class="chips" style="display:flex;flex-wrap:wrap;gap:6px">' + l.map(function(x){ return '<span class="chip' + (x[1] ? ' is-on' : '') + '">' + x[0] + '</span>'; }).join('') + '</div>'; }
  function not(t){ return '<div class="kb-bant bilgi" style="margin-top:14px">' + I('fa-solid fa-circle-info') + '<span>' + t + '</span></div>'; }
  function satir(et, alt, acik){ return T.anahtar('', et, alt, acik).replace(' id=""', ''); }
  var G = {
    onay: function(){ return bas('fa-solid fa-user-check', 'Onaydan Önce Gönderiyi İnceleme Zorunluluğu')
      + '<div class="pc-body sc-stack">' + T.anahtar('ayOku', 'İnceleme zorunlu', 'Açık olan rollerde “Onayla” düğmesi, gönderinin görseli ve bütün mecra metinleri görüldükten sonra açılır; listeden hızlı onay görünmez', V.oku)
      + '<div class="frow"><label>Geçerli Olduğu Roller</label>' + kutu([['Süper Admin · muaf', 0], ['Marka Yöneticisi · muaf', 0], ['Editör', 1], ['Sosyal Medya Uzmanı', 1]]) + '</div>'
      + '<div class="frow"><label>İncelenmesi Gereken</label>' + kutu([['Görsel ve Seçili Mecra', 1], ['Bütün Mecralar', 0]]) + '</div>'
      + T.alan('ayBekle', 'İçerik Ekrana Sığıyorsa Bekleme (saniye)', V.bekle, { sayi: 1, ipucu: 'Kaydırılacak bir şey yoksa düğme bu süre sonunda açılır.' })
      + not('<b>Otomatik yayın bu kuralın bilinçli istisnasıdır.</b> Koşulları sağlayan gönderi incelenmeden çıkar; her biri listede ve denetim izinde “Otomatik yayımlandı” olarak işaretlenir.') + '</div>'; },
    oto: function(){ return bas('fa-solid fa-robot', 'Otomatik Yayınla')
      + '<div class="pc-body sc-stack">' + T.anahtar('ayOto', 'Otomatik yayın', 'Açıkken hazırlık puanı eşiğin üstündeki ve aşağıdaki koşulları sağlayan gönderiler editör onayı beklemeden plan saatinde yayımlanır; diğerleri havuzda kalır', V.oto)
      + T.alan('ayEsik', 'Hazırlık Puanı Eşiği (%)', V.esik, { sayi: 1, ipucu: 'Puan: zorunlu alanlar tam mı, görsel uygun mu, mecra kilitlerine takılıyor mu. %85 ve üstü yüksek, %60–84 orta, altı düşük.' })
      + '<div class="frow"><label>Güvenlik Koşulları</label><span class="fhint">Hepsi birlikte aranır; biri sağlanmazsa gönderi onay bekler</span></div>'
      + satir('Görseli eksik gönderi otomatik yayımlanmaz', 'Kalıp çizilemediyse ya da fotoğraf yoksa her zaman editöre düşer', 1)
      + satir('Mecra kilidine takılan gönderi otomatik yayımlanmaz', 'X ve NSosyal 280 karakter, X\'te link, Instagram\'da 5\'ten fazla hashtag', 1)
      + satir('Sayı içeren metin arşivden doğrulanmadan çıkmaz', 'Gram, kalori, süre, tarif adedi sitedeki kayıtla aynı olmalı', 1)
      + satir('Sağlık beyanı içeren gönderi otomatik yayımlanmaz', 'Yaşam Modu, Bebek ve Çocuk Tarifi, Besin Değeri editör onayına düşer', 1)
      + satir('Üye içeriği otomatik yayımlanmaz', 'Sizden Gelenler ve Onur Listesi her zaman editörden geçer', 1)
      + '<div class="frow"><label>Yalnız Bu Tetiklerden</label>' + kutu([['Olay', 1], ['Takvim', 1], ['Elle', 0]]) + '</div>'
      + '<div class="frow"><label>Hariç Tutulan Durumlar</label>' + kutu([['Duyuru', 1], ['Dada Ekosistemi · Ortak Gönderi', 1], ['Hangisi?', 1]]) + '<span class="fhint">Bu durumlar eşiği geçse de onay bekler.</span></div>'
      + T.alan('ayGunluk', 'Günlük Üst Sınır (gönderi / gün, mecra başına)', V.gunluk, { sayi: 1, ipucu: 'Sınıra ulaşınca o gün eşik üstündeki gönderiler de onay bekler.' })
      + not('<b>Açık konu.</b> Koşulların son hali Yasin Bey ile netleşecek; içerik durumları dokümanında otomatik yayın kuralı yazmıyor. Ekrandaki değerler öneridir.') + '</div>'; },
    gorsel: function(){ var g = function(ad, alt, oto, kul){ return '<div class="toggle-row"><span>' + ad + '<small>' + alt + '</small></span><span style="display:flex;gap:6px;flex:none"><span class="pstat ' + (oto ? 'ok' : 'warm') + '">' + (oto ? 'Otomatik yayın' : 'Yalnız editör') + '</span><span class="pstat ' + (kul ? 'info' : 'off') + '">' + (kul ? 'Kullanılır' : 'Kullanılmaz') + '</span></span></div>'; };
      return bas('fa-solid fa-image', 'Görsel Durumu', 'her görsel üçe ayrılır') + '<div class="pc-body sc-stack">'
      + g('Sitenin kendi fotoğrafı', 'Tarifin ya da şefin sitedeki fotoğrafı; kalıba aynen girer.', 1, 1)
      + g('Kalıp havuzundan', 'İçeriğin fotoğrafı yoksa durumun görsel havuzundan sıradaki görsel seçilir.', 1, 1)
      + g('Görsel eksik ya da üye görseli', 'Fotoğraf yok, çözünürlük yetersiz ya da üyenin yüklediği görsel; gönderi onaya gider.', 0, 0) + '</div>'
      + bas('fa-solid fa-share-nodes', 'Yayın Mecraları', 'durumların mecraları Kaynak Kuralları\'nda') + '<div class="pc-body sc-stack">'
      + g('Mecraları durumun kaynak kuralı belirler', 'Her durum içerik durumları dokümanındaki mecralarına gider; tek gönderide editör kapatabilir.', 1, 1).replace(/<span style.*$/, '<span class="pstat info">Kural</span></div>')
      + g('X gönderisi bağlantısızdır', 'X metnine link girilmez; tarif gönderinin içinde özetlenir.', 1, 1).replace(/<span style.*$/, '<span class="pstat info">Kural</span></div>')
      + '<div class="frow"><label>Tek Gönderide Mecrayı Değiştirebilen Roller</label>' + kutu([['Süper Admin', 1], ['Marka Yöneticisi', 1], ['Editör', 1], ['Sosyal Medya Uzmanı', 0]]) + '<span class="fhint">Diğer roller mecraları görür ama değiştiremez. Her değişiklik denetim izine yazılır.</span></div></div>'; },
    yazim: function(){ var KR = ['Dil ve ton', 'Mecraya göre uzunluk', 'Emoji kullanımı', 'Hashtag seti', 'Link kuralı', 'Çağrı satırı', 'Sayı ve ölçü', 'Sağlık beyanı yok', 'Marka yazımı', 'Uydurma yasağı', 'Siteye geri bağlantı', 'Çıktı alanları'];
      return bas('fa-solid fa-gauge', 'Yazım Sınırları') + '<div class="pc-body sc-stack">'
      + T.alan('ayYazim', 'Günlük Yazım Sınırı (gönderi)', V.yazim, { sayi: 1, ipucu: 'Günde en çok bu kadar gönderinin mecra metinleri üretilir; dolunca yeni taslaklar ertesi günü bekler.' })
      + T.alan('ayButce', 'Günlük AI Bütçesi ($)', V.butce, { sayi: 1, ipucu: 'Adet ya da bütçe, hangisi önce dolarsa yazım durur.' })
      + T.alan('ayEski', 'En Eski İçerik (gün)', V.eski, { sayi: 1, ipucu: 'Sitede bundan eski yayınlanmış içerik olay tetiğiyle havuza düşmez; takvim seçkilerinde kullanılabilir.' }) + '</div>'
      + bas('fa-solid fa-pen-nib', 'Sosyal Medya Editörü Talimatı', 'panelde düzenlenir') + '<div class="pc-body sc-stack"><div class="frow"><label for="ayTal">Talimat Metni</label><textarea class="finput" id="ayTal" rows="7">Dada Gastro adına yaz. Sıcak, sade, mutfakta yan yana duran biri gibi konuş. Her mecranın kendi sınırına ve diline uy. Sitede olmayan gram, süre ya da kalori yazma. Sağlık vaadi verme. X metnine link koyma.</textarea><span class="fhint">Mecra metinleri üretilirken sistem talimatı olarak gider; içerik ayrı veri bloğunda verilir. Değişiklik bir sonraki yazımdan itibaren geçerlidir.</span></div>'
      + '<div class="frow"><label>Kurallar</label><span class="fhint">Talimatta bu ' + KR.length + ' başlık bulunmalı; eksik başlıkla kayıt yapılmaz</span><div class="chips" style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px">' + KR.map(function(x, i){ return '<span class="chip is-on">' + (i + 1) + '. ' + x + '</span>'; }).join('') + '</div></div></div>'; }
  };
  function yan(){
    var r = function(a, b){ return '<dt>' + a + '</dt><dd><b>' + b + '</b></dd>'; };
    $('ayYan').innerHTML = '<section class="pnl-card">' + bas('fa-solid fa-gauge-high', 'Şu An', '<span class="pstat ' + (V.oto ? 'ok' : 'off') + '">Otomatik yayın ' + (V.oto ? 'açık' : 'kapalı') + '</span>') + '<div class="pc-body"><dl class="mt-dl" style="gap:10px 14px">' + r('Eşik', '%' + V.esik) + r('Etkin koşul', '5') + r('İnceleme zorunluluğu', V.oku ? 'Editör, Sosyal Medya Uzmanı' : 'Kapalı') + r('Bekleme', V.bekle + ' sn') + r('Günlük üst sınır', V.gunluk + ' gönderi') + r('Bugünkü yazım', '12 / ' + V.yazim + ' gönderi') + r('Bugünkü harcama', '$0,41 / $' + V.butce) + '</dl></div></section>'
      + '<section class="pnl-card">' + bas('fa-solid fa-clock-rotate-left', 'Son Değişiklikler') + '<div class="pc-body sc-stack"><div><div class="rcp-name">Ayarlar oluşturuldu</div><div class="rcp-by">Sistem · 07.12.2026 · otomatik yayın kapalı başladı</div></div><a class="btn btn-ghost btn-sm" href="denetim.html">' + I('fa-solid fa-clipboard-list') + 'Denetim izinde bütün kayıtlar</a></div></section>';
  }
  function ciz(){
    $('aySek').innerHTML = SEK.map(function(s){ return '<button type="button" class="chip' + (s[0] === S.sekme ? ' is-on' : '') + '" data-ay-sek="' + s[0] + '">' + I(s[1]) + s[2] + '</button>'; }).join('');
    $('ayGovde').innerHTML = G[S.sekme](); yan();
  }
  function oku(){ [['ayOku', 'oku'], ['ayOto', 'oto']].forEach(function(x){ var el = $(x[0]); if(el) V[x[1]] = el.checked; }); [['ayBekle', 'bekle'], ['ayEsik', 'esik'], ['ayGunluk', 'gunluk'], ['ayYazim', 'yazim'], ['ayButce', 'butce'], ['ayEski', 'eski']].forEach(function(x){ var el = $(x[0]); if(el && el.value !== '') V[x[1]] = +el.value || V[x[1]]; }); }
  document.addEventListener('click', function(e){
    var x = e.target.closest('[data-ay-sek]'); if(x){ oku(); S.sekme = x.getAttribute('data-ay-sek'); ciz(); return; }
    if(e.target.closest('[data-ay-kaydet]')){ oku(); try{ localStorage.setItem('mtAyar', JSON.stringify(V)); }catch(err){} if(T.iz) T.iz('Otomatik yayın ve onay ayarları kaydedildi', 'İçerik Havuzu', '—', 'Otomatik yayın ' + (V.oto ? 'açık' : 'kapalı') + ' · eşik %' + V.esik); T.bildir('Ayarlar kaydedildi; denetim izine yazıldı'); yan(); }
  });
  document.addEventListener('change', function(e){ if(e.target.id === 'ayOto' || e.target.id === 'ayOku'){ oku(); yan(); } });
  if(document.readyState === 'complete') setTimeout(ciz, 10); else window.addEventListener('load', function(){ setTimeout(ciz, 10); });
})();
