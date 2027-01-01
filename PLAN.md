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

1. **Açılış filmi:** aile ışıklı yoldan yürüyüp evine girer, drone yükselir, ev ve deniz birlikte görünür. On beş saniye, kendiliğinden başlar, bir kez oynar; başlık ve düğme ilk andan yerindedir ve kımıldamaz. Sayfa beklemeden kayar. Gündüz ve gece seçilince aynı bakışın resmi gelir.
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

## Sıradaki işler

Önem sırasıyla.

1. **Gerçek telefonda deneme:** Akıcılık, ısınma, güneş altında okunurluk.

## Gerçek firma gelince

1. Ad, logo rengi, metinler; evler, durumları, resimleri ve ölçüleri (`content/collection.json`).
1. Telefon ve WhatsApp numarası: `site.config.ts` içinde `contact`, sonra `live: true`.
2. Çalışan form: gelen mesaj firmanın e-postasına düşer.
3. Kendi alan adı ve arama motorlarına açma (demo boyunca kapalı).
4. Kişisel veri ve çerez metinleri.
5. İstenirse üçüncü dil.
