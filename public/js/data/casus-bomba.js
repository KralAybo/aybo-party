const list = (s) => s.trim().split('\n').map((x) => x.trim()).filter(Boolean);

// Casus kim? Herkes aynı yeri görür, casus görmez.
export const YERLER = list(`
Hastane
Okul
Uçak
Gemi
Denizaltı
Plaj
Sinema
Berber
Kuaför
Spor salonu
Düğün salonu
Hapishane
Polis karakolu
Banka
Süpermarket
AVM
Stadyum
Restoran
Kafe
Otel
Kamp alanı
Uzay istasyonu
Kayak merkezi
Hayvanat bahçesi
Sirk
Müze
Kütüphane
Metrobüs
Vapur
Havalimanı
Taksi
Tren
Benzinlik
Lunapark
Konser
Gece kulübü
Hamam
Semt pazarı
Fırın
Kasap
Diş hekimi
Veteriner
Kışla
Ofis
Fabrika
Çiftlik
Orman
Çöl
Kuzey Kutbu
Korsan gemisi
Yılbaşı partisi
Bowling salonu
Karaoke bar
Tiyatro
Televizyon stüdyosu
Asansör
Tuvalet
Dershane
Futbol soyunma odası
Noel Baba'nın atölyesi
`);

// Bomba: kategoriden bir şey söyle, telefonu yanındakine ver.
export const KATEGORILER = list(`
Futbolcu
Meyve
Sebze
Ülke
Başkent
Türkiye'de bir şehir
Araba markası
Türk şarkıcı
Yabancı şarkıcı
Dizi
Film
Çizgi film karakteri
Hayvan
Deniz canlısı
Kuş
Renk
Meslek
Spor dalı
Futbol takımı
Süper kahraman
Tatlı
Yemek
İçecek
Kahvaltılık
Vücut parçası
Mutfak eşyası
Okul eşyası
Kıyafet
Marka
Uygulama
Oyun konsolu oyunu
Müzik aleti
Mobilya
Çiçek
Ağaç
Gezegen ya da gök cismi
İstanbul'da bir semt
Metro durağı
Kız ismi
Erkek ismi
A ile başlayan kelime
K ile başlayan kelime
S ile başlayan kelime
M ile başlayan kelime
B ile başlayan kelime
Yılbaşıyla ilgili bir şey
Plajda görülen şey
Hastanede görülen şey
Buzdolabında olan şey
Çantada taşınan şey
Uçan şey
Sarı olan şey
Kırmızı olan şey
Tekerlekli şey
İngilizce bir kelime
Bir deyim
Bir YouTuber ya da TikToker
Bir oyuncu
Bir film yönetmeni ya da şarkı yazarı
Elektronik alet
`);

// Casus kim? için ek kategoriler.
export const MESLEKLER = list(`
Doktor
Hemşire
Diş hekimi
Pilot
Kaptan
Polis
İtfaiyeci
Asker
Öğretmen
Aşçı
Garson
Berber
Kuaför
Taksici
Otobüs şoförü
Kasap
Fırıncı
Manav
Avukat
Hakim
Mühendis
Mimar
Yazılımcı
Muhasebeci
Futbolcu
Hakem
Teknik direktör
Şarkıcı
Oyuncu
Ressam
Fotoğrafçı
Gazeteci
Sunucu
YouTuber
Astronot
Bilim insanı
Veteriner
Çiftçi
Balıkçı
Postacı
Kurye
Tesisatçı
Elektrikçi
Marangoz
Terzi
Güvenlik görevlisi
Cankurtaran
Sihirbaz
Palyaço
Dedektif
`);

export const YEMEKLER = list(`
Pizza
Hamburger
Döner
Lahmacun
Pide
Mantı
Kebap
İskender
Köfte
Kokoreç
Midye dolma
Balık ekmek
Simit
Börek
Menemen
Sucuklu yumurta
Kuru fasulye
Pilav
Makarna
Sushi
Taco
Patates kızartması
Tost
Mercimek çorbası
Sarma
Karnıyarık
Çiğ köfte
Kumpir
Waffle
Baklava
Künefe
Sütlaç
Dondurma
Çikolata
Pasta
Lokum
Pamuk şeker
Patlamış mısır
Cips
Karpuz
Muz
Çay
Türk kahvesi
Ayran
Kola
Limonata
Salep
Boza
Kahvaltı tabağı
Hot dog
`);

export const HAYVANLAR = list(`
Kedi
Köpek
Aslan
Kaplan
Fil
Zürafa
Zebra
Maymun
Goril
Ayı
Panda
Kanguru
Koala
Penguen
Yunus
Köpek balığı
Balina
Ahtapot
Kaplumbağa
Timsah
Yılan
Kertenkele
Kurbağa
Kartal
Baykuş
Papağan
Güvercin
Martı
Tavuk
Horoz
Ördek
İnek
Koyun
Keçi
At
Eşek
Deve
Domuz
Tavşan
Hamster
Fare
Sincap
Kirpi
Tilki
Kurt
Geyik
Arı
Kelebek
Örümcek
Karınca
`);
