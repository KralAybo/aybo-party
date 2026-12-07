# Aybo Party Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Tek telefondan oynanan, Netlify'da yayınlanan, iPhone ana ekranına eklenebilen "Aybo Party" turnuva ve mini oyun uygulaması.

**Architecture:** Derleme adımı olmayan vanilla JS (ES modülleri) tek sayfa uygulama; durum localStorage'da. Saf mantık modülleri (puanlama, sıra, havuz, kura) Node'un yerleşik test koşucusuyla test edilir. Spotify playlist okuma bir Netlify Function'da (`playlist`), Spotify'ın gömülü playlist sayfasındaki `__NEXT_DATA__` JSON'undan şarkıları çıkarır.

**Tech Stack:** HTML/CSS/JS (ES2022 modülleri), Node 20 `node --test`, Netlify Functions (ESM), PWA manifest. Yazı tipleri Google Fonts: Lilita One, Nunito.

**Spec:** `docs/superpowers/specs/2026-12-07-aybo-party-design.md`

## Global Constraints

- Arayüz dili Türkçe. Uygulama adı "Aybo Party", her sayfanın altında "made by Aybo".
- Renkler: zemin `#FFC928`, aksiyon `#D7262E`, doğru/puan `#17804A`, metin `#2A1A0C`, kart `#FFF8E6`. Karanlık mod yok.
- Düğmeler en az 44px yüksek, metin en az 13px, girişler 16px (iOS yakınlaştırmasın).
- Kimse hesap açmaz; dış kütüphane yok (fontlar hariç).
- Gizli bilgiler (şarkı sahibi, gizli kelime, hedefin cevabı, kura) perde ekranı açılmadan görünmez.
- Şarkıyı Bil çalarken şarkı adı ve sanatçı görünmez.
- Ceza turnuva başladıktan sonra değiştirilemez. Aybo'nun önerisi metni (birebir): "Sonuncu, bir hafta boyunca WhatsApp, Instagram ve TikTok'ta birincinin seçtiği bir fotoğrafını profil fotoğrafı yapar. Süre dolmadan değiştirirse ceza baştan başlar."
- Turnuva sırası: bowling, tabu, hikaye (puansız), dj, sarkiyi-bil, karaoke, taniyoruz, grubun-en (puansız), noel-baba (puansız); gizli-kelime bütün gün ±1.
- Sıralama puanı: N oyuncuda 1. N puan … sonuncu 1; eşitler yüksek olanı alır. Joker o etkinliğin sıralama puanını ×2 yapar, kişi başı 1.
- En az 3 oyuncu. İçerik: ≥150 Tabu kartı, ≥150 tanıyoruz sorusu, ≥80 grubun-en sorusu.

## Review Focus

1. **Geçersiz/özel playlist linki veya fonksiyon hatası:** Anlaşılır Türkçe hata, elle şarkı ekleme yedeği; havuz adımı en az 10 şarkıyla tamamlanmış sayılır. (Task 6 testi)
2. **Uygulama oyunun ortasında kapanıp açılırsa:** Turnuva mevcut etkinlikten devam eder, tamamlanan etkinliklerin puanı kaybolmaz. (Task 2 testi)
3. **Aynı ya da boş oyuncu ismi:** Kaydedilmez, satır içi uyarı. (Task 6 testi)
4. **Puan eşitliği (etkinlikte ve genelde):** Etkinlikte eşitler aynı puanı alır, genelde final ekranı eşitliği gösterip kazananı elle seçtirir. (Task 3 testi)
5. **localStorage kullanılamıyorsa (gizli sekme):** Uygulama bellekte çalışır, üstte "İlerleme kaydedilmeyecek" uyarısı. (Task 2 testi)

---

### Task 0: Spike — playlist fonksiyonu ve iPhone çalma testi (KAPI)

**Files:**
- Create: `package.json` (`"type":"module"`, script `test: node --test`), `netlify.toml` (publish `public`, functions `netlify/functions`), `.gitignore`
- Create: `netlify/functions/playlist.mjs`, `lib/spotify.js`
- Create: `public/spike.html`
- Test: `test/spotify.test.js`, `test/fixtures/embed-sample.html`

