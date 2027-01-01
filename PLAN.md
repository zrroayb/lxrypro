# Site planı

Biz inşaat firmasıyız; evler yaptığımız işin sonucudur. Sitenin iki işi var: **ne yaptığımızı ve nasıl çalıştığımızı göstermek** ve **insanların bize ulaşmasını sağlamak**. Her sayfa bu ikisinden birine hizmet eder; ziyaretçi her yerden tek dokunuşla arar, WhatsApp'tan yazar ya da form doldurur.

## Sayfalar

| Sayfa | Cevapladığı soru |
| --- | --- |
| Ana sayfa | Kim bunlar, ne yaparlar, bana uygunlar mı? |
| Evlerimiz | Hangi evleri var? Yedi ev, durumuna göre süzülür: satılık, yapımda, teslim edildi |
| Ev | Bu ev nasıl bir yer, nasıl sorarım? Bilgiler, resimler ya da dönen maket, kat planı, altında "Bu evi sorun" |
| Hakkımızda | Kiminle çalışacağım, iş nasıl ilerler? Altında sık sorulanlar |
| İletişim | Nasıl ulaşırım? Telefon, WhatsApp, e-posta ve form; hangi evden gelindiyse formda o ev seçili gelir |
| Marka | Logo, renk ve dil kuralları (yalnız sayfa altından açılır) |

## Ana sayfa, yukarıdan aşağıya

1. **Açılış filmi:** aile ışıklı yoldan yürüyüp evine girer, drone yükselir, ev ve deniz birlikte görünür. On iki saniye, kendiliğinden başlar, bir kez oynar; başlık ve düğme ilk andan yerindedir ve kımıldamaz. Sayfa beklemeden kayar. Film 2560×1440 çizildi; bitince yerine aynı bakışın 4K resmi gelir. Yavaş internete aynı filmin hafif dosyası (`film-hafif.mp4`) gider, film yarıda takılmaz. Saat kaç olursa olsun açılış gün batımıdır; gündüz ya da gece elle seçilince aynı bakışın resmi gelir. iPhone pil tasarrufundayken filmi kendiliğinden başlatmaz: ilk dokunuşta oynar, dokunulmazsa gün batımı resmi gelir.
2. **İşlerimiz:** villa, küçük site, taş ev yenileme, kendi arsanıza ev; dört resim, dört ad.
3. **Ortaya çıkan evler:** sonuç; yan yana 3D evler, "Bütün evler" hepsini açar.
4. **Gölgesi olan evler:** firmanın adını anlatan kemerli duvar.
5. **Dokunduğunuz her yer:** malzemeler, yana kaydırılan duvarda.
6. **Bize ulaşın:** ara, WhatsApp, yaz. Telefonda bu üç düğme sayfa boyunca altta durur.

Yazı kuralı: "şöyle yaparız, böyle yaparız" denmez. Bakınca anlaşılır; yazı kısadır, işi resim anlatır.

## Hız kuralları

- Yalnız ekrandaki ve komşu kareler açık durur; bölümden uzaklaşınca bırakılır (`lib/motion/frames.ts`).
- Açılış filmi telefona ayrı ve küçük gider; ekrandan çıkınca durur, açılamazsa yerine son görüntünün resmi gelir (`lib/motion/film.ts`).
- Azaltılmış hareket isteyen cihazda kareler hiç indirilmez, durağan resimler kalır.
- Ekranı yalnız kemerler tutar; yeni bölüm eklenirse tutmaz.

## Eksikler, önem sırasıyla

**Satışı keser** (bunlar olmadan müşteriye teslim edilmez)

1. Form hiçbir yere gitmiyor; gelen talep kayboluyor.
2. Firma kendi evini ekleyemiyor, fiyatını ve durumunu değiştiremiyor: yönetim paneli yok.
3. Evlerde fiyat bilgisi ya da "fiyat sorun", konum, oda sayısı ve teslim tarihi yok.
4. Kişisel veri ve çerez metinleri hazır; gerçek firmanın bilgileri ve avukat okuması eksik (`site.config.ts`, `legal`).
5. Telefon, WhatsApp, adres, evler ve yazılar örnek; gerçek firmanınki gelecek.

