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
