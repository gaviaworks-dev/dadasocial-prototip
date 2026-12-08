/* Dada Mentor v2 · Kural Kitabı verisi.
   Kaynak: "Dada Gastro — Sosyal Medya İçerik Durumları" (5 Aralık 2026, 27 sayfa). Backend bu dosyadaki yapıyı esas alır:
   SINIR = makinenin denetleyeceği sayısal kurallar; GRUP = ekranda gösterilen kuralların tamamı.
   d (durum): 'denetim' = Gönderi ekranındaki canlı denetim bakıyor · 'veri' = panelde veri olarak var · 'yok' = panelde henüz karşılığı yok */
(function(){
  var SINIR = {
    x:         { ad: 'X',         metin: 280,   hedef: [150, 200], hashtag: [3, 4], emoji: [0, 1], link: false, etiket: true },
    nsosyal:   { ad: 'NSosyal',   metin: 280,   hedef: [150, 220], hashtag: [2, 3], emoji: [0, 2], link: true,  etiket: true },
    instagram: { ad: 'Instagram', metin: 2200,  hedef: [70, 150],  hashtag: [3, 5], emoji: [1, 3], link: false, etiket: true },
    facebook:  { ad: 'Facebook',  metin: 63206, hedef: [40, 80],   hashtag: [0, 2], emoji: [1, 2], link: true,  etiket: true },
    telegram:  { ad: 'Telegram',  metin: 1024,  hedef: null,       hashtag: [0, 1], emoji: [2, 4], link: true,  etiket: false },
    linkedin:  { ad: 'LinkedIn',  metin: 3000,  hedef: [600, 1200], hashtag: [3, 3], emoji: [0, 1], link: true, etiket: true },
    youtube:   { ad: 'YouTube',   metin: 5000,  hedef: null,       hashtag: [3, 3], emoji: [0, 2], link: true,  etiket: true, baslik: 100 },
    pinterest: { ad: 'Pinterest', metin: 500,   hedef: null,       hashtag: [0, 0], emoji: [0, 0], link: true,  etiket: false, baslik: 100 }
  };
  var YASAK = {
    saglik: ['zayıflatır', 'yağ yakar', 'tedavi eder', 'iyileştirir', 'detoks', 'mucize', 'günahsız'],
    ai: ['robot', 'algoritma', 'mükemmel sonuç'],
    abarti: ['şok olacaksın', 'dünyanın en iyi', 'hemen şimdi'],
    etiket: ['#food', '#yummy']
  };
  function T(ad, bas, sat, d, not){ return { tur: 'tablo', ad: ad, bas: bas, sat: sat, d: d || 'veri', not: not || '' }; }
  function L(ad, sat, d, not){ return { tur: 'liste', ad: ad, sat: sat, d: d || 'veri', not: not || '' }; }
  var KK = ['Konu', 'Kural'];

  var GRUP = [
  { id: 'karar', ad: 'Kararlar ve Plan', ikon: 'fa-solid fa-flag', blok: [
    L('Kararlar', [
      'Ana mesaj: "AI mutfak asistanı". Dada Gastro tarif sitesi olarak değil, yapay zekâ destekli mutfak asistanı olarak anlatılır.',
      '42 durumun hepsi onaylı: 22 ana (11 içerik, 9 uygulama, 2 kurumsal) + 20 tamamlayıcı. Ayrım yalnızca yayın sıklığında.',
      '8 mecra: Instagram, Facebook, X, Telegram, LinkedIn, YouTube, Pinterest, NSosyal.',
      'Instagram: haftada 13 akış gönderisi + her gün story. Tabaktan Tarife ve Mutfak Asistanı haftada 1, Dolapta Ne Var haftada 2, Bebek ve Çocuk Tarifi haftada 1, Besin Değeri ayda 2.',
      'X\'te link verilmez; yalnızca bilgilendirme ve marka bilinirliği. Ücretsiz hesap, 280 karakter, hashtag ağırlıklı.',
      'Kardeş markalarla ortak gönderi ayda 2 kez.',
      'Uygulama özellikleri ayrı durumlardır; üst etiket özelliğin adını taşır.',
      'Saatler Türkiye saatidir ve başlangıç planıdır; ilk 4 haftanın istatistiklerine göre her mecrada güncellenir.',
      'Her mecra aynı durumdan beslenir ama metin her mecranın diliyle yeniden yazılır; kopyala-yapıştır yayın yapılmaz.',
      'Örnek metinlerdeki sayılar (gram, kalori, tarif adedi) yayın öncesi arşivden doğrulanır.'
    ], 'veri'),
    T('Instagram haftalık ızgara', ['Gün', '12:00 akış gönderisi', 'İkinci gönderi', 'Story'], [
      ['Pazartesi', 'Haftalık Plan · Pro (karusel)', '20:30 Reels: Tabaktan Tarife', '09:30 Mutfak Terimi / Ölçü Çevirici · 17:00 Bugün Ne Pişirsem?'],
      ['Salı', 'Hf1 ve Hf3 Mutfak Sırrı · Hf2 Bunu Yapma · Hf4 Doğru mu?', '20:30 Reels: Mutfak Asistanı', '17:00 Bugün Ne Pişirsem? · 21:00 Hangisi?'],
      ['Çarşamba', 'Hf1 ve Hf3 Adım Adım Tarif · Hf2 3 Malzemeyle · Hf4 Ekonomik Sofra (karusel)', '15:00 Bebek ve Çocuk Tarifi', '09:30 Yoksa Bunu Kullan · 17:00 Bugün Ne Pişirsem?'],
      ['Perşembe', 'Hf1 ve Hf3 Besin Değeri · Hf2 Püf Noktası · Hf4 Yaşam Modu', '18:00 Reels: Dolapta Ne Var', '17:00 Bugün Ne Pişirsem? · 21:00 Hangisi?'],
      ['Cuma', 'Hf1 ve Hf3 Şefin Tarifi · Hf2 Yöresel Lezzet · Hf4 Sıfır İsraf', '20:30 Uygulama: Kilerim / Alışveriş Listesi / Yemek Modu / Mutfak Defteri', '09:30 Mutfak Terimi · 17:00 Bugün Ne Pişirsem?'],
      ['Cumartesi', '11:00 karusel: Hf1 Ayın Sebze ve Meyvesi · Hf2 Menü Kurma · Hf3 Malzeme Kartı · Hf4 Sofra Kurma', '18:00 Dolapta Ne Var (hafta sonu dolabı, 4:5 gönderi)', '14:00 Sizden Gelenler · 17:00 Bugün Ne Pişirsem?'],
      ['Pazar', '2. ve 4. Pazar 12:00 Ortak Gönderi', '20:00 Reels: Hf1 ve Hf3 Tarif videosu · Hf2 15 Dakikada · Hf4 Şefin Tekniği', '17:00 Bugün Ne Pişirsem? · 19:00 Haftanın En Çok Kaydedilenleri']
    ], 'yok', 'Hf = ayın haftası. Ayın 5. haftasında dönüşümlü slotlara o ay en çok kaydedilen gönderinin yeni bir versiyonu girer. Yayın Akışı ekranı henüz bu ızgaraya bağlı değil.'),
    L('Saat çıkış noktası', ['Hafta içi 11:00–13:00 öğle ve 19:00–22:00 akşam aralığı.', 'Yemek kitlesi için 17:00–18:00 akşam yemeği kararı aralığı.', '42 durumun gün, saat ve mecra dökümü Kaynak Kuralları ekranındadır.'], 'veri')
  ]},

  { id: 'mecra', ad: 'Mecralar', ikon: 'fa-solid fa-share-nodes', blok: [
    T('Instagram', KK, [
      ['Rol', 'Ana vitrin; keşfet, kaydetme ve paylaşma burada kazanılır'],
      ['Akış gönderisi', '1080 × 1350 px (4:5)'],
      ['Karusel', '1080 × 1350 px; tüm slaytlar aynı oranda, 5–8 slayt'],
      ['Reels ve story', '1080 × 1920 px (9:16); Reels 15–60 sn, kapak 1080 × 1920'],
      ['Güvenli alan', 'Profil ızgarası gönderiyi 3:4 kırpar: yazı ve logo ortadaki 1012 px genişlikte kalır. Reels ve story\'de üst 250 px ile alt 340 px\'e yazı konmaz'],
      ['Metin sınırı', '2.200 karakter; hedef 70–150 karakter'],
      ['Yazım', '1. satır kanca. 2–3. satır: 1 cümle özet + 1 püf. Son satır tek çağrı. Malzeme listesi açıklamaya değil karusele yazılır'],
      ['Hashtag', 'Sonda 3–5 (gönderi başına sınır 5): #dadagastro her zaman + konu etiketleri'],
      ['Emoji', '1–3, satır başında işaret olarak; görsel manşette yok'],
      ['Link', 'Açıklamaya link yazılmaz: "Tarif profildeki bağlantıda" + story link çıkartması'],
      ['Etkileşim', 'Tek çağrı: Kaydet / Arkadaşına gönder / Yorumda yaz. Story\'de anket ve soru çıkartması. İlk 60 dakikada tüm yorumlara cevap'],
      ['Sıklık', 'Haftada 13 akış gönderisi + her gün 2–4 story'],
      ['Saat', '12:00 akış; 15:00 Bebek ve Çocuk; 17:00 story; 18:00 ve 20:30 Reels; hafta sonu 11:00 ve 18:00']
    ], 'denetim', 'Örnek: "Tek tava, on beş dakika. Akşam yemeğinin en hızlı yanı bu. / Mantarı kalabalık etme, iki seferde mühürle; tereyağını en sonda ekle. / 📌 Tarifi kaydet, akşam lazım olacak. / #dadagastro #pratiktarifler #mantarsote"'),
    T('Facebook', KK, [
      ['Rol', '35+ kitle; aile sofrası, paylaşım ve tarif linki trafiği'],
      ['Görsel', 'Akış 1080 × 1350 px (Instagram\'la aynı dosya); link gönderisi 1200 × 630 px'],
      ['Reels ve story', '1080 × 1920 px'],
      ['Metin sınırı', '63.206 karakter; hedef 40–80 karakter'],
      ['Yazım', 'Samimi, aile sofrası dili; 1–2 cümle + soru. Tarif linki doğrudan metne'],
      ['Hashtag', '0–2'], ['Emoji', '1–2'],
      ['Etkileşim', '"Sizin evde nasıl yapılır?" tipi soru; paylaşmaya davet; yorumlara aynı gün cevap'],
      ['Sıklık', 'Günde 2–3: Instagram akışının uyarlaması + tarif link gönderisi; Reels\'ler Instagram\'la aynı saatte'],
      ['Saat', 'Instagram\'dan 1 saat sonra (13:00 / 15:30); 19:30 link gönderisi']
    ], 'denetim', 'Örnek: "15 dakikada tereyağlı mantar sote. Sizin evde mantar hangi yemeğin yanında gelir? Tarif: dadagastro.com/tarif/tereyagli-mantar-sote"'),
    T('X', KK, [
      ['Rol', 'Yalnızca bilgilendirme ve marka bilinirliği; trafik hedefi yok'],
      ['Hesap', 'Ücretsiz hesap: gönderi başına en fazla 280 karakter, video en fazla 2 dk 20 sn'],
      ['Görsel', 'Her gönderide görsel: 1080 × 1350 px (4:5) ya da 1600 × 900 px (16:9)'],
      ['Video', '1080 × 1920 px, 15–60 sn (Reels\'in kesiti)'],
      ['Metin bütçesi', 'Toplam en fazla 280: metin 150–200 karakter + hashtag\'ler 50–80 karakter'],
      ['Yazım', '1 cümle kanca + 1 cümle bilgi. Tarif adı ve süresi metinde geçer. Uygulamaya yönlendirme link yerine adla: "Dada Gastro\'da Tabaktan Tarife". Adım Adım Tarif 4–6 gönderilik dizi, her gönderi 280 içinde'],
      ['Link', 'Hiçbir X gönderisinde link yok; profil açıklamasındaki tek link yeterli'],
      ['Hashtag', '3–4, sonda: #dadagastro + durum etiketi + yemek ya da özellik adı + uygunsa gündem etiketi. Türkçe karakterli, küçük harf'],
      ['Emoji', '0–1; karakter bütçesinden yer yemesin'],
      ['Kısaltma', '"dakika" yerine "dk", "ve" yerine virgül; dolgu kelime yok ("aslında", "gerçekten", "çok")'],
      ['Etkileşim', 'Hangisi? için yerel anket; yanıtlara ve alıntılara aynı gün cevap; gündem etiketine yalnızca konu gerçekten uyuyorsa bağlanılır'],
      ['Sıklık', 'Günde 4'],
      ['Saat', '09:00 bilgi, 12:30 günün tarifi, 17:00 Bugün Ne Pişirsem?, 18:00 / 20:30 Reels kesiti ya da 21:00 anket']
    ], 'denetim', 'Örnek: "Mantarı tavaya kalabalık atarsan suyunu salıp haşlanır. İki seferde mühürle, tereyağı en sonda. #dadagastro #mutfaksırları #mantarsote #pratiktarifler"'),
    T('Telegram', KK, [
      ['Rol', 'Sadık kitle kanalı; her gün gelen menü servisi gibi'],
      ['Görsel', '1080 × 1350 px; Adım Adım Tarif için albüm (en fazla 10 görsel)'],
      ['Video', '1080 × 1920 px'],
      ['Metin sınırı', 'Görselli gönderi açıklaması 1.024 karakter (Premium hesapta 4.096); yalnız metin mesajı 4.096 karakter'],
      ['Yazım', 'Kalın başlık satırı; 2–3 kısa satır; malzemeler madde işaretiyle; en altta tek link. Ton: sabah "günaydın", akşam "bu akşam ne var?"'],
      ['Hashtag', 'Yok; kanal içi arama için en fazla 1 durum etiketi (#tarif)'],
      ['Emoji', '2–4, madde işareti olarak'],
      ['Etkileşim', 'Yerel anket (Bugün Ne Pişirsem?, Hangisi?), tepki emojileri, bağlı tartışma grubunda yorum'],
      ['Sıklık', 'Günde 3–4'],
      ['Saat', '08:30 bilgi, 15:00 Bebek ve Çocuk (Çar), 17:00 Bugün Ne Pişirsem? anketi + 3 tarif linki, 20:30 günün öne çıkanı. 22:00–08:00 arası gönderi yok']
    ], 'denetim', 'Örnek: "**Bu akşam ne var?** 🍽 • Hızlı: Tereyağlı mantar sote (15 dk) • Ekonomik: Fasulye pilaki (70 dk) • Özel: Fırında köz sebze (45 dk) / Ankete oy ver, en çok seçileni yarın adım adım paylaşalım."'),
    T('LinkedIn', KK, [
      ['Rol', 'Kurumsal yüz: FoodTech, AI mutfak asistanı, ürün haberleri, iş birlikleri, ekip'],
      ['Görsel', '1080 × 1350 px ya da 1200 × 627 px'],
      ['Belge karusel', 'PDF, sayfa başına 1080 × 1350 px; Instagram karuselinin kurumsal versiyonu'],
      ['Metin sınırı', '3.000 karakter; hedef 600–1.200 karakter'],
      ['Yazım', 'İlk 2 satırda haber ya da rakam; kısa paragraflar; ürünün çözdüğü sorun (israf, plan, zaman). Tarif dili değil şirket dili, "biz" diliyle'],
      ['Hashtag', '3: #dadagastro #foodtech + 1 konu'], ['Emoji', '0–1'], ['Link', 'Metnin sonunda'],
      ['Durumlar', 'Duyuru, Ayın Özeti, Mutfak Asistanı, Kilerim, Sıfır İsraf, Haftalık Plan · Pro, Şefin Tarifi (iş birliği açısından), Ortak Gönderi'],
      ['Etkileşim', 'Sektöre soru; paylaşımlarda ekip ve şefleri etiketleme'],
      ['Sıklık', 'Haftada 2'], ['Saat', 'Salı ve Perşembe 09:30; Duyuru 10:00']
    ], 'denetim', 'Örnek: "Evlerde alınan gıdanın bir kısmı son kullanma tarihi geçtiği için çöpe gidiyor. Dada Gastro\'nun Kilerim özelliği, fişi okutunca ürünleri ve tarihlerini kilere ekliyor… Mutfakta israfı azaltmak için teknolojiyi nasıl kullanıyorsunuz? #dadagastro #foodtech #sıfırisraf"'),
    T('YouTube', KK, [
      ['Rol', 'Aramayla bulunan kalıcı video arşivi'],
      ['Shorts', '1080 × 1920 px, en fazla 3 dakika; hedef 30–60 sn'],
      ['Uzun video', '1920 × 1080 px; kapak 1280 × 720 px'],
      ['Metin sınırı', 'Başlık 100 karakter; açıklama 5.000 karakter'],
      ['Yazım', 'Başlık: tarif adı + fayda + marka ("15 Dakikada Tereyağlı Mantar Sote | Dada Gastro"). Açıklama: ilk 2 satır özet + uygulama linki; sonra malzemeler, adımlar; uzun videoda bölüm zamanları'],
      ['Hashtag', '3, açıklamanın sonunda'], ['Emoji', 'Başlıkta yok; açıklamada 0–2'],
      ['Etkileşim', 'Sabit yorumda soru; Shorts\'tan ilgili uzun videoya bağlantı'],
      ['Durumlar', 'Tüm Reels\'ler (Tabaktan Tarife, Mutfak Asistanı, Dolapta Ne Var, Tarif videosu, 15 Dakikada, Şefin Tekniği), Mutfağa Giriş Dersi'],
      ['Sıklık', 'Shorts haftada 4 (Instagram Reels\'le aynı gün); uzun video 2 haftada 1'],
      ['Saat', 'Shorts Instagram Reels\'le aynı saatte (Pzt ve Salı 20:30, Per 18:00, Pazar 20:00); uzun video Pazar 11:00']
    ], 'yok', 'Gönderi ekranında YouTube mecrası henüz yok.'),
    T('Pinterest', KK, [
      ['Rol', 'Siteye kalıcı trafik; tarif arşivinin arama vitrini'],
      ['Pin', '1000 × 1500 px (2:3); üstte fotoğraf, altta kiremit ya da beyaz bantta manşet'],
      ['Video pin', '1080 × 1920 px'],
      ['Metin sınırı', 'Başlık 100 karakter; açıklama 500 karakter'],
      ['Yazım', 'Başlık arama dilinde: "Fırında Köz Sebze Tarifi – Kolay, 45 Dakika". Açıklama 2 cümle; 3–5 anahtar kelime cümlenin içinde doğal geçer'],
      ['Hashtag', 'Yok'], ['Emoji', 'Yok'],
      ['Link', 'Her pin sitedeki tarif ya da kategori sayfasına gider'],
      ['Pin türleri', 'Tarif pini, adım adım uzun pin, liste pini (ör. 10 pratik akşam yemeği), bilgi pini (ölçü, mevsim, ikame, besin değeri)'],
      ['Panolar', 'Sitedeki kategorilerle aynı: Ana Yemek, Zeytinyağlı, Çorba, Tatlı, 15 Dakikada, Ekonomik Sofra, Yaşam Modu, Bebek ve Çocuk, Yöresel Lezzetler, Mutfak Bilgisi'],
      ['Durumlar', 'Tüm tarifler + tablolarda "Pinterest pini" yazan durumlar + Besin Değeri'],
      ['Üretim', 'Arşivden otomatik: panel tarif seçer, şablon pini üretir, onayla yayınlanır'],
      ['Sıklık', 'Günde 5 pin'], ['Saat', '11:00, 14:00, 17:00, 20:30, 22:00; hafta sonu aynı tempo']
    ], 'yok', 'Gönderi ekranında Pinterest mecrası ve otomatik pin üretimi henüz yok.'),
    T('NSosyal', KK, [
      ['Rol', 'Yerli platform; metin akışı, görsel-video-GIF için Medya Modu ve hikâye özelliği var. Yerel ve yöresel lezzet en güçlü içerik'],
      ['Metin', 'En fazla 280 karakter (X metniyle aynı bütçe); hedef 150–220'],
      ['Görsel', 'Akış ve Medya Modu: 1080 × 1350 px (4:5); yatay gerekirse 1600 × 900 px'],
      ['Hikâye', '1080 × 1920 px (9:16); üst ve alt 250 px\'e yazı konmaz'],
      ['Video', '1080 × 1920 px, 15–60 sn (Reels\'in kopyası)'],
      ['Dosya', 'Görsel JPEG (kalite %80–90) ya da yazı ağırlıklıysa PNG; renk profili sRGB'],
      ['Yazım', 'X metninin uyarlaması, bir tutam daha samimi; yöre ve şehir adı geçer'],
      ['Hashtag', '2–3'], ['Emoji', '0–2'], ['Link', 'Sonda, siteye (X\'ten farklı olarak link verilir)'],
      ['Durumlar', 'Tarif, Mutfak Sırrı, Yöresel Lezzet, Doğru mu?, Hangisi?, uygulama Reels\'leri'],
      ['Sıklık', 'Günde 3'], ['Saat', '09:00, 12:30, 20:30']
    ], 'yok', 'NSosyal\'in gönderi ve medya sınırları resmi olarak yayımlanmadı; bunlar her sürümde çalışacak güvenli değerlerdir. Gönderi ekranında NSosyal mecrası henüz yok.')
  ]},

  { id: 'yazim', ad: 'Yazım', ikon: 'fa-solid fa-pen-nib', blok: [
    T('Marka sesi', ['Özellik', 'Böyle', 'Böyle değil'], [
      ['Samimi', 'Tavayı iyice kızdır.', 'Tavanın yeterince ısıtılması gerekmektedir.'],
      ['Kısa', 'Mantarı kalabalık etme.', 'Mantarları tavaya koyarken çok fazla üst üste gelmemesine dikkat etmelisiniz.'],
      ['Emin ama öğretmen değil', 'Tereyağı en sonda, yanmasın.', 'Tereyağını en başta koymanız büyük bir hatadır!'],
      ['Somut', '15 dk, 4 kişilik, 2 su bardağı', 'Kısa sürede, kalabalık sofraya, biraz un'],
      ['Sıcak', 'Bu akşam sofrada kim var?', 'Hemen şimdi tarifi kaydedin!!!'],
      ['Teknoloji, sade dille', 'AI mutfak asistanın dolabındakine göre tarif önerir.', 'Gelişmiş yapay zekâ algoritmamız kişiselleştirilmiş çözümler sunar.']
    ], 'veri', 'Tek ses: mutfağı bilen, kısa konuşan bir arkadaş ve onun yanındaki AI mutfak asistanı. Hitap: tüketici mecralarında "sen"; LinkedIn\'de "biz" (marka) ve "siz" (okur).'),
    T('Marka ve ürün adları', ['Ad', 'Doğru yazım', 'Yanlış yazım'], [
      ['Marka', 'Dada Gastro', 'DadaGastro, dada gastro, DADA GASTRO (metin içinde)'],
      ['Site', 'dadagastro.com', 'DadaGastro.com, www.dadagastro.com'],
      ['Konumlandırma', 'AI mutfak asistanı', 'yapay zekâ tarif uygulaması, tarif sitesi'],
      ['Özellikler', 'Mutfak Asistanı, Tabaktan Tarife, Dolapta Ne Var, Kilerim, Alışveriş Listesi, Yemek Modu, Menü Kurma, Çok Tarifli Pişirme, Haftalık Plan · Pro, Mutfak Defteri', 'tabaktan tarife, Dolapta ne var?, kilerim'],
      ['Ekosistem', 'Dada Mentor, Dada Diet, Dada Fit, Dada Gourmet, Gastro Kids', 'DadaDiet, Dada fit'],
      ['Ekler', 'Dada Gastro\'nun, Kilerim\'de, Tabaktan Tarife\'yle (kesme işaretiyle)', 'Dada Gastronun, Kilerimde']
    ], 'denetim'),
    T('Görsel üzerindeki metin', ['Alan', 'Kural', 'Örnek'], [
      ['Üst etiket', 'Durum ya da özellik adı, büyük harf, 1–3 kelime', 'DOLAPTA NE VAR'],
      ['Manşet', 'Büyük harf, 2 kısa cümle, cümle başına en fazla 4 kelime, nokta ile biter; ilk cümle durum, ikinci cümle eylem', 'EKSİĞİ GÖR. ÖYLE ÇIK.'],
      ['Alt metin', '2 satır, satır başına en fazla 60 karakter; 1. satır ne, 2. satır neden', 'Dolapta olanları seç. / Eksikleri alışverişine taşı.'],
      ['Bilgi kartları', '3–4 kart, her kartta başlık (en fazla 2 kelime) + açıklama (en fazla 4 kelime)', 'EVDE OLAN · Malzemelerini seç'],
      ['Rozetler', 'Süre, porsiyon, zorluk, malzeme; büyük harf, rakamla', '15 DK · 2 KİŞİ · KOLAY'],
      ['Çağrı satırı', 'Tek fiil cümlesi, noktayla, kalın', 'Malzemelerini seç.'],
      ['Alt bilgi', 'Sol: durum adı (büyük harf), sağ: dadagastro.com', 'TARİFLER · dadagastro.com'],
      ['Yasak', 'Görselde emoji, hashtag, fiyat, link adresi (dadagastro.com hariç), 3 satırdan uzun alt metin', '—']
    ], 'yok', 'Kalıp alanları formda ayrı ayrı yok; bu sınırlar henüz denetlenmiyor.'),
    T('Açıklama iskeleti', ['Mecra', 'İskelet', 'Uzunluk'], [
      ['Instagram', 'Kanca → özet + püf → çağrı → boş satır → 3–5 hashtag', '70–150 karakter + hashtag'],
      ['Facebook', 'Tek cümle bilgi → soru → link', '40–80 karakter + link'],
      ['X', 'Kanca → bilgi → 3–4 hashtag; link yok', 'Toplam en fazla 280'],
      ['Telegram', 'Kalın başlık → 2–3 madde → çağrı → link', 'En fazla 1.024 (görselli)'],
      ['LinkedIn', 'Haber ya da rakam → sorun → çözüm → sektöre soru → 3 hashtag', '600–1.200 karakter'],
      ['YouTube', 'Başlık (ad + fayda + marka) → 2 satır özet + link → malzemeler → adımlar → 3 hashtag', 'Başlık en fazla 100'],
      ['Pinterest', 'Arama başlığı → 2 cümle açıklama, anahtar kelimeler cümle içinde', 'Başlık 100, açıklama 500'],
      ['NSosyal', 'Kanca → bilgi → link → 2–3 hashtag', 'En fazla 280']
    ], 'denetim', 'AI üretim talimatının mecra bölümü bu iskeletlerden kurulur.'),
    T('Dil ve noktalama', KK, [
      ['Yazım', 'TDK\'ye göre; ç ğ ı İ ö ş ü eksiksiz, hashtag\'ler dahil'],
      ['Ekler', '"de/da", "ki" ve "mi" ayrı yazılır: "Sen de dene." "Hazır mısın?"'],
      ['Büyük harf', 'Manşette i → İ (EDİTÖR, SOFRA); metin içinde büyük harfle vurgu yapılmaz'],
      ['Ünlem', 'Mesaj başına en fazla 1; üç nokta (…) kullanılmaz'],
      ['Sayılar', 'Rakamla ve birimle arasında boşluk: 15 dk, 200 g, 4 kişilik, 180 °C'],
      ['Saat ve tarih', '18:00; 5 Aralık; "bugün", "bu akşam" tercih edilir'],
      ['Kesir', '½ su bardağı, 1 ½ yemek kaşığı'],
      ['Tarif adı', 'Kelimelerin ilk harfi büyük: Tereyağlı Mantar Sote'],
      ['Yabancı terim', 'İlk geçtiğinde Türkçesiyle: beurre blanc (tereyağlı sos); mümkünse Türkçesi kullanılır']
    ], 'denetim', 'Canlı denetim ünlem sayısına ve üç noktaya bakar; diğerleri editör kontrolünde.'),
    T('Ölçü birimleri', ['Birim', 'Yazım', 'Karşılık'], [
      ['Su bardağı', 'su bardağı', '200 ml'], ['Çay bardağı', 'çay bardağı', '100 ml'], ['Yemek kaşığı', 'yemek kaşığı', '15 ml'], ['Tatlı kaşığı', 'tatlı kaşığı', '10 ml'], ['Çay kaşığı', 'çay kaşığı', '5 ml'],
      ['Ağırlık', 'g, kg', 'Un, şeker gibi kuru malzemede su bardağının yanına gram da yazılır'], ['Sıvı', 'ml, l', '—'], ['Süre', 'dk, sa', '1 sa 10 dk'], ['Sıcaklık', '°C', '180 °C, fanlı fırında 170 °C'], ['Adet', 'adet, diş, tutam, dal', '2 diş sarımsak, 1 tutam tuz']
    ], 'veri')
  ]},

  { id: 'dil', ad: 'Dil Güvenliği', ikon: 'fa-solid fa-shield-heart', blok: [
    T('Sağlık ve beslenme dili', KK, [
      ['Yasak ifadeler', 'zayıflatır, yağ yakar, tedavi eder, iyileştirir, detoks, mucize, günahsız'],
      ['İzinli ifadeler', 'hafif, dengeli, proteini yüksek, lif kaynağı, glutensiz tarife uygun'],
      ['Besin Değeri', 'Değerler porsiyon başına ve "yaklaşık" ibaresiyle; kaynak tarifin besin analizi'],
      ['Yaşam Modu', 'Diyabet, çölyak, kalp sağlığı içeriklerinde son satır: "Beslenmeni doktorunla ya da diyetisyeninle planla."'],
      ['Bebek ve Çocuk', 'Yaş aralığı rozette (ör. 9 ay+); 1 yaş altı tariflerde bal ve eklenmiş tuz yok; son satır: "Yeni bir besine geçmeden çocuk doktoruna danış."'],
      ['Alerjen', 'Gluten, süt, yumurta, fındık ve diğer kuruyemişler, susam, deniz ürünleri tarifte varsa açıklamada belirtilir']
    ], 'denetim', 'Canlı denetim yasak ifadeleri yakalar; zorunlu son satırlar ve alerjen notu henüz denetlenmiyor.'),
    T('AI dili', KK, [
      ['Ad', '"AI mutfak asistanı" ya da "mutfak asistanın"; "robot", "algoritma" kullanılmaz'],
      ['Fiil', 'Asistan önerir, bulur, hazırlar, hatırlatır; "kesin", "mükemmel sonuç" vaat edilmez'],
      ['Gösterim', 'Her uygulama durumunda gerçek ekran görüntüsü ya da ekran kaydı kullanılır; olmayan özellik gösterilmez'],
      ['Ton', 'Teknoloji araçtır, kahraman mutfaktaki kişidir: "Sen pişir, asistan sırayı tutsun."']
    ], 'denetim'),
    T('Emoji', KK, [
      ['İzinli set', '📌 kaydet, 🍽 sofra, ⏱️ süre, 👨‍🍳 şef, 🥗 sebze, 🔥 pişirme, ✅ madde, 🛒 alışveriş, 📸 fotoğraf'],
      ['Sayı', 'Instagram 1–3, Facebook 1–2, Telegram 2–4, X 0–1, NSosyal 0–2, LinkedIn 0–1, YouTube başlıkta 0, Pinterest 0'],
      ['Yer', 'Satır başında işaret olarak; cümle ortasında ve görsel üzerinde yok'],
      ['Yasak', 'Siyasi ve dini semboller, para emojileri, üst üste aynı emoji']
    ], 'denetim'),
    T('Hashtag', KK, [
      ['Sayı', 'Instagram 3–5, X 3–4, NSosyal 2–3, LinkedIn 3, YouTube 3, Facebook 0–2, Telegram ve Pinterest 0'],
      ['Sabit', '#dadagastro her gönderide (Telegram ve Pinterest hariç)'],
      ['Yazım', 'Küçük harf, Türkçe karakterli, boşluksuz; metnin sonunda'],
      ['Yasak', 'Konuyla ilgisiz gündem etiketi, İngilizce genel etiket (#food, #yummy)']
    ], 'denetim'),
    T('Hashtag setleri', ['Durum grubu', 'Etiketler (#dadagastro\'ya ek)'], [
      ['Tarifler', '#pratiktarifler #evyemekleri #akşamyemeği + yemek adı'],
      ['Uygulama durumları', '#mutfakasistanı #yapayzeka + özellik adı (#tabaktantarife, #dolaptanevar, #kilerim)'],
      ['Bilgi durumları', '#mutfaksırları #püfnoktası #mutfakbilgisi'],
      ['Besin Değeri, Yaşam Modu', '#dengelibeslenme #glutensiz (içeriğe göre)'],
      ['Bebek ve Çocuk', '#bebektarifleri #çocukmenüsü #ekgida'],
      ['Yöresel Lezzet', '#yöreselyemekler + şehir adı'],
      ['Ortak Gönderi', '#dadamentor + kardeş marka etiketi']
    ], 'yok', 'Setler henüz kalıplara bağlı değil; AI üretim talimatına girdi.'),
    T('Video metni (Reels, Shorts, story)', KK, [
      ['İlk saniye', 'Ekranda en fazla 5 kelimelik kanca yazısı: "Tabağı çek, tarifi bul."'],
      ['Altyazı', 'Her videoda zorunlu; sesi kapalı izleyen her şeyi anlar'],
      ['Ekran yazısı', 'Güvenli alanda; sahne başına en fazla 6 kelime'],
      ['Son 2 saniye', 'Çağrı + logo: "Uygulamada aç."'],
      ['Müzik', 'Lisanslı kütüphaneden; konuşma varsa müzik kısık']
    ], 'yok'),
    L('Erişilebilirlik', ['Instagram, X, LinkedIn ve Facebook\'ta her görsele 1 cümlelik alternatif metin yazılır: "Döküm tavada tereyağlı mantar sote, üzerinde kıyılmış maydanoz."'], 'yok', 'Formda alternatif metin alanı henüz yok.'),
    T('Özel durumların dili', ['Durum', 'Kural'], [
      ['Ortak Gönderi', 'İki marka eşit; "biz" yerine iki marka adı birlikte; çağrı iki hesabı takip'],
      ['Haftalık Plan · Pro', 'Fiyat yazılmaz; fayda + "Pro planlayıcıyı incele."'],
      ['Duyuru', 'İlk cümle haber: "Yeni: Fiş okutma geldi."; ikinci cümle ne işe yaradığı'],
      ['Özel Gün ve Bayram', 'Kutlama + sofra önerisi; siyasi ve tartışmalı ifade yok'],
      ['Sizden Gelenler, Onur Listesi', 'Üyenin adı ve izni; tarif üyenin kelimeleriyle, düzeltme yalnızca yazım hatasında']
    ], 'veri')
  ]},

  { id: 'etki', ad: 'Etkileşim', ikon: 'fa-solid fa-comments', blok: [
    T('Yorum ve mesaj cevapları', ['Gelen', 'Cevap'], [
      ['Tarif sorusu', 'Soruya doğrudan cevap + "Tarifin tamamı uygulamada da var."'],
      ['Övgü', 'Teşekkür + soru: "Afiyet olsun! Bir dahaki sefere hangi tarifi deneyelim?"'],
      ['Olumsuz deneyim', 'Özür + çözüm: "Üzgünüz, nerede takıldığını DM\'den yazar mısın? Birlikte bakalım."'],
      ['Uygulama hatası', 'Teşekkür + DM\'ye davet; ekran görüntüsü istenir, ekibe iletilir'],
      ['Sağlık sorusu', 'Genel bilgi + "Doktoruna ya da diyetisyenine danışmayı unutma."'],
      ['Hakaret, spam', 'Cevap verilmez; gizlenir ya da silinir'],
      ['Süre', 'Instagram\'da ilk 60 dakika, diğer mecralarda aynı gün; DM\'ler 24 saat içinde']
    ], 'veri', 'Yorumlar ekranındaki hazır yanıtlar bu tabloya göre yeniden yazılmalı; cevap süresi sayacı yok.'),
    T('Çağrı kütüphanesi', ['Amaç', 'Çağrı'], [
      ['Kaydetme', 'Tarifi kaydet. · Kaydet, akşam lazım olacak.'],
      ['Paylaşma', 'Bunu yapacak arkadaşına gönder.'],
      ['Yorum', 'Sizin evde nasıl yapılır? Yorumda yaz.'],
      ['İndirme', 'Uygulamada aç. · Dolabındakini seç, tarifi bul. · Tabağı çek, tarifi bul.'],
      ['Pro', 'Pro planlayıcıyı incele.'],
      ['Ortak gönderi', 'İki mutfak, bir sofra: ikimizi de takip et.']
    ], 'yok', 'Formda çağrı seçici yok; AI üretim talimatına girdi.')
  ]},

  { id: 'yasak', ad: 'Yasaklar ve Kontrol', ikon: 'fa-solid fa-ban', blok: [
    L('Yasaklar', [
      'Tıklama tuzağı ("Bunu görünce şok olacaksın"), abartı ("dünyanın en iyi")',
      'Rakip markayı anmak ya da kötülemek',
      'Siyasi tartışma, tartışmalı gündem',
      'Başka hesabın görseli ya da videosu; izinsiz üye içeriği',
      'Uygulamada olmayan bir özelliği göstermek',
      'X\'te link'
    ], 'denetim', 'Canlı denetim tıklama tuzağı kalıplarına ve X\'teki linke bakar; diğerleri editör kontrolünde.'),
    L('Yayın öncesi kontrol listesi', [
      'Durum şablonu ve üst etiket doğru',
      'Manşet 2 cümle, cümle başına en fazla 4 kelime',
      'Rakamlar ve birimler tarif arşiviyle aynı',
      'Her mecranın metni ayrı yazıldı, karakter sınırı içinde',
      'Hashtag sayısı mecra kuralına uygun, #dadagastro var',
      'X metninde link yok',
      'Sağlık dili ve alerjen notu kontrol edildi',
      'Alternatif metin ve video altyazısı eklendi',
      'Saat ve gün Yayın Planı\'yla aynı'
    ], 'denetim', 'Gönderi ekranındaki canlı denetim 4, 5 ve 6. maddelere otomatik bakar; diğerleri için onay kutusu henüz yok.')
  ]},

  { id: 'panel', ad: 'Panel ve Şablon', ikon: 'fa-solid fa-table-cells-large', blok: [
    L('Ortak alanlar (tüm durumlar)', ['Üst etiket (durum ya da özellik adı)', 'Manşet', 'Alt metin', 'Çağrı satırı', 'Ana görsel', 'Zemin (kiremit / beyaz / siyah)', 'Kaynak bağlantısı (tarif, şef, ipucu ID\'si)', 'Uygulama derin linki'], 'yok', 'Formda bu sekiz alan ayrı ayrı yok; kalıp seçimi ve tek metin var.'),
    L('Mecra alanları (her gönderide 8 ayrı)', ['Mecra metni', 'Hashtag seti', 'Format ve boyut (tablolardaki ölçülerden otomatik kırpım)', 'Yayın günü ve saati (Yayın Planı\'ndan varsayılan)', 'Karakter sayacı (mecra sınırı aşılınca yayın kilitlenir)'], 'denetim', 'Formda 5 mecra var; Pinterest, NSosyal ve YouTube eksik.'),
    T('Duruma özel alanlar', ['Durum grubu', 'Alanlar'], [
      ['Tarif, Adım Adım Tarif, 3 Malzemeyle, 15 Dakikada', 'süre, porsiyon, zorluk, malzeme listesi, adımlar (karusel için 4–5)'],
      ['Besin Değeri', 'kalori, protein, karbonhidrat, yağ (porsiyon başı)'],
      ['Bugün Ne Pişirsem?, Haftalık Plan · Pro', 'tarif seçimi (3 veya 7 adet), gün etiketi'],
      ['Şefin Tarifi, Sizden Gelenler, Onur Listesi', 'kişi (şef/üye), portre, rozet'],
      ['Uygulama durumları (9)', 'özellik adı, 3 maddelik akış (ör. Evde olan / Tarife uyan / Eksik kalan), ekran görüntüsü veya ekran kaydı, store linki'],
      ['Dada Ekosistemi · Ortak Gönderi', 'ikinci marka (Diet / Fit / Gourmet / Gastro Kids), iki logo, ortak yayın (collab) hesabı'],
      ['Pinterest pini', 'pano, pin açıklaması, anahtar kelimeler, hedef sayfa linki'],
      ['Hangisi?', 'iki seçenek, iki görsel'],
      ['Haftanın En Çok Kaydedilenleri, Ayın Özeti', 'otomatik istatistik kaynağı']
    ], 'yok', 'Formdaki alanlar eski kalıp adlarına göre; 42 duruma göre yeniden kurulacak.'),
    L('Panel kuralları', ['X metin alanında link kabul edilmez', 'X ve NSosyal için karakter sayacı hashtag\'ler dahil 280\'de kilitlenir', 'Instagram\'da 5\'ten fazla hashtag girilemez'], 'denetim', 'Gönderi ekranında ihlal varken "Onayla ve Yayınla" kilitlenir.'),
    L('Açık konular', ['Saat aralıkları ilk 4 haftanın istatistiklerine göre güncellenecek.', 'NSosyal hesabı açılınca gerçek metin ve medya sınırları test edilip tablo güncellenecek.', 'Dada Ekosistemi · Ortak Gönderi\'nin ayrıntısı kardeş markalar şekillenince netleşecek.', 'Dokümanda olmayan: tetik türleri, onay yetkisi ve otomatik yayın kuralı (prototip varsayımı; karar Yasin Bey\'de).'], 'yok')
  ]}
  ];
  window.MENTOR_KURAL = { kaynak: 'Dada Gastro — Sosyal Medya İçerik Durumları · 5 Aralık 2026 · 27 sayfa', SINIR: SINIR, YASAK: YASAK, GRUP: GRUP };
})();
