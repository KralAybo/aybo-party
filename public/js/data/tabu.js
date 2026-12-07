// "Kelime|yasak1,yasak2,yasak3,yasak4,yasak5"
const RAW = `
Yılbaşı|Aralık,Ocak,Gece,Kutlama,Yeni yıl
Noel Baba|Hediye,Sakal,Kırmızı,Kızak,Geyik
Çam ağacı|Süs,Yeşil,Yılbaşı,Orman,Yaprak
Havai fişek|Patlama,Gökyüzü,Renk,Ses,Kutlama
Hediye|Paket,Kurdele,Doğum günü,Vermek,Sürpriz
Kardan adam|Kar,Havuç,Burun,Kış,Yapmak
Piyango|Bilet,İkramiye,Çekiliş,Şans,Milli
Geri sayım|Saniye,On,Sıfır,Saat,Yılbaşı
Şampanya|Köpük,İçki,Şişe,Mantar,Kutlama
Hindi|Kuş,Fırın,Yemek,Noel,Et
Mandalina|Portakal,Kabuk,Turuncu,Kış,Meyve
Kestane|Közlenmiş,Sokak,Kış,Ağaç,Sıcak
Salep|Tarçın,Sıcak,İçecek,Süt,Kış
Boza|Leblebi,Tarçın,Ekşi,Kış,Vefa
Kar topu|Atmak,Beyaz,Kış,Oyun,Yuvarlak
Kayak|Dağ,Kar,Uludağ,Kaymak,Pist
Atkı|Boyun,Yün,Kış,Sarmak,Örgü
Eldiven|El,Parmak,Kış,Soğuk,Giymek
Şömine|Ateş,Odun,Sıcak,Ev,Baca
Battaniye|Örtü,Yatak,Sıcak,Kanepe,Yün
Futbol|Top,Gol,Maç,Saha,Takım
Basketbol|Pota,Smaç,NBA,Top,Sayı
Penaltı|Gol,Kaleci,Hakem,Vuruş,Nokta
Ofsayt|Hakem,Bayrak,Çizgi,Futbol,Pozisyon
Kaleci|Eldiven,Gol,Kurtarış,Kale,Futbolcu
Hakem|Düdük,Kart,Maç,Karar,Faul
Derbi|Maç,Rakip,Galatasaray,Fenerbahçe,Beşiktaş
Halısaha|Futbol,Maç,Arkadaş,Saat,Kiralamak
Bowling|Lobut,Top,Strike,Kanal,Atmak
Bilardo|Istaka,Masa,Top,Delik,Sokmak
Langırt|Masa,Çubuk,Futbol,Çevirmek,Top
Maraton|Koşu,Kilometre,Uzun,Yarış,Parkur
Spor salonu|Ağırlık,Kas,Antrenman,Üyelik,Koşu bandı
Protein tozu|Kas,Shake,Spor,Süt,Kutu
Şınav|Kol,Yer,Spor,Göğüs,Kalkmak
Plank|Karın,Dirsek,Saniye,Durmak,Egzersiz
Olimpiyat|Madalya,Altın,Dört yıl,Sporcu,Oyunlar
Voleybol|File,Smaç,Top,Pasör,Filenin Sultanları
Tenis|Raket,Kort,Top,Set,Wimbledon
Yüzme|Havuz,Su,Kulaç,Deniz,Mayo
Gemi|Deniz,Kaptan,Liman,Yüzmek,Güverte
Kaptan|Gemi,Dümen,Lider,Takım,Şapka
Pusula|Kuzey,Yön,İğne,Harita,Güney
Çapa|Gemi,Demir,Liman,Deniz,Atmak
Deniz feneri|Işık,Kıyı,Gemi,Gece,Kule
Liman|Gemi,İskele,Yük,Deniz,Rıhtım
Fırtına|Rüzgar,Yağmur,Dalga,Şimşek,Hava
Dalga|Deniz,Su,Sahil,Sörf,Kıyı
Martı|Kuş,Deniz,Simit,Beyaz,Bağırmak
Vapur|Boğaz,Kadıköy,İskele,Simit,Martı
Boğaz Köprüsü|İstanbul,Asya,Avrupa,Geçmek,Trafik
Marmaray|Tren,Tünel,Deniz,Metro,Kart
Metrobüs|Otobüs,Yol,Kalabalık,İstanbulkart,Durak
İstanbulkart|Ulaşım,Kart,Basmak,Bakiye,Metro
Simit|Susam,Halka,Çay,Fırın,Kahvaltı
Kokoreç|Bağırsak,Ekmek,Sokak,Izgara,Baharat
Lahmacun|Kıyma,Hamur,Limon,Maydanoz,Fırın
Döner|Et,Dürüm,Ekmek,Şiş,Tavuk
Mantı|Yoğurt,Hamur,Kıyma,Kayseri,Sos
Baklava|Tatlı,Fıstık,Şerbet,Yufka,Gaziantep
Künefe|Peynir,Tatlı,Kadayıf,Hatay,Sıcak
İskender|Döner,Yoğurt,Tereyağı,Bursa,Pide
Menemen|Yumurta,Domates,Biber,Soğan,Kahvaltı
Çay|Demlik,Bardak,Şeker,İçmek,Rize
Türk kahvesi|Fincan,Köpük,Fal,Cezve,Telve
Pizza|İtalyan,Hamur,Peynir,Dilim,Sipariş
Hamburger|Köfte,Ekmek,Patates,Fast food,Sos
Sushi|Japon,Pirinç,Balık,Çubuk,Yosun
Patlamış mısır|Sinema,Mısır,Tuz,Patlamak,Kova
Çekirdek|Ay çekirdeği,Kabuk,Çitlemek,Maç,Tuzlu
Telefon|Aramak,Ekran,Mesaj,Şarj,Akıllı
Şarj aleti|Kablo,Pil,Priz,Telefon,Dolmak
Kulaklık|Müzik,Kulak,Dinlemek,Kablosuz,Ses
Selfie|Fotoğraf,Kamera,Kendi,Çekmek,Telefon
Instagram|Fotoğraf,Hikaye,Takipçi,Beğeni,Paylaşmak
WhatsApp|Mesaj,Grup,Yeşil,Sesli,Tik
TikTok|Video,Dans,Akım,Kısa,Uygulama
YouTube|Video,Kanal,Abone,İzlemek,Reklam
Spotify|Müzik,Liste,Şarkı,Premium,Dinlemek
Netflix|Dizi,Film,Abonelik,İzlemek,Kırmızı
PlayStation|Oyun,Konsol,Kol,Sony,FIFA
Emoji|Yüz,Mesaj,Gülmek,Simge,Sarı
Şifre|Gizli,Hesap,Giriş,Harf,Unutmak
Wi-Fi|İnternet,Kablosuz,Şifre,Modem,Bağlanmak
Powerbank|Şarj,Batarya,Taşınabilir,Telefon,Dolu
Vize|Sınav,Okul,Pasaport,Ara,Not
Final|Sınav,Son,Dönem,Maç,Bitiş
Kütüphane|Kitap,Sessiz,Ödünç,Okumak,Raf
Kantin|Okul,Yemek,Tost,Teneffüs,Ayran
Yurt|Öğrenci,Oda,Kalmak,Ranza,Üniversite
Hoca|Öğretmen,Ders,Profesör,Sınav,Sınıf
Ödev|Ev,Ders,Teslim,Okul,Yapmak
Kopya|Sınav,Hile,Bakmak,Kağıt,Yakalanmak
Mezuniyet|Kep,Diploma,Tören,Okul,Bitirmek
Teneffüs|Ders,Ara,Zil,Okul,Bahçe
Doğum günü|Pasta,Mum,Hediye,Yaş,Kutlama
Düğün|Gelin,Damat,Nikah,Halay,Takı
Halay|Düğün,Mendil,Dans,Başı,Sıra
Kına gecesi|Gelin,Düğün,Kına,Ağlamak,Kadın
Bayram|Şeker,Harçlık,El öpmek,Tatil,Kurban
Harçlık|Para,Bayram,Büyük,Cep,Vermek
Kayınvalide|Eş,Anne,Gelin,Damat,Aile
Komşu|Kapı,Ev,Yan,Apartman,Bina
Kapıcı|Apartman,Ekmek,Bina,Kat,Çöp
Asansör|Kat,Bina,Düğme,Yukarı,Merdiven
Trafik|Araba,Sıkışık,Yol,Korna,Işık
Korna|Araba,Ses,Basmak,Trafik,Bip
Ehliyet|Sürücü,Araba,Sınav,Belge,Kurs
Benzin|Araç,Depo,İstasyon,Akaryakıt,Pompa
Taksi|Sarı,Şoför,Taksimetre,Araba,Binmek
Uçak|Pilot,Havaalanı,Kanat,Uçmak,Bilet
Pasaport|Vize,Yurt dışı,Kimlik,Havaalanı,Damga
Bavul|Valiz,Seyahat,Tatil,Tekerlek,Eşya
Tatil|Deniz,Otel,İzin,Yaz,Gezmek
Kamp|Çadır,Ateş,Doğa,Orman,Uyku tulumu
Çadır|Kamp,Kazık,Uyumak,Doğa,Kurmak
Plaj|Kum,Deniz,Şemsiye,Güneş,Havlu
Güneş kremi|Yanık,Faktör,Plaj,Sürmek,Cilt
Dondurma|Külah,Soğuk,Top,Yaz,Maraş
Karpuz|Yaz,Kırmızı,Çekirdek,Yeşil,Meyve
Mangal|Kömür,Et,Köfte,Izgara,Piknik
Piknik|Çimen,Sepet,Örtü,Mangal,Doğa
Karaoke|Şarkı,Mikrofon,Söylemek,Ekran,Söz
Konser|Sahne,Şarkıcı,Bilet,Müzik,Seyirci
Gitar|Tel,Çalmak,Akor,Müzik,Pena
Davul|Vurmak,Baget,Ritim,Zurna,Ses
DJ|Müzik,Parti,Mikser,Çalmak,Kulüp
Dans|Müzik,Hareket,Pist,Oynamak,Ritim
Sinema|Film,Perde,Bilet,Salon,Patlamış mısır
Korku filmi|Korkmak,Hayalet,Gece,Çığlık,Film
Dizi|Bölüm,Sezon,Televizyon,Final,İzlemek
Fragman|Film,Tanıtım,Kısa,Video,Sinema
Sihirbaz|Şapka,Tavşan,Numara,Değnek,Gösteri
Palyaço|Burun,Sirk,Kırmızı,Güldürmek,Makyaj
Süper kahraman|Pelerin,Güç,Kötü,Kurtarmak,Maske
Hayalet|Korku,Ruh,Beyaz,Görünmez,Ev
Uzaylı|Uzay,UFO,Yeşil,Gezegen,Mars
Robot|Makine,Metal,Yapay zeka,Teknoloji,Programlamak
Dinozor|Fosil,Soyu tükenmiş,Büyük,Sürüngen,Jurassic
Ejderha|Ateş,Kanat,Masal,Pullar,Uçmak
Saat|Zaman,Akrep,Yelkovan,Dakika,Kol
Takvim|Gün,Ay,Yıl,Tarih,Duvar
Ayna|Yansıma,Cam,Bakmak,Görüntü,Duvar
Şemsiye|Yağmur,Açmak,Islanmak,Kapamak,Sap
Gözlük|Göz,Cam,Görmek,Numara,Çerçeve
Diş fırçası|Macun,Ağız,Sabah,Banyo,Fırçalamak
Çorap|Ayak,Giymek,Çift,Tek,Ayakkabı
Pijama|Uyku,Gece,Yatak,Giymek,Takım
Alarm|Saat,Uyanmak,Sabah,Çalmak,Erteleme
Horlamak|Uyku,Ses,Burun,Gece,Yatak
Rüya|Uyku,Gece,Görmek,Kabus,Tabir
Kabus|Rüya,Korku,Gece,Uyanmak,Kötü
Hapşırmak|Burun,Çok yaşa,Grip,Ses,Mendil
Hıçkırık|Su,Korkutmak,Nefes,Hık,Durmak
Gıdıklamak|Gülmek,Ayak,Parmak,Kol altı,Dokunmak
Esnemek|Uyku,Ağız,Yorgun,Sıkılmak,Bulaşıcı
Dedikodu|Konuşmak,Arkadan,Söylenti,Laf,Haber
Kıskançlık|Sevgili,Duygu,Haset,Yeşil,Başkası
Sınav kağıdı|Not,Kalem,Soru,Cevap,Teslim
Zam|Fiyat,Artış,Maaş,Para,Pahalı
Maaş|Para,İş,Ay,Ödeme,Banka
Kredi kartı|Banka,Borç,Ödeme,Şifre,Limit
İndirim|Fiyat,Yüzde,Kampanya,Ucuz,Mağaza
Kargo|Paket,Teslimat,Kurye,Sipariş,Takip
`.trim().split('\n');

export const TABU = RAW.map((line) => {
  const [word, banned] = line.split('|');
  return { word: word.trim(), banned: banned.split(',').map((s) => s.trim()) };
});