**Kritik** (yayından önce)

1. Gerçek telefonda deneme yapılmadı.
2. Açılış filminin ticari kullanım izni Kling'den yazılı alınmalı; iki koşul metni birbirini tutmuyor.
3. Gerçek yayın Cloudflare'de olmalı: GitHub Pages `public/_headers` içindeki güvenlik kurallarını göndermez.

Bitenler: aranan sözlerle başlık ve açıklamalar (`content/<dil>.json`, "search"), firma, ev, sayfa yolu ve sık sorulanlar için gizli bilgiler (`lib/seo.ts`), resim açıklamaları, telefonda açılış resmi (ölçümde 4,3 saniyeden 1,7 saniyeye, canlıda 1,2), güvenlik ve önbellek kuralları, her gönderimde kendiliğinden çalışan denemeler (`npm run check`).

**Sonra**

1. Kaç kişi aradı, yazdı, form doldurdu: çerezsiz sayaç.
2. Ev başına PDF, harita, üçüncü dil.
3. Geliştirme aracında (wrangler) üç güvenlik uyarısı; siteye gitmiyor, güncellemesi beklenir.

## Yönetim paneli

Firma sahibi telefonundan girer, evini değiştirir, gelen talebi görür. Site nasıl görünüyorsa panel de öyle görünür: aynı yazı tipi, kırmızı, köşe ve boşluklar (`app/globals.css` içindeki değişkenler), aynı gündüz ve gece. Hareket yok; iş yapılan yer sakin olur.

| Ekran | Ne yapılır |
| --- | --- |
| Talepler (açılış) | Kim, hangi ev, ne yazmış; yeni, arandı, kapandı. Tek dokunuşla ara ya da WhatsApp'tan yaz |
| Evler | Sırala, gizle, durumunu değiştir: satılık, yapımda, teslim edildi |
| Ev | Ad, yazı, fiyat, oda, alan, konum, resimler; TR ve EN yan yana. Kaydetmeden önce sitedeki haliyle önizleme |
| Firma | Telefon, WhatsApp, e-posta, adres, açılış yazısı |
| Kişiler | Yönetici her şeyi, satışçı yalnız talepleri görür |

Nasıl kurulur: site bugünkü gibi hazır dosyalardan oluşur, hızı değişmez. Yanına Cloudflare üzerinde küçük bir arka taraf gelir: bilgiler D1, resimler R2, form koruması Turnstile, giriş Cloudflare Access (şifre saklanmaz, e-postaya kod gelir). Panelde "Yayınla" deyince site yeniden kurulur. `content/*.json` bugünkü biçimiyle kalır, panel aynı biçimi üretir; tasarıma dokunulmaz.

Kurallar: her istek sunucuda yetki ve biçim denetiminden geçer; resimde tür ve boyut denetlenir, ad yeniden verilir; kim neyi değiştirdi kaydı tutulur, son hale geri dönülür; talepler belirlenen süre sonunda silinir; anahtarlar depoya girmez.

Sıra:

1. Form çalışır, talep e-postaya ve panele düşer.
2. Talepler ve Firma ekranları.
3. Evler, resim yükleme, önizleme, yayınlama.
4. Kişiler, kayıt, geri dönme.

## Gerçek firma gelince

1. Ad, logo rengi, metinler; evler, durumları, resimleri ve ölçüleri (`content/collection.json`).
1. Telefon ve WhatsApp numarası: `site.config.ts` içinde `contact`, sonra `live: true`.
2. Çalışan form: gelen mesaj firmanın e-postasına düşer.
3. Kendi alan adı ve arama motorlarına açma (demo boyunca kapalı).
4. Kişisel veri ve çerez metinleri.
5. İstenirse üçüncü dil.