**Interfaces:**
- Produces: `parsePlaylistId(input: string): string | null` (playlist linki, `spotify:playlist:` URI veya çıplak 22 karakterlik kimlik kabul eder; `?si=` yok sayılır).
- Produces: `extractTracks(html: string): { name: string, tracks: Array<{ id: string, title: string, artist: string, previewUrl: string|null }> }` — `__NEXT_DATA__` içinde `uri` değeri `spotify:track:` ile başlayan nesneleri özyinelemeli arar; `title`, `subtitle` (sanatçı), `audioPreview.url` alanlarını okur. Bulamazsa `Error('NO_TRACKS')`.
- Produces: `GET /.netlify/functions/playlist?id=<id>` → 200 `{name, tracks}` | 400 `{error:'BAD_ID'}` | 502 `{error:'FETCH_FAILED'|'NO_TRACKS'}`; `fetch('https://open.spotify.com/embed/playlist/<id>')`.

- [ ] **Step 1:** Fixture olarak `embed-sample.html`'i, gerçek yapıya benzeyen elle yazılmış bir `__NEXT_DATA__` ile oluştur (2 şarkı, biri `audioPreview` olmadan). Testler: `parsePlaylistId('https://open.spotify.com/playlist/4aUQ8sjHUIjwAHG4WOUTXm?si=x') === '4aUQ8sjHUIjwAHG4WOUTXm'`, `parsePlaylistId('merhaba') === null`, `extractTracks(fixture).tracks.length === 2`, ikinci şarkıda `previewUrl === null`, `__NEXT_DATA__` yoksa `NO_TRACKS` hatası.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** `lib/spotify.js` ve fonksiyonu yaz.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** `spike.html`: link kutusu → fonksiyondan şarkı listesi (sayı + ilk 5 isim) → "Rastgele çal" düğmesi `previewUrl`'i gizli `<audio>` ile çalar; `previewUrl` yoksa üstü kapalı Spotify embed iframe'ine (`open.spotify.com/embed/track/<id>`) düşer; "Cevabı göster" adı açar.
- [ ] **Step 6:** Commit, GitHub `KralAybo/aybo-party`'ye push, Netlify'a bağlandığını doğrula.
- [ ] **Step 7 (KAPI):** Ayberk iPhone'da `spike.html`'i dener: (a) şarkılar geliyor mu ve gerçek kimlikler var mı, (b) önizleme çalıyor mu ve nereden başlıyor, (c) ses gelmeden ad görünüyor mu. Başarısızsa durup tasarıma dön.

### Task 1: Uygulama iskeleti, tema, PWA

**Files:**
- Create: `public/index.html`, `public/css/theme.css`, `public/js/main.js`, `public/js/router.js`, `public/manifest.webmanifest`, `public/icons/icon.svg`, `public/icons/icon-180.png`, `public/icons/icon-512.png`
- Test: `test/router.test.js`

**Interfaces:**
- Produces: `router.parse(hash: string): { view: string, param: string|null }` (`#oyun-tabu` → `{view:'oyun', param:'tabu'}`, boş → `{view:'ana', param:null}`), `router.go(view, param?)`, `router.on(handler)`.

- [ ] **Step 1:** `router.parse` testleri yaz → FAIL → uygula → PASS.
- [ ] **Step 2:** `theme.css`: Global Constraints renkleri ve ölçüleri, çıkartma kartları (2.5px koyu kenar, 3px ofset gölge), ışık zinciri, konfeti ve `prefers-reduced-motion` kuralı, safe-area dolgusu.
- [ ] **Step 3:** Simge: sarı zemin, kırmızı yıldızlı kırmızı-yeşil ağaç, altında "AYBO" (SVG); PNG'leri SVG'den üret. `index.html`'de `apple-touch-icon`, `apple-mobile-web-app-capable`, `theme-color #FFC928`, manifest bağlantısı.
- [ ] **Step 4:** Commit.

### Task 2: Durum ve kayıt

**Files:**
- Create: `public/js/store.js`
- Test: `test/store.test.js`

**Interfaces:**
- Produces: `createStore(backend?: Storage): { get(): State, set(patch: Partial<State>): void, reset(): void, persistent: boolean }`. Anahtar `aybo-party-v1`. Backend erişimi hata atarsa bellek içi çalışır ve `persistent=false`.
- Produces `State`: `{ tournament: Tournament|null, santa: Record<string,string>|null }`
- `Tournament`: `{ players: {id,name}[], penalty: {text: string, locked: boolean}, setup: { djSongs: {id,title,artist,ownerId}[], pool: Track[], words: Record<pid,{word,chooserId}> }, sequence: string[], index: number, results: Record<activityId,{ raw: Record<pid,number>|null, joker: pid[] }>, wordScore: Record<pid,number>, status: 'setup'|'running'|'done', progress: Record<activityId, any> }`

