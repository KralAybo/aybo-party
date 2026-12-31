export const NIGHT = ['tabu', 'sessiz-sinema', 'ayni-kelime', 'bomba', 'kulaktan', 'dj', 'sarkiyi-bil', 'karaoke', 'hikaye', 'taniyoruz', 'casus', 'grubun-en', 'sherlock', 'noel-baba'];

export const AYBO_PENALTY = "Sonuncu, bir hafta boyunca WhatsApp, Instagram ve TikTok'ta birincinin seçtiği bir fotoğrafını profil fotoğrafı yapar. Süre dolmadan değiştirirse ceza baştan başlar.";

export const CATALOG = {

  tabu: {
    desc: 'Takımlı Tabu: yasak kelimeleri kullanmadan takımına anlat, karşı takım seni kontrol eder.',
    title: 'Tabu', emoji: '🗣️', scored: true, phone: true,
    rules: [
      'İki takım (🔴 Kırmızı, 🟢 Yeşil) sırayla anlatır, her tur 60 saniye. Takımlar hazırlıkta kurulur.',
      'Telefonu karşı takımdan biri tutar: ekranı anlatıcıya gösterir, tabu yaparsa yakalar ve düğmelere o basar.',
      'Kartın üstündeki kelimeyi, altındaki 5 yasak kelimeyi kullanmadan anlat. Kendi takımın tahmin eder.',
      'Her doğru bilinen kelime takıma +1. Her tabu −1.',
      'Her anlatıcının her turda 3 pası ücretsiz, 4. pastan itibaren her pas −1.',
      'Takımın puanı takımdaki herkese yazılır. Ekranın sol üstünde Kırmızı, sağ üstünde Yeşil takımın puanı görünür.',
      '20 puana ilk ulaşan kazanır, ama eşit tur kuralı var: diğer takım aynı sayıda tur oynamadıysa son bir tur hakkı alır. Sonunda puanı yüksek olan kazanır, eşitlikte birer tur daha oynanır.',
      '4 kişiden az oyuncu varsa takımsız oynanır: bilen +1, anlatan +1, tabu −1, pas kuralları aynı.',
    ],
  },
  'sessiz-sinema': {
    desc: 'Takımlı sessiz sinema: karşı takımın seçtiği filmi, şarkıyı ya da ünlüyü konuşmadan anlat.',
    title: 'Sessiz sinema', emoji: '🎭', scored: true, phone: true,
    rules: [
      'Takımlar Tabu ile aynı. Takımlar sırayla anlatır, her takım 6 tur oynar, her tur 90 saniye.',
      'Telefonu karşı takımdan biri alır. Karşı takım kategori seçer (🎬 Film ve dizi, 🎵 Şarkı, ⭐ Ünlü kişi, 🦸 Ünlü karakter), uygulamanın önerisini alır ya da kategoriye uygun bir şeyi kendisi yazar. Anlatanın takımı bu sırada ekrana bakmaz.',
      'Anlatıcı perdeyi açıp yalnız kendisi bakar, sonra konuşmadan, ses çıkarmadan anlatır. Dudakla kelime söylemek ve bir şeyi göstermek yasak, kelime sayısını parmakla gösterebilir.',
      'Kendi takımı 90 saniyede bilirse takıma +1. Bilemezse ya da kural ihlali olursa puan yok. Düğmelere karşı takım basar.',
      '6 tur sonunda puanı yüksek olan takım kazanır, eşitlikte birer tur daha oynanır. Takımın puanı takımdaki herkese yazılır.',
      '4 kişiden az oyuncu varsa takımsız oynanır: herkes 3 kez anlatır, ne anlatacağını bir sonraki kişi seçer, bilen +1, anlatan +1.',
    ],
  },
  'ayni-kelime': {
    desc: 'Karşı takım bir kelime okur, 3-2-1 deyince takımın iki kişisi aynı kelimeyi söylerse puan.',
    title: 'Telepati', emoji: '🔮', scored: true, phone: true,
    rules: [
      'Takımlar Tabu ile aynı. Sıra takımlar arasında değişir, her takım 10 kelime oynar.',
      'Telefonu karşı takımdan biri tutar, ekrandaki kelimeyi yüksek sesle okur ve 3-2-1 diye sayar (uygulamada da sayaç var).',
      'Sırası gelen takımdan iki kişi 1’in sonunda akıllarına gelen ilk kelimeyi aynı anda söyler. 3 kişilik takımda ikililer sırayla değişir.',
      'İkisi aynı kelimeyi söylerse takıma +1, farklıysa puan yok. Ekleri farklı olsa da (kar / karlar) aynı sayılır, karar telefonu tutanın.',
      '10’ar kelime sonunda puanı yüksek olan takım kazanır, eşitlikte birer kelime daha oynanır. Takımın puanı takımdaki herkese yazılır.',
      'Takımsız (2–3 kişi) oynanırsa ikililer sırayla oynar, aynı kelimeyi söyleyen ikilinin ikisi de +1 alır.',
    ],
  },
  bomba: {
    desc: 'Kategoriden bir şey söyle, telefonu yanındakine ver. Bomba kimin elinde patlarsa −1.',
    title: 'Bomba', emoji: '💣', scored: true, phone: true,
    rules: [
      'Ekranda bir kategori çıkar (Futbolcu, Meyve, K ile başlayan kelime…). Bomba gizli bir sürede patlar: 20 ile 60 saniye arası, kimse bilmez.',
      'Telefonu tutan kategoriden bir şey söyler ve telefonu hemen yanındakine verir. Söylenmiş bir şey tekrar edilmez, takılan da beklemeden telefonu tutmaya devam eder.',
      'Bomba kimin elinde patlarsa −1. 8 tur oynanır.',
      'Duraklat düğmesi süreyi durdurur.',
    ],
  },
  casus: {
    desc: 'Herkes aynı gizli kelimeyi görür, casus görmez. Sırayla birer kelime söyleyin, sonra casusu bulun.',
    title: 'Casus kim?', emoji: '🕵️‍♂️', scored: true, phone: true,
    rules: [
      'Her turun başında kategori seçilir: Ünlü kişi ve karakter, Film ve dizi, Yer, Meslek, Yemek ve içecek, Hayvan ya da Rastgele.',
      'Telefon elden ele dolaşır, herkes perdenin arkasında aynı gizli kelimeyi görür. Birinin ekranında ise “Casus sensin” yazar. Casus kategoriyi görür (ekranında büyük yazar) ama kelimeyi bilmez. Kategori konuşma ekranında herkese de görünür.',
      'Kimin başlayacağını oyun rastgele seçer, casus da başlayabilir. Oturma sırasıyla herkes gizli kelimeyle ilgili tek bir kelime söyler. Söylenen tekrar edilmez.',
      'Ne çok açık ne çok uzak söyleyin: casus anlamasın ama siz de casus olmadığınızı gösterin. Casus da duyduklarına uyan bir kelime bulmaya çalışır.',
      'Tur bitince ya hep birlikte casusu seçersiniz ya da bir tur daha çevirirsiniz.',
      'Casus yakalanırsa son bir şansı var: gizli kelimeyi tahmin eder. Bilemezse casus olmayan herkes +1. Yanlış kişi seçilirse ya da casus kelimeyi bilirse casus +2.',
      'Casus istediği an kendini açıklayıp tahmin edebilir. Herkes bir kez casus olur.',
    ],
  },

  hikaye: {
    desc: 'Herkes sırayla tek kelime söyler, birlikte saçma bir hikâye kurulur.',
    title: 'Tek kelime hikâye', emoji: '📖', scored: false, phone: true,
    rules: [
      'Uygulama bir başlangıç cümlesi ve konuşma sırası verir.',
      'Sırayla herkes hikâyeye tek bir kelime ekler.',
      'Saçmaladıkça daha eğlenceli. Puan yok.',
    ],
  },
  dj: {
    desc: 'Gizlice eklenen şarkıları kimin eklediğini tahmin et.',
    title: 'Bu şarkıyı kim ekledi?', emoji: '🎵', scored: true, phone: true,
    rules: [
      'Herkesin gizlice eklediği şarkılar karışık sırayla gelir.',
      'Telefon elden ele dolaşır, herkes şarkıyı kimin eklediğini gizlice tahmin eder. Şarkının sahibi de belli olmasın diye bir tahmin seçer.',
      'Doğru tahmin +1. Kimse bilemezse şarkının sahibi +1.',
      'Herkes sadece gerçekten dinlediği şarkıları ekleyebilir. İtiraz edilirse sahibi kanıt gösterir: kanıt yoksa sahibi −2, kanıt varsa itiraz eden −1.',
    ],
  },
  'sarkiyi-bil': {
    desc: 'Çalan şarkının adını ve sanatçısını bil.',
    title: 'Şarkıyı Bil', emoji: '🎶', scored: true, phone: true,
    rules: [
      'Ortak havuzdan rastgele bir şarkı 30 saniye çalar. Adı gizlidir.',
      'Herkes tahminini yüksek sesle söyler. Sonra "Cevabı göster" ile şarkının adı ve sanatçısı açılır.',
      'Cevap açılınca herkes için işaretlenir: İsim ✓ / ✗, Sanatçı ✓ / ✗. Doğru bilen +1 (isim ve sanatçı ayrı ayrı).',
      'Aynı anda söylendiyse birden fazla kişi doğru işaretlenebilir. Yanlış bilen sadece işaretlenir, puan kaybetmez.',
    ],
  },
  karaoke: {
    title: 'Karaoke', emoji: '🎤', scored: true, phone: true,
    desc: 'Havuzdan sana rastgele şarkı çıkar, performansına herkes açıkça puan verir.',
    rules: [
      'Sıra uygulamadan gelir. Sırası gelen kişiye playlist havuzundan rastgele bir şarkı çıkar.',
      'Pas\'a basınca yeni şarkı verilir. Pas istendiği kadar yapılabilir.',
      'Performanstan sonra diğerleri tek ekranda, herkesin göreceği şekilde 1-10 puan verir.',
      'Şarkıyı yarıda bırakan −1. Sıralama ortalama puana göre.',
    ],
  },
  taniyoruz: {
    desc: 'Arkadaşının cevabını tahmin et, kim kimi ne kadar tanıyor görelim.',
    title: 'Birbirimizi ne kadar tanıyoruz?', emoji: '🧠', scored: true, phone: true,
    rules: [
      'Uygulama soruyu ve hedef kişiyi seçer. Hedef cevabını gizlice girer.',
      'Telefon dolaşır, herkes tahminini gizlice girer, sonra hepsi birlikte açılır.',
      'Doğru ya da en yakın tahmin sorunun puanını alır (zor sorular 2 puan).',
      'Cevabı sadece 1-2 kişi bildiyse hedef de +1 alır.',
      'Hedef istediği kadar pas diyebilir.',
    ],
  },
  'grubun-en': {
    desc: 'Grubun en ... olanını aynı anda işaret edin.',
    title: 'Grubun en...', emoji: '🃏', scored: false, phone: true,
    rules: [
      'Bir soru gelir, 3-2-1 sayılır.',
      'Herkes aynı anda grupta o soruya en uygun kişiyi işaret eder.',
      'Puan yok, sadece eğlence.',
    ],
  },
  sherlock: {
    desc: 'Evet/hayır sorularıyla tuhaf hikâyelerin sırrını çöz.',
    title: 'Sherlock', emoji: '🕵️', scored: false, phone: true,
    rules: [
      'Uygulama sırayla bir anlatıcı seçer. Hikâyenin tamamını sadece anlatıcı görür.',
      'Diğerlerine sadece ipucu gösterilir: hikâyenin sonundaki tuhaf durum.',
      'Oyuncular ne olduğunu bulmak için anlatıcıya sadece evet/hayır soruları sorar. Anlatıcı "önemsiz" de diyebilir.',
      'Her yeni hikâyede rastgele hikâyelerden ya da şifreli Aybo\'nun hikâyelerinden seçebilirsiniz. Aybo\'nun hikâyeleri için şifre her seferinde yeniden sorulur.',
      'Çözüldüğünde ya da pes edildiğinde anlatıcı çözümü herkese gösterir. Puan yok.',
    ],
  },
  'noel-baba': {
    desc: 'Gizli Noel Baba hediyeleri sırayla açılır.',
    title: 'Gizli Noel Baba', emoji: '🎁', scored: false, phone: true,
    rules: [
      'Mini Games\'ten kura çekin: herkes kime hediye alacağını gizlice görür.',
      'Turnuvada sırayla hediyeler açılır. Puan yok.',
    ],
  },
  'gizli-kelime': {
    desc: 'Gizli kelimeni fark ettirmeden söyle, başkalarını yakala.',
    title: 'Gizli kelime', emoji: '🤫', scored: true, phone: true, allDay: true,
    rules: [
      'Herkesin gizli bir kelimesi var. Gün boyu fark ettirmeden söylemeye çalış.',
      'Birini yakalarsan "Yakaladım" de: haklıysan sen +1, o −1. Haksızsan sen −1.',
      'Yakalanan kişinin kelimesi artık herkesçe bilinir: bir daha yakalanamaz ve gün sonu puanını alamaz.',
      'Gün sonunda kelimesini 5 kez fark ettirmeden söyleyen +1 alır. Daha fazla söylemek ek puan getirmez (en fazla +1).',
    ],
  },
  kulaktan: {
    desc: 'Bir cümle kulaktan kulağa fısıldanır, sondaki hâli ilk cümleyle karşılaştırılır.',
    title: 'Kulaktan kulağa', emoji: '👂', scored: false, phone: true,
    rules: [
      'İlk kişi bir cümle yazar ya da rastgele cümle alır.',
      'Cümle kulaktan kulağa fısıldanır.',
      'Son kişi duyduğunu söyleyince orijinali göster. Puan yok.',
    ],
  },
};

export const MINI_GAMES = ['tabu', 'sessiz-sinema', 'ayni-kelime', 'bomba', 'casus', 'sarkiyi-bil', 'karaoke', 'dj', 'taniyoruz', 'grubun-en', 'sherlock', 'hikaye', 'kulaktan', 'gizli-kelime', 'noel-baba'];

// Turnuvada bir oyun tekrar oynanınca sıraya "tabu#2" gibi eklenir: ayrı bir etkinlik, ayrı puan.
export const baseId = (id) => String(id).split('#')[0];
export const repeatNo = (id) => Number(String(id).split('#')[1] || 1);
export function gameInfo(id) {
  const g = CATALOG[baseId(id)];
  if (!g) return g;
  const n = repeatNo(id);
  return n > 1 ? { ...g, title: `${g.title} (${n}. kez)` } : g;
}
// Şu anki oyunun hemen arkasına aynı oyunun yeni bir kopyasını ekler.
export function addRepeat(sequence, index) {
  const base = baseId(sequence[index]);
  const n = sequence.filter((x) => baseId(x) === base).length + 1;
  const out = [...sequence];
  out.splice(index + 1, 0, `${base}#${n}`);
  return out;
}
