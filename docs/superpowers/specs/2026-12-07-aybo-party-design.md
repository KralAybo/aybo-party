# Aybo Party — Tasarım Belgesi

Tarih: 7 Aralık 2026 · Yapan: Ayberk ("Aybo")

## 1. Amaç

Arkadaş grubunun 31 Aralık 2026 gecesi Ataköy'de oynayacağı **Yılbaşı Turnuvası**'nı tek bir telefondan yöneten, puanları tutan ve oyunları oynatan bir uygulama. Ana hedef eğlence; puan ve ceza herkesin oyunlara ciddi katılmasını sağlıyor.

Uygulama bir kez yayınlandıktan sonra linki alan herkes, Ayberk'e ya da Claude'a ihtiyaç duymadan kendi turnuvasını kurup oynayabilmeli.

## 2. Hedefler

- Tek telefondan, elden ele dolaştırarak oynanır. Gizli girişlerden sonra uygulamada bir **perde ekranı** açılır ("🙈 Telefonu Emir'e ver" + "Ben Emir'im, aç" düğmesi). Bir önceki kişinin yazdıkları bu sırada görünmez.
- Turnuva başlamadan bütün hazırlık girişleri tek seferde yapılır ve kaydedilir. Sırası gelen oyun bekletmeden açılır.
- Mola verilebilir, uygulama kapanıp açılsa da turnuva kaldığı yerden devam eder.
- Her oyun istenildiği kadar uzatılabilir, "Bitir" ile sonlanır.
- iPhone'da Safari → Paylaş → Ana Ekrana Ekle ile uygulama gibi kullanılır.
- Oyuncuların hiçbir yerde hesap açması gerekmez.

## 3. Hedef dışı (şimdilik yok)

- Birden fazla telefonda eşzamanlı oyun, hesap sistemi, Spotify girişi.
- App Store uygulaması.
- "Kendi Turnuvanı Oluştur" (sadece pasif "Yakında" kartı olarak görünür).
- Kararlaştırılanların dışında yeni oyun veya fikir eklemek.

## 4. Anti-hedefler (çalışsa bile başarısızlık sayılır)

- Oyun gecesi bir oyunun açılmak için beklemesi ya da yeniden giriş istemesi.
- Gizli bilgilerin (şarkı sahibi, gizli kelime, hedef kişinin cevabı) yanlışlıkla ekranda görünmesi.
- Şarkıyı Bil'de şarkı adının ya da sanatçının çalarken görünmesi.

## 5. Yaklaşımlar

| Yaklaşım | Sonuç |
|---|---|
| Claude içinde yayınlanan sayfa | **Elendi.** Spotify/YouTube oynatıcısını sayfa içine alamıyor, dış sitelere istek atamıyor. |
| GitHub Pages (sadece statik site) | **Elendi.** Spotify playlist sayfasını okuyacak sunucu tarafı kod çalıştıramıyor. |
| Spotify girişi (OAuth) ile playlist çekme | **Elendi.** Geliştirici modunda uygulama sahibinin Premium olması ve en fazla 5 kullanıcı şartı var, herkesin giriş yapması gerekiyor. |
| Netlify: statik uygulama + sunucu fonksiyonu | **Elendi (test sonrası).** `*.netlify.app` Türkiye'den VPN olmadan açılmıyor. |
| **Vercel: statik uygulama + sunucu fonksiyonu** | **Seçildi.** iPhone'da VPN'siz açıldığı test edildi. Uygulama ve playlist okuyan yardımcı aynı yerde, ücretsiz. Kimse giriş yapmaz. |

Kod GitHub'da (KralAybo/aybo-party) tutulur, Vercel GitHub'a bağlanır ve her güncellemede otomatik yayınlar.

## 6. Teknik yapı