- [ ] **Step 1:** Testler: set/get kalıcılığı (sahte Storage), yeni store'un eski veriyi okuması (yeniden açılış), `setItem` hata atınca `persistent===false` ve get/set çalışmaya devam eder → FAIL → uygula → PASS. Commit.

### Task 3: Puanlama

**Files:**
- Create: `public/js/scoring.js`
- Test: `test/scoring.test.js`

**Interfaces:**
- Produces: `rankingPoints(raw: Record<pid,number>): Record<pid,number>`; `totals(t: Tournament, games: Registry): Record<pid,number>` (puanlı etkinlikler: sıralama puanı, joker ×2; artı `wordScore`); `standings(t, games): {pid,total,rank}[]` (eşit toplam aynı rank); `finalResult(t, games): { champions: pid[], lasts: pid[] }`.

- [ ] **Step 1:** Testler: `rankingPoints({a:10,b:7,c:3,d:1})` → `{a:4,b:3,c:2,d:1}`; `rankingPoints({a:5,b:5,c:2})` → `{a:3,b:3,c:1}`; joker ×2; puansız etkinlik toplama girmez; `wordScore` eklenir; eşit toplamda `champions.length===2` → FAIL → uygula → PASS. Commit.

### Task 4: Yardımcılar (sıra, karıştırma, havuz, kura)

**Files:**
- Create: `public/js/util.js`
- Test: `test/util.test.js`

