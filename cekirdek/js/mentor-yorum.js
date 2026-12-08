/* Dada Mentor · Yorumlar: çekmecedeki işlemler kalıcı (onayla, yanıtla, gizle, spam, okuru engelle) ve denetim izine yazılır.
   Kural: hassas niyetli yoruma otomatik yanıt yok; insan yanıtı her zaman gönderilebilir. Okur engelleme her zaman insan kararıdır. */
(function(){
  var T = window.MT; if(!T) return;
  var ETK = { yayinda: 'Yayında', gizli: 'Gizli', spam: 'Spam', bekleyen: 'Onay Bekliyor', yanit: 'Yanıt Bekliyor' };
  function satir(id){ return document.querySelector('tr[data-satir="' + id + '"]'); }
  function durum(id, yeni, islem, ek){
    var tr = satir(id); if(!tr) return; var eski = tr.getAttribute('data-durum');
    (T.V.yorum.durum = T.V.yorum.durum || {})[id] = yeni; T.sakla();
    tr.setAttribute('data-durum', yeni); var st = tr.querySelector('[data-yr-durum]'); if(st && T.YDUR[yeni]){ st.className = 'pstat ' + T.YDUR[yeni][0]; st.textContent = T.YDUR[yeni][1]; }
    T.iz(islem, (tr.getAttribute('data-baslik') || '').slice(0, 80), ETK[eski] || eski, ETK[yeni] || yeni);
    var on = document.querySelector('.chip.is-on[data-sekme]'); if(on) on.click(); T.kapat(); if(T.menuSay) T.menuSay();
    T.bildir(ek || ('Yorum: ' + (ETK[yeni] || yeni)), null, function(){ (T.V.yorum.durum)[id] = eski; T.sakla(); tr.setAttribute('data-durum', eski); if(st && T.YDUR[eski]){ st.className = 'pstat ' + T.YDUR[eski][0]; st.textContent = T.YDUR[eski][1]; } var o2 = document.querySelector('.chip.is-on[data-sekme]'); if(o2) o2.click(); });
  }
  document.addEventListener('click', function(e){
    var b = e.target.closest('[data-yr]'); if(!b || b.classList.contains('mt-kilitli')) return;
    var k = b.getAttribute('data-yr'), id = b.getAttribute('data-id');
    if(k === 'gonder'){ var t = document.getElementById('yt' + id), v = t ? t.value.trim() : '';
      if(!v) return T.hata('yt' + id, 'Yanıt metni boş olamaz'); if(v.length > 1000) return T.hata('yt' + id, 'Yanıt en fazla 1000 karakter');
      durum(id, 'yayinda', 'Yoruma yanıt verildi', 'Yanıt gönderildi; yorum yayında'); }
    if(k === 'onayla') durum(id, 'yayinda', 'Yorum onaylandı', 'Yorum onaylandı ve yayımlandı');
    if(k === 'gizle') durum(id, 'gizli', 'Yorum gizlendi', 'Yorum gizlendi; geri alınabilir');
    if(k === 'spam') durum(id, 'spam', 'Yorum spam işaretlendi', 'Spam olarak işaretlendi; geri alınabilir');
    if(k === 'engelle'){ var tr = satir(id), ad = tr ? tr.getAttribute('data-baslik').split(':')[0] : 'Okur';
      T.ac('Okuru engelle', ad, '<div class="kb-bant uyari">' + T.I('fa-solid fa-user-slash') + '<span><b>' + T.esc(ad) + '</b> bu modülün hesaplarına yeni yorum yazamaz. Mevcut yorumları gizlenir. Karar sizindir; denetim izine yazılır ve Ayarlar\'dan kaldırılabilir.</span></div>'
        + T.alan('yrNeden', 'Neden', '', { zorunlu: 1, yer: 'Örn. tekrarlayan hakaret' }), '<button type="button" class="btn btn-ghost btn-sm danger" data-yr="engelleTamam" data-id="' + id + '">' + T.I('fa-solid fa-user-slash') + 'Engelle</button>'); }
    if(k === 'engelleTamam'){ var n = T.deger('yrNeden'); if(!n) return T.hata('yrNeden', 'Engelleme nedeni zorunlu'); durum(id, 'gizli', 'Okur engellendi · ' + n, 'Okur engellendi; yorumları gizlendi'); }
  });
})();

/* v2 · Yanıt alanı: hazır yanıt kalıpları tek tıkla metne gelir, AI ile yeniden yazdırılabilir; gönderen yine insandır. */
(function(){
  var T = window.MT; if(!T) return;
  var HAZIR = [['Teşekkür', 'Teşekkürler! Afiyet olsun, yeni tarifler yolda.'], ['Tarif bağlantısı', 'Tarifin tamamı burada: {baglanti}'], ['Bilgi', 'Ayrıntılar tarifte: {sure}, {porsiyon}. Takıldığınız yer olursa yazın.'], ['Uzmana yönlendir', 'Sorunuz için teşekkürler. Kişisel sağlık ve beslenme konularında bir uzmana danışmanızı öneririz.']];
  function kur(){
    document.querySelectorAll('.kb-cekmece.open textarea[id^="yt"]').forEach(function(ta){
      if(ta.dataset.hz) return; ta.dataset.hz = '1'; ta.rows = 3;
      var d = document.createElement('div'); d.className = 'yr-hazir';
      d.innerHTML = HAZIR.map(function(h, i){ return '<button type="button" class="chip" data-yr-hazir="' + i + '">' + h[0] + '</button>'; }).join('') + '<button type="button" class="chip" data-yr-ai>' + T.I('fa-solid fa-wand-magic-sparkles') + 'AI ile yeniden yaz</button>';
      ta.parentNode.insertBefore(d, ta);
      d.addEventListener('click', function(e){
        var b = e.target.closest('[data-yr-hazir]'); if(b){ ta.value = HAZIR[+b.getAttribute('data-yr-hazir')][1]; ta.focus(); return; }
        if(e.target.closest('[data-yr-ai]')){ T.bildir('Prototip: gerçek sistemde AI, yorumu ve gönderiyi okuyup bu metni yeniden yazar', 'bilgi'); }
      });
    });
  }
  document.addEventListener('click', function(){ setTimeout(kur, 80); setTimeout(kur, 400); });
})();
