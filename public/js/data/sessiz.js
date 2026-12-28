// Sessiz sinema önerileri. Karşı takım bunlardan birini seçer ya da kendisi yazar.
const list = (s) => s.trim().split('\n').map((x) => x.trim()).filter(Boolean);

export const SESSIZ = {
  film: {
    label: 'Film ve dizi', emoji: '🎬',
    items: list(`
Hababam Sınıfı
G.O.R.A.
Vizontele
Eşkıya
Recep İvedik
Organize İşler
Babam ve Oğlum
Yedinci Koğuştaki Mucize
Kolpaçino
Düğün Dernek
Eyyvah Eyvah
Selvi Boylum Al Yazmalım
Tosun Paşa
Neşeli Günler
Ayla
Müslüm
Kurtlar Vadisi
Ezel
Muhteşem Yüzyıl
Aşk-ı Memnu
Behzat Ç.
Avrupa Yakası
Leyla ile Mecnun
Çukur
Yalı Çapkını
Kızılcık Şerbeti
Diriliş Ertuğrul
Yaprak Dökümü
Gibi
Masumlar Apartmanı
Arka Sokaklar
Titanic
Harry Potter
Yüzüklerin Efendisi
Matrix
Joker
Örümcek Adam
Batman
Aslan Kral
Buz Devri
Shrek
Karayip Korsanları
Hızlı ve Öfkeli
Jurassic Park
Başlangıç
Yıldızlararası
Esaretin Bedeli
Forrest Gump
Gladyatör
Rocky
Terminatör
Breaking Bad
Game of Thrones
La Casa de Papel
Squid Game
Stranger Things
Friends
Peaky Blinders
Prison Break
Wednesday
The Walking Dead
Vikingler
Narcos
Evde Tek Başına
`),
  },
  sarki: {
    label: 'Şarkı', emoji: '🎵',
    items: list(`
Şımarık
Kuzu Kuzu
Dudu
Yolla
Firuze
Gidiyorum
Arkadaşım Eşek
Domates Biber Patlıcan
Gülpembe
Ele Güne Karşı
Sakin Ol
Bambaşka Biri
Aya Benzer
İsyankar
Everyway That I Can
İstanbul'da Sonbahar
Senden Daha Güzel
Bir Derdim Var
Martılar
Janti
Düm Tek Tek
Bangır Bangır
Afedersin
Mavi Mavi
Nilüfer
Yemin Ettim
Tamirci Çırağı
Elfida
Felaket
Öyle Kolaysa
Love Me Back
Shake It Up Şekerim
Despacito
Macarena
Gangnam Style
Shape of You
Bohemian Rhapsody
Billie Jean
Thriller
Umbrella
Bad Romance
Hello
We Will Rock You
Waka Waka
Blinding Lights
Baby
Uptown Funk
Believer
Dance Monkey
Titanium
Dancing Queen
Jingle Bells
Last Christmas
All I Want for Christmas Is You
Happy
Toxic
Barbie Girl
Shake It Off
Flowers
Espresso
`),
  },
  unlu: {
    label: 'Ünlü kişi', emoji: '⭐',
    items: list(`
Tarkan
Sezen Aksu
Barış Manço
Ajda Pekkan
Müslüm Gürses
İbrahim Tatlıses
Hadise
Ezhel
Cem Yılmaz
Kemal Sunal
Şener Şen
Ata Demirer
Şahan Gökbakar
Kıvanç Tatlıtuğ
Kenan İmirzalıoğlu
Haluk Bilginer
Acun Ilıcalı
Arda Güler
Hakan Çalhanoğlu
Arda Turan
Fatih Terim
Yusuf Dikeç
Ebrar Karakurt
Nusret
CZN Burak
Messi
Cristiano Ronaldo
Neymar
Michael Jackson
Elvis Presley
Charlie Chaplin
Mr. Bean
Einstein
Leonardo da Vinci
Usain Bolt
Michael Jordan
Muhammed Ali
Mike Tyson
Elon Musk
Taylor Swift
Rihanna
Shakira
Eminem
Leonardo DiCaprio
Johnny Depp
The Rock
Arnold Schwarzenegger
Jackie Chan
Bruce Lee
Tom Cruise
MrBeast
Khaby Lame
Napolyon
Kleopatra
`),
  },
  karakter: {
    label: 'Ünlü karakter', emoji: '🦸',
    items: list(`
Polat Alemdar
Memati
Ramiz Dayı
Bihter
Hürrem Sultan
Kanuni Sultan Süleyman
İnek Şaban
Mahmut Hoca
Arif Işık
Burhan Altıntop
İsmail Abi
Yamaç Koçovalı
Baran
Asım Noyan
Recep İvedik
Keloğlan
Nasreddin Hoca
Walter White
Jon Snow
Profesör
Thomas Shelby
Eleven
Wednesday Addams
Sherlock Holmes
Harry Potter
Voldemort
Joker
Batman
Örümcek Adam
Süpermen
Hulk
Iron Man
Kaptan Amerika
Thor
Darth Vader
Yoda
James Bond
Jack Sparrow
Gandalf
Gollum
Forrest Gump
Rocky
Terminatör
Indiana Jones
Shrek
Simba
Mickey Mouse
Pikaçu
Süper Mario
Tom ve Jerry
Temel Reis
Şirinler
Sünger Bob
Kral Şakir
Pembe Panter
Tarzan
Pinokyo
Kırmızı Başlıklı Kız
Drakula
`),
  },
};

export const SESSIZ_KATEGORI = Object.keys(SESSIZ);
