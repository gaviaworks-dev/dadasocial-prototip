/* Dada Mentor · Kullanıcılar ve Yetki (yalnız Süper Admin)
   - Kişi × modül matrisi: hücre → seviye menüsü → kalıcı + denetim izi
   - Kullanıcı davet et (e-posta doğrulamalı), düzenle, pasifleştir / etkinleştir, onay e-postasını yeniden gönder
   Kural: Süper Admin bütün modülleri yönetir; kendi seviyesinin üstünde yetki verilemez; pasif kullanıcı panele giremez. */
(function(){
  var M = window.MENTOR, T = window.MT; if(!M || !T) return;
  var V = T.V, esc, I, bildir, SEV;
  var menu = null, hedef = null;
  function kisi(id){ return M.personel.filter(function(p){ return p.id === id; })[0]; }
  function pDegis(p, ek){ var d = (V.kullanici.degis = V.kullanici.degis || {}); d[p.id] = d[p.id] || {}; for(var k in ek){ d[p.id][k] = ek[k]; p[k] = ek[k]; } T.sakla(); }
  function yetkiYaz(p, mid, sev){ var y = (V.kullanici.yetki = V.kullanici.yetki || {}); y[p.id] = y[p.id] || {}; y[p.id][mid] = sev; p.yetki[mid] = sev; T.sakla(); }
  function ciz(){
    var bas = M.moduller.map(function(m){ return '<th class="mt-mat-bas" title="' + esc(m.ad) + '"><span class="mt-tile k-sm">' + I(m.ikon) + '</span><span>' + esc(m.ad.replace('Dada ', '')) + '</span></th>'; }).join('');
    var rows = M.personel.map(function(p){
      var dog = p.dogrulama === 'bekliyor' ? ['wait', 'E-posta bekliyor'] : ['ok', 'Onaylandı'];
      return '<tr' + (p.aktif === false ? ' class="is-pasif-satir"' : '') + '><td class="kb-ana"><div class="rcp-cell"><span class="kb-ava k-sm">' + esc(p.bh) + '</span><div class="rcp-id"><div class="rcp-name">' + esc(p.ad) + (p.aktif === false ? ' <span class="pstat off">Pasif</span>' : '') + '</div><div class="rcp-by">' + esc(p.unvan) + ' · ' + esc(p.eposta) + '</div></div></div></td>'
        + '<td class="kb-gizle-m"><span class="pstat ' + dog[0] + '">' + dog[1] + '</span>' + (p.fa ? '' : ' <span class="etk warm">2FA yok</span>') + '</td>'
        + M.moduller.map(function(m){ var s = p.yetki[m.id] || 'yok'; return '<td><button type="button" class="mt-sev s-' + s + '" data-mt-sev="' + s + '" data-kisi="' + p.id + '" data-mod="' + m.id + '"' + (p.admin ? ' disabled title="Süper Admin bütün modülleri yönetir"' : '') + '>' + SEV[s] + '</button></td>'; }).join('')
        + '<td><div class="row-acts">' + (p.admin ? '' : '<button type="button" class="ia-btn" data-ky="duzenle" data-id="' + p.id + '" aria-label="Düzenle" title="Düzenle">' + I('fa-solid fa-pen') + '</button>'
          + (p.dogrulama === 'bekliyor' ? '<button type="button" class="ia-btn" data-ky="tekrar" data-id="' + p.id + '" aria-label="Onay e-postasını yeniden gönder" title="Onay e-postasını yeniden gönder">' + I('fa-solid fa-envelope') + '</button>' : '')
          + '<button type="button" class="ia-btn' + (p.aktif === false ? '' : ' danger') + '" data-ky="aktif" data-id="' + p.id + '" aria-label="' + (p.aktif === false ? 'Etkinleştir' : 'Pasifleştir') + '" title="' + (p.aktif === false ? 'Etkinleştir' : 'Pasifleştir') + '">' + I(p.aktif === false ? 'fa-solid fa-user-check' : 'fa-solid fa-user-slash') + '</button>') + '</div></td></tr>';
    }).join('');
    document.getElementById('kyMatris').innerHTML = '<thead><tr><th class="kb-ana">Kişi</th><th class="kb-gizle-m">Doğrulama</th>' + bas + '<th><span class="sr-only">İşlemler</span></th></tr></thead><tbody>' + rows + '</tbody>';
    document.getElementById('kyLejant').innerHTML = M.seviye.map(function(s){ return '<li><span class="mt-sev s-' + s[0] + '">' + s[1] + '</span><span>' + M.seviye_ack[s[0]] + '</span></li>'; }).join('');
  }
  function form(p){
    var sev = M.seviye.map(function(s){ return [s[0], s[1]]; });
    T.ac(p ? p.ad : 'Kullanıcı Davet Et', p ? 'Kullanıcıyı düzenle · ' + esc(p.eposta) : 'E-postasını onaylamadan panele giremez · ilk girişte 2FA kurar',
      '<div class="kb-fs"><div class="kb-fs-tt">Kişi</div>' + T.alan('kyAd', 'Ad soyad', p ? p.ad : '', { zorunlu: 1 }) + (p ? '' : T.alan('kyEp', 'E-posta', '', { zorunlu: 1, tip: 'email', yer: 'ad.soyad@…' })) + T.alan('kyUn', 'Unvan', p ? p.unvan : '', { yer: 'Örn. Sosyal Medya Uzmanı' }) + '</div>'
      + '<div class="kb-fs"><div class="kb-fs-tt">Modül erişimi</div><p class="fhint">Her modül ayrı yetkilendirilir. En az bir modülde erişim verin.</p>'
      + M.moduller.map(function(m){ return '<div class="toggle-row mt-ky-mod"><span><span class="mt-tile k-sm">' + I(m.ikon) + '</span> ' + esc(m.ad) + '</span>' + T.secimHtml('kyS_' + m.id, 'Yetki', sev, p ? (p.yetki[m.id] || 'yok') : 'yok') + '</div>'; }).join('') + '</div>',
      '<button type="button" class="btn btn-acc btn-sm" data-ky="kaydet"' + (p ? ' data-id="' + p.id + '"' : '') + '>' + I(p ? 'fa-solid fa-floppy-disk' : 'fa-solid fa-paper-plane') + (p ? 'Kaydet' : 'Davet Gönder') + '</button>');
  }
  function kaydet(id){
    var ad = T.deger('kyAd'), un = T.deger('kyUn') || 'Editör', p = id ? kisi(id) : null;
    if(!ad || ad.split(/\s+/).length < 2) return T.hata('kyAd', 'Ad ve soyad yazın');
    if(!p){ var ep0 = T.deger('kyEp'); if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(ep0)) return T.hata('kyEp', 'Geçerli bir e-posta yazın'); }
    var yt = {}; M.moduller.forEach(function(m){ yt[m.id] = T.deger('kyS_' + m.id) || 'yok'; });
    if(!Object.keys(yt).some(function(k){ return yt[k] !== 'yok'; })) return bildir('En az bir modülde erişim verin', 'hata');
    if(p){ var once = M.moduller.filter(function(m){ return p.yetki[m.id] !== 'yok'; }).length + ' modül';
      pDegis(p, { ad: ad, unvan: un, bh: ad.split(/\s+/).map(function(w){ return w[0]; }).slice(0, 2).join('').toLocaleUpperCase('tr') }); Object.keys(yt).forEach(function(k){ yetkiYaz(p, k, yt[k]); });
      T.iz('Kullanıcı güncellendi (e-posta kodlu)', ad, once, Object.keys(yt).filter(function(k){ return yt[k] !== 'yok'; }).length + ' modül', '*'); T.kapat(); ciz(); bildir(ad + ' güncellendi; yetkiler bir sonraki girişinde geçerli'); return; }
    var ep = T.deger('kyEp');
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(ep)) return T.hata('kyEp', 'Geçerli bir e-posta yazın');
    if(M.personel.some(function(x){ return x.eposta.toLowerCase() === ep.toLowerCase(); })) return T.hata('kyEp', 'Bu e-postayla bir kullanıcı zaten var');
    var y = { id: T.yeniId('u'), ad: ad, bh: ad.split(/\s+/).map(function(w){ return w[0]; }).slice(0, 2).join('').toLocaleUpperCase('tr'), unvan: un, eposta: ep, yetki: yt, dogrulama: 'bekliyor', fa: false, aktif: true };
    (V.kullanici.ekle = V.kullanici.ekle || []).push(y); M.personel.push(y); T.sakla();
    T.iz('Kullanıcı davet edildi', ad + ' · ' + ep, '—', 'E-posta bekliyor', '*'); T.kapat(); ciz(); bildir('Davet ve onay e-postası ' + ep + ' adresine gönderildi');
  }
  document.addEventListener('click', function(e){
    var s = e.target.closest('[data-ky]');
    if(s){ var k = s.getAttribute('data-ky'), p = kisi(s.getAttribute('data-id'));
      if(k === 'davet') form(null); if(k === 'duzenle') form(p); if(k === 'kaydet') kaydet(s.getAttribute('data-id'));
      if(k === 'tekrar'){ T.iz('Onay e-postası yeniden gönderildi', p.ad + ' · ' + p.eposta, 'E-posta bekliyor', 'Yeniden gönderildi', '*'); bildir('Onay e-postası ' + p.eposta + ' adresine yeniden gönderildi'); }
      if(k === 'aktif'){ var yeni = p.aktif === false; pDegis(p, { aktif: yeni }); T.iz(yeni ? 'Kullanıcı etkinleştirildi' : 'Kullanıcı pasifleştirildi', p.ad, yeni ? 'Pasif' : 'Etkin', yeni ? 'Etkin' : 'Pasif', '*'); ciz();
        bildir(yeni ? p.ad + ' yeniden panele girebilir' : p.ad + ' pasifleştirildi: oturumları kapatıldı, panele giremez', null, function(){ pDegis(p, { aktif: !yeni }); ciz(); }); }
      return; }
    var c = e.target.closest('[data-mt-sev]');
    if(c && menu && !c.disabled){ e.stopPropagation(); hedef = c; var r = c.getBoundingClientRect(); menu.style.position = 'fixed'; menu.style.top = Math.min(r.bottom + 6, window.innerHeight - 330) + 'px'; menu.style.left = Math.max(8, Math.min(r.left, window.innerWidth - 300)) + 'px'; menu.classList.add('open'); return; }
    var sv = e.target.closest('[data-sev-sec]');
    if(sv && hedef){ var yeniS = sv.getAttribute('data-sev-sec'), eski = hedef.getAttribute('data-mt-sev'), pk = kisi(hedef.getAttribute('data-kisi')), mid = hedef.getAttribute('data-mod'); menu.classList.remove('open');
      if(yeniS === eski) return;
      yetkiYaz(pk, mid, yeniS); T.iz('Modül yetkisi değişti (e-posta kodlu)', pk.ad + ' · ' + T.MOD[mid].ad, SEV[eski], SEV[yeniS], '*'); ciz();
      bildir(pk.ad + ' · ' + T.MOD[mid].ad + ': ' + SEV[eski] + ' → ' + SEV[yeniS] + ' · denetim izine yazıldı', null, function(){ yetkiYaz(pk, mid, eski); ciz(); }); return; }
    if(menu && !e.target.closest('.mt-sev-menu')) menu.classList.remove('open');
  });
  function bas(){
    esc = T.esc; I = T.I; bildir = T.bildir; SEV = T.SEV;
    if(!T.kisi.admin){ document.getElementById('icerik').innerHTML = '<div class="pnl-empty"><div class="pe-ico">' + I('fa-solid fa-lock') + '</div><h2>Bu ekranı yalnız Süper Admin görür</h2><p>Modül yetkileri yöneticiler tarafından verilir. Bir modüle erişim için yöneticinize başvurun.</p></div>'; return; }
    menu = document.createElement('div'); menu.className = 'pnl-menu mt-sev-menu'; menu.setAttribute('role', 'menu');
    menu.innerHTML = M.seviye.map(function(s){ return '<button type="button" role="menuitem" data-sev-sec="' + s[0] + '"><span class="mt-sev s-' + s[0] + '">' + s[1] + '</span><small>' + M.seviye_ack[s[0]] + '</small></button>'; }).join('');
    document.body.appendChild(menu); ciz();
  }
  if(document.readyState === 'complete') setTimeout(bas, 10); else window.addEventListener('load', function(){ setTimeout(bas, 10); });
})();