**Interfaces:**
- Produces: `shuffle<T>(arr: T[], rng=Math.random): T[]` (kopya), `fairOrder(ids: string[], rounds: number, rng?): string[]` (her kimlik `rounds` kez, art arda tekrar yok), `mergePool(lists: Track[][]): Track[]` (kimliğe, yoksa küçük harfli `title|artist`'e göre tekilleştirir), `sample(arr, n, rng?)`, `derangement(ids: string[], rng?): Record<string,string>` (kimse kendine çıkmaz, 3 kişide de çalışır), `closest(guesses: Record<pid,number>, answer: number): pid[]`.

- [ ] **Step 1:** Testler (sabit rng ile): `fairOrder(['a','b','c'],2)` uzunluk 6, her biri 2 kez, komşular farklı; `mergePool` aynı şarkıyı tek tutar; `derangement` 3 ve 5 kişide 200 denemede kimse kendine çıkmaz; `closest({a:3,b:7,c:7},6)` → `['b','c']` → FAIL → uygula → PASS. Commit.

### Task 5: Ortak arayüz parçaları

**Files:**
- Create: `public/js/ui.js`, `public/css/ui.css`

**Interfaces:**
- Produces: `h(tag, attrs, ...children): HTMLElement` (metinler `textContent` ile), `curtain(el, nextName: string): Promise<void>` (tam ekran kırmızı "🙈 Telefonu <ad>'e ver" + "Ben <ad>, aç"), `rulesSheet(game)` (❓), `confetti()`, `timer(el, seconds, onEnd): {stop()}`, `playerPicker(players, {multi}): Promise<pid|pid[]>`, `secretInput(el, {label, placeholder}): Promise<string>`.

- [ ] **Step 1:** Uygula; `spike.html` yerine geçici `dev.html`'de her parçayı göster, iPhone genişliğinde (390px) gözle kontrol et. Commit.

### Task 6: Ana sayfa ve hazırlık

**Files:**
- Create: `public/js/views/home.js`, `public/js/views/setup.js`, `public/js/views/ideas.js`, `public/js/setup-validate.js`
- Test: `test/setup-validate.test.js`

**Interfaces:**
- Consumes: store, `fetch('/.netlify/functions/playlist?id=')`, `parsePlaylistId`, `mergePool`, `curtain`, `secretInput`.
- Produces: `validatePlayers(names: string[]): { ok: boolean, error?: string }` (≥3, boş yok, büyük/küçük harf duyarsız tekrar yok); `setupStatus(t): { players, penalty, dj, pool, words: boolean, ready: boolean }` (havuz ≥10 şarkı; DJ herkes 5 şarkı; kelime herkes için).
- Ana sayfa en üstte "📲 Ana ekrana ekle" rehber kartı (spec §7; `navigator.standalone === true` ise gizli), rehber ayrıca `#rehber` görünümünde tam ekran adım adım.
- Ana sayfa: Yılbaşı Turnuvası kartı (Hazırlık / Başlat-Devam et), Mini Games listesi, Oyun Fikirleri (Bowling, Karaoke), soluk tıklanmaz "Kendi Turnuvanı Oluştur — Yakında", ışık zinciri.
- Hazırlık adımları: oyuncular → ceza (alan + "💡 Aybo'nun önerisi" → metin + "Bu cezayı seç"; boş olamaz) → DJ şarkıları (elden ele, kişi başı 5) → şarkı havuzu (linkler, yükleniyor/hata, elle ekleme) → gizli kelimeler (sağdakine yaz, sonra sahibi görür). Eksik adım işaretli, `ready` değilken Başlat pasif.

- [ ] **Step 1:** Testler: `validatePlayers(['Ayberk','ayberk','Emir'])` hata; `['A','','B']` hata; 2 kişi hata; `setupStatus` havuz 9 şarkıda `pool:false` → FAIL → uygula → PASS.
- [ ] **Step 2:** Görünümleri uygula; geçersiz playlist linkinde "Bu playlist okunamadı. Herkese açık olduğundan emin ol ya da şarkıları elle ekle." mesajı.
- [ ] **Step 3:** Commit.

### Task 7: Turnuva akışı, tablo, final

**Files:**
- Create: `public/js/views/tournament.js`, `public/js/views/scoreboard.js`, `public/js/views/final.js`, `public/js/games/index.js`

**Interfaces:**
- Produces registry `GAMES: Record<id, { id, title, scored: boolean, phone: boolean, rules: string, mount(el, ctx): void }>`; `ctx = { players, mode: 'tournament'|'mini', setup, progress, saveProgress(obj), finish(raw: Record<pid,number>|null) }`.
- Akış: başlarken ceza ekranı (kilitlenir) → her etkinlik başlangıç kartı (kurallar, puansızsa "Bu etkinlik puansızdır", puanlıysa joker bildirme) → `mount` → `finish` → sıralama puanı + konfeti → sonraki. Üst çubukta her zaman "Tablo" ve "🤫 Gizli kelime".
- Mini mod: hazırlık gerektiren oyunlar (DJ şarkıları, şarkı havuzu, gizli kelimeler) kendi hazırlık adımını Task 6'daki aynı bileşenlerle oyunun içinde çalıştırır; sonuç genel tabloya yazılmaz.
- Final: şampiyon(lar), sonuncu(lar), eşitlikte "Tek tur Tabu ya da taş-kâğıt-makas" + elle seçim, ceza metni.

- [ ] **Step 1:** Uygula; sahte iki oyunla (biri puanlı biri puansız) uçtan uca elle dene: kapat-aç sonrası aynı etkinlikten devam. Commit.

### Task 8: Basit oyunlar — Bowling, Karaoke, Tek kelime hikâye, Grubun en, Kulaktan kulağa, Gizli Noel Baba, Gizli kelime

**Files:**
- Create: `public/js/games/{bowling,karaoke,hikaye,grubun-en,kulaktan,noel-baba,gizli-kelime}.js`, `public/js/data/{grubun-en,cumleler,hikaye}.js`

**Interfaces:** her biri `GAMES` kaydı, `mount(el, ctx)`.
- Bowling: kişi başı skor girişi + strike(+1)/kanal(−1) ±; `raw = skor + ek`.
- Karaoke: `fairOrder`; havuzdan 10 öneri, "🔄 Yeni öner", dokunarak seç ya da elle yaz; perde ile diğerleri gizli 1-10; "Yarıda bıraktı" −1; `raw = ortalama + ek`.
- Hikâye: rastgele başlangıç cümlesi + konuşma sırası; `finish(null)`.
- Grubun en: ≥80 soru, 3-2-1 geri sayım; `finish(null)`.
- Kulaktan kulağa (sadece mini): ilk kişi cümle yazar ya da "🎲 Rastgele cümle"; gizlenir; "Orijinali göster".
- Gizli Noel Baba: mini modda kura (`derangement`, perdeyle herkes kendi sonucunu görür, `state.santa`'ya kaydedilir); turnuvada hediye açma sırası, `finish(null)`.
- Gizli kelime: "Yakaladım" (yakalayan, yakalanan, grup onayı → ±1; yanlışsa yakalayan −1); gün sonu bildirimi (kişi başı adet → +1'er), `wordScore`'a yazar.

- [ ] **Step 1:** Uygula, her oyunu mini ve turnuva modunda bir tur oyna. Commit.

### Task 9: Tabu

**Files:** Create `public/js/games/tabu.js`, `public/js/data/tabu.js` (≥150 kart `{word, banned:[5]}`), Test `test/data.test.js`

- [ ] **Step 1:** Test: her kartta 5 yasak kelime, kelimeler tekil, ≥150 kart → FAIL → veri yaz → PASS.
- [ ] **Step 2:** Oyun: `fairOrder` anlatıcı, 60 sn `timer`, Bildi (bilen seçilir: bilen +1, anlatan +1) / Tabu (anlatan −1) / Pas (anlatan −1), istenildiği kadar tur, "Bitir". Commit.

### Task 10: Bu şarkıyı kim ekledi?

**Files:** Create `public/js/games/dj.js`

- Hazırlıktaki `djSongs` karışık; "Spotify'da aç" → `https://open.spotify.com/search/<encodeURIComponent(title+' '+artist)>`; perdeyle herkes gizli tahmin (sahibi de seçer, puanlanmaz); açıklama: doğru +1, kimse bilmezse sahibi +1; "İtiraz" → kanıt yok: sahibi −2, kanıt var: itiraz eden −1.
- [ ] **Step 1:** `util.test.js`'e `djRoundScore(guesses, ownerId): Record<pid,number>` testleri ekle (kimse bilmezse sahibi +1; sahibin tahmini sayılmaz) → FAIL → uygula → PASS. Oyunu bağla. Commit.

### Task 11: Şarkıyı Bil

**Files:** Create `public/js/games/sarkiyi-bil.js`, `public/js/player.js`

**Interfaces:** `createPlayer(): { play(track): Promise<void>, stop(), reveal(): void }` — `previewUrl` varsa gizli `<audio>`, yoksa üstü kapalı embed; en fazla 30 sn.
- Ekran: yeşil "🎵 Çalıyor..." + müzik çubukları; "İsmi bilen", "Sanatçıyı bilen" (oyuncu seç, +1'er), "Yanlış" (o şarkıda kilit); "Cevabı göster"; "Sonraki". Aynı şarkı bir turnuvada iki kez çıkmaz; çalmayan şarkı atlanır.
- [ ] **Step 1:** Uygula, iPhone'da 5 şarkı oyna. Commit.

### Task 12: Birbirimizi ne kadar tanıyoruz?

**Files:** Create `public/js/games/taniyoruz.js`, `public/js/data/sorular.js` (≥150 soru `{type, text, points, options?}`; türler `ikisi`, `sayi`, `acik`, `kanitli`, `ikidogru`, `kendine`, `siralama`, `senaryo`; zor türler 2 puan)

- Akış: `fairOrder` hedef; tür ve soru rastgele (tekrarsız); hedef gizli cevap (`ikidogru`: 3 cümle + yalan seçimi; `siralama`: 4 maddeyi sırala); perdeyle herkes gizli tahmin; açıklama; otomatik kontrol (`ikisi`, `ikidogru`, `siralama`), en yakın (`sayi`, `kanitli`, `kendine` → `closest`), elle işaret (`acik`, `senaryo`); hedef bonusu: 1-2 kişi bildiyse +1 (`sayi`, `kanitli` hariç); sınırsız "Pas".
- [ ] **Step 1:** `test/data.test.js`'e: ≥150 soru, her tür en az 10, `points` 1 veya 2 ve zor türlerde 2; `util.test.js`'e `targetBonus(correct: number): 0|1` (1 veya 2 ise 1) → FAIL → uygula → PASS. Oyunu bağla. Commit.

### Task 13: Son kontrol ve yayın

- [ ] **Step 1:** `npm test` hepsi PASS.
- [ ] **Step 2:** Netlify'da canlı: iPhone Safari'de ana ekrana ekle, tam ekran açılıyor mu, simge doğru mu.
- [ ] **Step 3:** 3 sahte oyuncuyla turnuvanın tamamını baştan sona oyna: hazırlık → 9 etkinlik → final; ortada uygulamayı kapatıp aç.
- [ ] **Step 4:** `spike.html` ve `dev.html`'i kaldır, commit, push.
