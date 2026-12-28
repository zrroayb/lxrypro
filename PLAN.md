# Site planı

Sitenin iki işi var: **evlerimizi göstermek** ve **insanların bize ulaşmasını sağlamak**. Her sayfa bu ikisinden birine hizmet eder; ziyaretçi her yerden tek dokunuşla arar, WhatsApp'tan yazar ya da form doldurur.

## Sayfalar

| Sayfa | Cevapladığı soru |
| --- | --- |
| Ana sayfa | Kim bunlar, ne yaparlar, bana uygunlar mı? |
| Evlerimiz | Hangi evleri var? Yedi ev, durumuna göre süzülür: satılık, yapımda, teslim edildi |
| Ev | Bu ev nasıl bir yer, nasıl sorarım? Bilgiler, resimler ya da dönen maket, altında "Bu evi sorun" |
| Hakkımızda | Kiminle çalışacağım, iş nasıl ilerler? |
| İletişim | Nasıl ulaşırım? Telefon, WhatsApp, e-posta ve form; hangi evden gelindiyse formda o ev seçili gelir |
| Marka | Logo, renk ve dil kuralları (yalnız sayfa altından açılır) |

## Ana sayfa, yukarıdan aşağıya

1. **Vitrin:** yan yana 3D evler. Kaydır, yaklaş, çevir.
2. **Evlerimiz:** üç ev, yan yana. Resim, durum, ad, tür, alan. "Bütün evler" hepsini açar.
3. **Gölgesi olan evler:** firmanın adını anlatan kemerli duvar; kırmızı kemerden manzaraya geçilir. Kaydırırken ekranı tutan tek bölüm.
4. **Arsadan anahtara:** ev üç adımda kurulur; her adım firmanın bir sözünü anlatır.
5. **Dokunduğunuz her yer:** malzemeler, yana kaydırılan duvarda.
6. **Bize ulaşın:** ara, WhatsApp, yaz. Telefonda bu üç düğme sayfa boyunca altta durur.

## Hız kuralları

- Yalnız ekrandaki ve komşu kareler açık durur; bölümden uzaklaşınca bırakılır (`lib/motion/frames.ts`).
- Azaltılmış hareket isteyen cihazda kareler hiç indirilmez, durağan resimler kalır.
- Yeni bölüm eklenirse ekranı tutmaz; o hak kemerlerde kullanıldı.

## Sıradaki işler

Önem sırasıyla.

1. **Kat planları (ev sayfası):** "Odalar nasıl yerleşmiş?" Zemin ve üst kat planı, 3D modelden çizilir; kata dokununca plan değişir.
2. **Sık sorulanlar (hakkımızda):** Süre, ödeme düzeni, arsası olmayan ne yapar. Rakamlar gerçek firmadan gelir, demoda uydurulmaz.
3. **Yürüyüşler:** Taş Ev ve Yamaç Evleri kapaklarına da içeri girme. Çizimi sürüyor.
4. **Gerçek telefonda deneme:** Akıcılık, ısınma, güneş altında okunurluk.
5. **Bağlantı atınca çıkan resim:** WhatsApp ve Instagram'da her sayfanın kendi resmi ve adı görünür.

## Gerçek firma gelince

1. Ad, logo rengi, metinler; evler, durumları, resimleri ve ölçüleri (`content/collection.json`).
1. Telefon ve WhatsApp numarası: `site.config.ts` içinde `contact`, sonra `live: true`.
2. Çalışan form: gelen mesaj firmanın e-postasına düşer.
3. Kendi alan adı ve arama motorlarına açma (demo boyunca kapalı).
4. Kişisel veri ve çerez metinleri.
5. İstenirse üçüncü dil.