- **Uygulama:** Tek sayfa web uygulaması (HTML/CSS/JS), PWA manifest ve simge ile ana ekrana eklenebilir. Arayüz dili Türkçe.
- **Kayıt:** Turnuva durumu telefonun yerel depolamasında (localStorage) tutulur. Her turnuva o telefona aittir.
- **Sunucu fonksiyonu `/api/playlist`** (Vercel; Netlify yedeği aynı adreste): Spotify playlist linkini alır, Spotify'ın gömülü playlist sayfasını (`open.spotify.com/embed/playlist/<id>`) okur ve `{ad, sarkilar:[{id, isim, sanatci}]}` döner. Playlist başına yaklaşık ilk 100 şarkı gelir. Resmî bir yöntem değildir, bozulursa elle şarkı ekleme yedeği vardır.
- **Şarkı çalma:** Playlist verisindeki 30 saniyelik önizleme ses dosyası gizli `<audio>` ile çalınır (iPhone'da test edildi). Önizlemesi olmayan şarkılar havuza alınmaz. Hesap açık değilse 30 saniyelik önizleme çalar ve bu yeterlidir. Önizleme şarkının ortasından başlayabilir, kabul edildi.
- **Yayın:** GitHub deposu → Vercel (https://aybo-party.vercel.app).

### Önce test (spike)

Asıl yapımdan önce Netlify'da küçük bir test sayfası yayınlanır ve iPhone'da denenir:
1. Fonksiyon, Ayberk'in test playlist'inden şarkı isimlerini **ve şarkı kimliklerini** çekebiliyor mu? (Claude'un ilk denemesinde isimler geldi, kimlikler henüz doğrulanmadı.)
2. Gizli oynatıcı iPhone Safari'de, düğmeye basınca çalıyor mu? Önizleme nereden başlıyor?

Kimlik çekilemezse ya da oynatıcı çalmazsa tasarıma geri dönülür.

## 7. Ana sayfa

```
🎉 Aybo Party
├─ 🎆 Yılbaşı Turnuvası     [Hazırlık] [Başlat / Devam et]
├─ 🎮 Mini Games            telefondan oynanan oyunlar (tek başına açılır)
├─ 💡 Oyun Fikirleri        telefonla oynanmayan, turnuvaya eklenebilecekler
└─ 🛠️ Kendi Turnuvanı Oluştur   soluk, tıklanmaz, "Yakında"
made by Aybo
```

- **Mini Games:** Tabu, Tek kelime hikâye, Bu şarkıyı kim ekledi?, Şarkıyı Bil, Birbirimizi ne kadar tanıyoruz?, Grubun en..., Gizli kelime, Gizli Noel Baba (kura), Kulaktan kulağa. Turnuva dışında açıldığında hazırlık o oyunun içinde yapılır ve puan genel tabloya yazılmaz.
- **Oyun Fikirleri:** Bowling. Kısa açıklama ve kural. *(Claude'un kararı: canlı oynanan iki etkinlik buraya kondu, turnuvada ise puan giriş ekranları vardır.)*
- **Ana ekrana ekleme rehberi:** Uygulama linkten (WhatsApp vb.) web'de açılır. Ana sayfada "📲 Ana ekrana ekle" kartı adım adım rehber gösterir: (1) link başka bir uygulamanın içinde açıldıysa önce "Safari'de aç", (2) Paylaş düğmesi, (3) "Ana Ekrana Ekle", (4) "Ekle". iPhone'da Safari'de, uygulama ana ekrandan açılmamışsa (`navigator.standalone` false) kart en üstte görünür; ana ekrandan açılınca gizlenir. Android için kısa not: Chrome menüsü → "Ana ekrana ekle".
- Her oyunda **❓** düğmesi kuralları gösterir. Oyun başlarken kısa kural ekranı açılır. Puansız oyunlarda bu ekranda "Bu etkinlik puansızdır" yazar.

## 8. Yılbaşı Turnuvası

### Sıra

| # | Etkinlik | Puan |
|---|---|---|
| 1 | Bowling | Puanlı |
| 2 | Tabu | Puanlı |
| 3 | Bu şarkıyı kim ekledi? | Puanlı |
| 4 | Şarkıyı Bil | Puanlı |
| 5 | Karaoke | Puanlı |
| 6 | Birbirimizi ne kadar tanıyoruz? | Puanlı |
| 7 | Grubun en... | Puansız |
| 8 | Sherlock | Puansız |
| 9 | Gizli Noel Baba (hediye açma) | Puansız |
| Bütün gün | Gizli kelime | ±1 doğrudan |

### Hazırlık ekranı (turnuvadan önce, bir kez)

1. Oyuncu isimleri. Kişi sayısı burada belirlenir, en az 3 kişi.
2. **Final cezası:** Serbest yazı alanı ve yanında "💡 Aybo'nun önerisi" düğmesi. Düğme şu cezayı gösterir: *"Sonuncu, bir hafta boyunca WhatsApp, Instagram ve TikTok'ta birincinin seçtiği bir fotoğrafını profil fotoğrafı yapar. Süre dolmadan değiştirirse ceza baştan başlar."* Altında "Bu cezayı seç" düğmesi vardır. Ceza boş bırakılamaz. Turnuva başlarken ceza ekranda gösterilir, turnuva başladıktan sonra **kilitlenir** ve final ekranında tekrar gösterilir.
3. **Bu şarkıyı kim ekledi?:** Telefon elden ele dolaşır, herkes gizlice 5 şarkı (isim – sanatçı) yazar. Kimin yazdığı saklanır.
4. **Şarkı havuzu (Şarkıyı Bil + Karaoke):** Playlist linkleri bir kez yapıştırılır, şarkılar çekilir, tekrarlar ayıklanır, ortak havuz kaydedilir. Hem Şarkıyı Bil hem Karaoke bu havuzu kullanır. Yedek olarak elle şarkı ekleme.
5. **Gizli kelime:** Herkes sağındakinin kelimesini gizlice yazar, sonra kelimenin sahibi kendi kelimesini gizlice görür.

Hazırlık tamamlanmadan "Başlat" pasif kalır. Eksik adım ekranda gösterilir.

### Genel puan sistemi

- Puanlar kişiye yazılır.
- Her puanlı etkinliğin sonunda ham puanlar sıralama puanına çevrilir: N kişide 1. sıra N puan, sonuncu 1 puan. Eşitlikte eşit oyuncular aynı (yüksek olan) puanı alır.
- Gizli kelime puanları doğrudan ±1 olarak eklenir.
- **Joker:** Herkesin turnuvada bir jokeri var. Puanlı bir etkinlik başlamadan bildirilir ve o etkinlikteki sıralama puanını iki katına çıkarır.
- **Genel tablo** her an açılabilir.
- **Canlı sıralama şeridi:** Turnuvanın bütün ekranlarında üstte ortada küçük, sabit bir şerit (takımlı Tabu'da takım skor tablosunun üstünde) turnuva sıralamasını gösterir. Oynanan oyunun anlık sıralama puanı (joker dahil) "(+n)" olarak eklenir, kimse öne geçmemişken gösterilmez. Mini Games'te aynı yerde o oyunun bireysel puanları görünür.
- **Final ekranı:** Şampiyon ve sonuncu gösterilir. Genel puanda eşitlik varsa ekranda kafa kafaya tek tur Tabu ya da taş-kâğıt-makas önerilir, kazanan elle seçilir.
- **Ceza:** Hazırlıkta belirlenen ceza. Turnuva başlarken ve final ekranında gösterilir, turnuva boyunca kilitlidir.

### Adil sıra

Sıra gerektiren her oyunda (Tabu anlatıcısı, tanıyoruz hedefi, karaoke sırası) uygulama herkese eşit sayıda sıra verir ve sırayı karıştırır.

## 9. Oyunlar

### Bowling (puanlı, Oyun Fikirleri)
Her oyuncunun toplam skoru girilir. İsteğe bağlı ek puanlar ± düğmeleriyle: strike +1, iki atışta da kanal −1. Sıralama toplam skora göre yapılır.

### Tabu (puanlı, takımlı)
- Hazırlıkta (ve Mini Games'te oyundan önce) iki takım kurulur: 🔴 Kırmızı ve 🟢 Yeşil, her takımda en az 2 kişi, "Rastgele dağıt" seçeneği var. 4 kişiden azsa takımsız oynanır.
- Takımlar sırayla anlatır, takım içinde anlatıcı sırayla değişir. Telefonu karşı takımdan biri (o da sırayla) tutar: ekranı anlatıcıya gösterir, tabuyu kontrol eder, düğmelere basar.
- Bildi: takım +1. Tabu/Pas: takım −1. Anlatıcı başına turda en fazla 3 pas. Ham puan olarak takımın toplamı takımdaki herkese yazılır.
- Takımsız mod (eski kurallar):
- Uygulamada Türkçe Tabu kartları bulunur: bir kelime ve 5 yasak kelime, en az 150 kart.
- Anlatan sırayla değişir. 60 saniyelik süre.
- Her kart için: **Bildi** (kim bildiğine dokunulur → bilen +1, anlatan +1), **Tabu** (anlatan −1), **Pas** (anlatan −1).
- İstenildiği kadar tur oynanır, "Bitir" ile sıralama hesaplanır.

### Tek kelime hikâye (sadece Mini Games, puansız)
Uygulama rastgele bir başlangıç cümlesi ve konuşma sırasını gösterir. Puan yok.

### Bu şarkıyı kim ekledi? (puanlı)
- Hazırlıkta girilen şarkılar karışık sırayla gelir. Her şarkıda "Spotify'da aç" bağlantısı vardır (Spotify araması). Bu oyunda şarkı adının görünmesi sorun değildir.
- Telefon elden ele dolaşır, herkes gizlice tahminini seçer. Şarkının sahibi de görünmemek için bir tahmin seçer ama bu tahmin puan getirmez.
- Açıklama: Doğru tahmin +1. Kimse bilemezse şarkı sahibi +1.
- **İtiraz** düğmesi ("Bu şarkıyı dinlemiyor"): Grup kanıta göre karar verir. Kanıt yoksa sahibi −2, kanıt varsa itiraz eden −1.

### Şarkıyı Bil (puanlı)
- Ortak havuzdan rastgele şarkı. Gizli oynatıcı en fazla 30 saniye çalar. Ekranda sadece "🎵 Çalıyor..." görünür.
- Telefonu tutan kişi işaretler: **İsmi ilk bilen** +1, **sanatçıyı ilk bilen** +1.
- "Cevabı göster" ile kapak kalkar, şarkı adı ve sanatçı görünür. Sonraki şarkı.

### Karaoke (puanlı, Mini Games'te de var)
- Sırası gelen kişiye ortak şarkı havuzundan rastgele tek bir şarkı çıkar. "Pas: yeni şarkı" ile onay sormadan yenisi verilir (sınırsız). İstenirse kişi kendi şarkısını elle yazar.
- Puanlama açık: diğerleri tek ekranda, herkesin gördüğü şekilde 1-10 puan verir; sonra kimin kaç verdiği listelenir.
- Mini Games'te oyundan önce playlist linkleriyle havuz kurulur (Şarkıyı Bil ile aynı havuz).
- Eski kurallar (değişti):
- Sıra uygulamadan. Söyleyecek kişinin şarkısını diğerleri seçer.
- **Öneri listesi:** Ortak şarkı havuzundan karıştırılmış 10 şarkı tek ekranda gösterilir. "🔄 Yeni öner" ile 10 yeni rastgele şarkı gelir. Şarkı listeden dokunarak seçilir ya da elle yazılır. Şarkıyı Bil'de çıkmış şarkılar da önerilebilir. Havuz boşsa (örneğin Mini Games'te linksiz açıldığında) sadece elle yazma vardır.
- Performanstan sonra telefon dolaşır, diğerleri gizlice 1-10 puan verir. Ortalamaya göre sıralama yapılır.
- "Yarıda bıraktı" düğmesi −1.

### Birbirimizi ne kadar tanıyoruz? (puanlı)
- **Soru havuzu:** En az 150 soru. Türler: İkisinden biri, Sayı, Açık uçlu, Kanıtlı (telefondan kontrol edilen sayılar), İki doğru bir yalan, Kendine kaç verir (1-10), Sıralama (4 madde), Senaryo. Zor türler (Kanıtlı, İki doğru bir yalan, Sıralama) 2 puan, diğerleri 1 puan.
- **Akış:** Uygulama soru türünü ve hedef kişiyi seçer (hedefler adil dağıtılır). Hedef cevabını gizlice girer. Telefon dolaşır, herkes gizlice tahmin girer. Açıklama ekranında hepsi birlikte görünür.
- **Doğruluk:** İkisinden biri, İki doğru bir yalan ve Sıralama türlerinde uygulama otomatik kontrol eder. Sayı, Kanıtlı ve Kendine kaç verir türlerinde en yakın tahmin kazanır. Açık uçlu ve Senaryo türlerinde doğru bilenleri hedef kişi işaretler.
- **Puan:** Doğru ya da en yakın olan sorunun puanını alır. Sıralamada tam doğru 2 puan. Hedef kişi, cevabını sadece 1-2 kişi bildiyse +1 alır (Sayı ve Kanıtlı türleri hariç).
- **Pas:** Hedef kişi istediği kadar pas diyebilir, aynı hedefe yeni soru gelir.

### Grubun en... (puansız)
Soru havuzundan bir soru, 3-2-1 geri sayım, herkes birini işaret eder. Puan yok. En az 80 soru.

### Sherlock (puansız)
- Evet/hayır sorularıyla hikâye çözme oyunu (dünyada "situation puzzle" / Black Stories olarak bilinir).
- Anlatıcı uygulamadan sırayla gelir. Her yeni hikâyede iki seçenek: **Rastgele hikâyeler** (40+ klasik bilmecenin Türkçe uyarlaması) ve **Aybo'nun hikâyeleri** (şifreli).
- Anlatıcı perde arkasında ipucunu ve gizli çözümü görür. Oyunculara sadece ipucu gösterilir. Anlatıcı istediğinde perde arkasında çözüme tekrar bakabilir. "Çözümü herkese göster" ile çözüm açılır.
- **Aybo'nun hikâyeleri** koda düz metin olarak girmez: PBKDF2 + AES-GCM ile şifrelenmiş halde (`public/js/data/aybo-locked.js`) durur, şifre koda yazılmaz. Şifre ekranında "Bir İskambil Kartı" ipucu görünür. Şifre büyük/küçük harf ve boşluk ayırmaz; birden fazla kabul edilen yazım için ayrı kilitli kopyalar tutulur. Şifre sadece bu bölümü seçenlere ve **her Aybo hikâyesi için ayrı ayrı** sorulur: bir şifre girişi tek bir hikâye açar. Hikâyeleri değiştirmek için düz metin dosyası `tools/lock-stories.mjs` ile yeniden kilitlenir.

### Gizli Noel Baba (puansız)
- **Mini Games'te kura:** Telefon dolaşır, herkes kime hediye alacağını gizlice görür. Kimse kendine çıkmaz. Kura kaydedilir.
- **Turnuvada:** Hediye açma sırası gösterilir. Puan yok.

### Gizli kelime (bütün gün, ±1)
- Turnuva ekranında her zaman erişilebilir bir düğme.
- **Yakaladım:** Yakalayan ve yakalanan seçilir, grup onaylar. Doğruysa yakalanan −1, yakalayan +1. Yanlış suçlamada yakalayan −1.
- **Gün sonu:** Herkes kelimesini fark ettirmeden kaç kez söylediğini bildirir, her biri için +1.

### Kulaktan kulağa (sadece Mini Games, puansız)
İlk kişi cümleyi kendisi yazar ya da "🎲 Rastgele cümle" düğmesine basar. Cümle gizlenir. Son kişi duyduğunu söyleyince "Orijinali göster".

## 10. Görünüm

- Adı **Aybo Party**. Her sayfanın altında "made by Aybo".
- **Ana ekran simgesi (Ayberk'in kararı):** Sarı arka plan, önünde kırmızı-yeşil bir yılbaşı ağacı, altında "AYBO" yazısı.
- **Genel arka plan (Ayberk'in kararı):** Uygulamanın içinde sarı. Tema yılbaşı, eğlenceli ve parti havasında.
- **Yapımcının önerisi (diğer renkler ve ayrıntılar):**
  - Renkler: sıcak sarı zemin `#FFC928`, aksiyon düğmeleri için yılbaşı kırmızısı `#D7262E`, doğru cevap ve puan için çam yeşili `#17804A`, yazılar için koyu kahve-siyah `#2A1A0C`, kartlar için krem-beyaz `#FFF8E6`.
  - Yazı tipi: Başlıklarda kalın ve yuvarlak hatlı, parti afişi havasında bir yazı tipi (Lilita One), metinlerde kolay okunan Nunito.
  - Kartlar ve düğmeler kalın koyu kenarlı ve hafif gölgeli, çıkartma (sticker) gibi. Düğmeler en az 44 piksel yüksekliğinde.
  - Ana sayfanın üstünde renkli yılbaşı ışık zinciri.
  - Puan kazanınca kısa konfeti patlaması.
  - Perde ekranı tam ekran kırmızı. Şarkıyı Bil'de "Çalıyor" ekranı yeşil ve üzerinde hareket eden müzik çubukları var.
  - Tek bir parti teması kullanılır, karanlık mod yok.

## 11. Yapımcıya bırakılanlar

Görsel tasarımın ayrıntıları, kod yapısı, soru ve kart metinlerinin yazımı (yukarıdaki sayılara ve türlere uygun olarak), gizli ekranların geçiş animasyonları.

## Güncelleme (28 Aralık 2026)

- **Tabu:** 71 yeni kart eklendi: Türkiye'de popüler ünlüler (şarkıcı, oyuncu, sporcu, internet ünlüsü), yerli ve yabancı diziler/filmler, TV programları ve trendler (Dubai çikolatası, Labubu, ChatGPT).
- **Sessiz sinema** (turnuvada Tabu'dan sonra, mini oyunlarda da var): takımlı, Tabu takımlarıyla. Karşı takımdan biri telefonu alır, kategori seçer (Film ve dizi, Şarkı, Ünlü kişi), öneriyi alır ya da kendisi yazar. Anlatıcı perdeyle yalnız kendisi bakar. Tur 90 sn, bilirse takıma +1, her takım 6 tur, eşitlikte birer tur daha. Takımsız (2–3 kişi): herkes 3 kez anlatır, sonraki kişi seçer, bilen ve anlatan +1.
- **Telepati** (eski adı Aynı kelime) (turnuvada Sessiz sinemadan sonra, mini oyunlarda da var): karşı takımdan biri kelimeyi okur ve 3-2-1 sayar, takımdan iki kişi ilk akla geleni söyler. Aynıysa takıma +1. Her takım 10 kelime, eşitlikte birer kelime daha. Takımsız: ikililer döner, aynı söyleyen ikilinin ikisi de +1.
- Hazırlıktaki "Tabu takımları" adımı "Takımlar" oldu: üç takım oyunu da bu takımları kullanır.
- **Çevrimdışı çalışma:** service worker (`public/sw.js`) tüm dosyaları telefona kaydeder, internet varken her zaman yenisini alır (3 sn içinde cevap gelmezse kopyadan açar). Fontlar artık uygulamanın içinde (Google Fonts'a bağlı değil). Spotify şarkıları ve playlist yükleme hâlâ internet ister. `node tools/sw-list.mjs` dosya listesini günceller, test eksik dosyayı yakalar.
- **Program (28 Aralık):** Bowling turnuvadan ve uygulamadan tamamen çıkarıldı (Oyun Fikirleri bölümü de kalktı). Yeni sıra: Tabu, Sessiz sinema, Telepati, Kulaktan kulağa (puansız), Bu şarkıyı kim ekledi, Şarkıyı Bil, Karaoke, Tek kelime hikâye (puansız), Birbirimizi ne kadar tanıyoruz, Grubun en, Sherlock, Gizli Noel Baba.
- **Duraklatma (28 Aralık):** Tabu ve Sessiz sinema sayacının yanında "⏸ Duraklat" var: süre durur, ekranı perde kapatır, "Devam et" kalan süreden sürdürür. Şarkıyı Bil'de "⏸ Duraklat / ▶︎ Devam et" şarkıyı kaldığı yerden çalar, 30 saniye sınırı da durur.
- **Turnuva kaydı (28 Aralık):** Turnuva her adımda telefona kaydediliyor. Ana sayfaya dönüp mini oyun oynamak, uygulamayı kapatmak ya da sayfayı yenilemek turnuvayı bozmaz, "Devam et" aynı oyunun aynı yerinden açar (yarıda kalan tur/kelime baştan oynanır). Mini oyunların kendi kayıtları ayrı tutulur. Ana sayfada bunu söyleyen bir not var.
- **Gizli kelime (28 Aralık):** Gün sonunda kelimesini 5 kez fark ettirmeden söyleyen +1 alır, en fazla 1. Yakalanan bu puanı alamaz ve bir daha yakalanamaz (kelimesi artık biliniyor). Yakalama puanları aynı: doğru +1 / yakalanan −1, yanlış −1.
- **Gece teması (29 Aralık):** Zemin gece mavisi → mor gökyüzü ve yıldızlar; kartlar koyu lacivert; başlıklar altın ve parıltılı; ana sayfada yanıp sönen renkli ışık zinciri; perde ekranı mor; konfeti altın/pembe/turkuaz/mor. Ana ekran simgesi yıldızlı gecede ışıklı ağaç ve altın AYBO. theme-color #0B0F2E.
- **Şarkıyı Bil işaretleme (29 Aralık):** İsmi/Sanatçıyı bildi düğmeleri cevap açılmadan önce yok. "Cevabı göster"den sonra her oyuncu için İsim ✓/✗ ve Sanatçı ✓/✗ var; aynı turda birden fazla kişi işaretlenebilir, işaret geri alınabilir. Doğru +1, yanlış sadece işaret (puan değişmez).
- **Casus kim? konusu (29 Aralık):** Varsayılan ünlü kişi ve karakter (Sessiz sinemanın Ünlü kişi + Ünlü karakter listeleri, yerli ve yabancı); her tur başında istenirse "Bu tur yerle oyna".
- **Bomba ve Casus kim? (29 Aralık):** İkisi de puanlı, turnuvada ve mini oyunlarda. Bomba: kategori, gizli 20–60 sn sigorta, her saniye tik sesi, patlayınca titreşim; elinde patlayan −1, 8 tur. Casus kim?: herkes bir kez casus, 60 yer, 4 dk soru-cevap (duraklatılabilir), birlikte oylama; casus yakalanıp yeri bilemezse diğerleri +1, aksi hâlde casus +2. Yeni sıra: Tabu, Sessiz sinema, Telepati, Bomba, Kulaktan kulağa, DJ, Şarkıyı Bil, Karaoke, Tek kelime hikâye, Tanıyoruz, Casus kim?, Grubun en, Sherlock, Gizli Noel Baba.
- **Adil bitirme (29 Aralık):** Turnuvada "Oyunu bitir" sadece herkes eşit oynadığında açık (kapalıyken 🔒 nedenini yazar): Tabu / Sessiz sinema / Telepati takımlıyken iki takım eşit tur, takımsızken herkes eşit anlatım / her ikili eşit kelime; Karaoke herkes eşit şarkı; Tanıyoruz herkes hakkında eşit soru; Casus kim? herkes bir kez casus olunca; DJ oyunu bütün şarkılar bitince (erken bitirmek kimin şarkısının kaldığını ele verirdi). Şarkıyı Bil ve Bomba her şarkı/tur arasında bitirilebilir. Mini oyunlarda her zaman bitirilebilir. Ana sayfaya dönmek bitirmek değildir, turnuva kayıtlı kalır.
- **Bir kez daha (29 Aralık):** Turnuvada her oyunun sonuç ekranında "🔁 <oyun> bir kez daha" var. Onay sorulur; kabul edilirse aynı oyun aynı uzunlukta hemen arkasına eklenir (sırada "tabu#2"), ayrı etkinlik sayılır ve ayrıca sıralama puanı verir. Başlığı "Tabu (2. kez)" gibi görünür. Tekrar sayısı sınırsız.
- **Tablet (29 Aralık):** Uygulama tablette de aynı şekilde çalışır. 700 px üstü genişlik ve 600 px üstü yükseklikte her şey 1,3 kat, büyük tabletlerde (1000×750 üstü) 1,45 kat büyür ki masanın ortasındaki tablet herkesten okunsun. Kayıt cihaza özel: turnuvayı başladığınız cihazda bitirin.
- **Tekrar önleme (30 Aralık):** `public/js/seen.js` hangi kartın/kelimenin ne zaman gösterildiğini cihazda tutar (turnuva ve mini oyunlar ortak). Yeni deste önce hiç görülmemişleri karışık verir; hepsi görüldüyse en eski görülenlerden başlar. Aynı anda açık iki oyunda biri gösterdiyse diğeri atlar. Kapsam: Tabu, Sessiz sinema önerileri, Telepati, Bomba, Casus kim?, Tanıyoruz soruları, Grubun en, Kulaktan kulağa rastgele cümle, Sherlock hikâyeleri.
- **Casus kim? kelime turu (30 Aralık):** Soru-cevap ve 4 dk sayaç kalktı. Oyun ilk konuşanı tamamen rastgele seçer (31 Aralık: casus da başlayabilir, ipucu çıkmasın), oturma sırasıyla herkes gizli kelimeyle ilgili tek kelime söyler; tur sonunda oylama ya da "Bir tur daha". Kategoriler: Ünlü kişi ve karakter, Film ve dizi, Yer, Meslek, Yemek ve içecek, Hayvan, Rastgele. Casus kategoriyi büyük yazıyla görür, kelimeyi görmez; ilk o başlıyorsa genel bir kelime söylemesi önerilir. Kategori konuşma ekranında herkese görünür.
- **YouTube Music (31 Aralık):** Şarkı havuzuna Spotify'ın yanında YouTube / YouTube Music playlist linki de eklenebilir (ikisi karışık). `lib/youtube.js` şarkı adlarını playlist sayfasından okur (en fazla 100), `lib/deezer.js` her şarkının 30 sn ön dinlemesini Deezer'da arar (ad + sanatçı eşleşmeli). Deezer linkleri ~15 dk geçerli olduğu için Şarkıyı Bil ekranı açılınca `/api/preview?dz=` ile tazelenir. DJ oyununda 'YouTube Music'te aç' düğmesi de var.
