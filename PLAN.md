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

1. **Boş arsayı eve çeviririz:** boş arsa, havada çizilen ölçüler; kaydırdıkça ev yükselir. Beş aşama: arsa, zemin, kaba yapı, cephe, anahtar.
2. **Ne yaparız:** villa, küçük site, taş ev yenileme, arsa incelemesi.
3. **Nasıl çalışırız:** tek muhatap, açık hesap, imzasız değişiklik yok, yazılı takvim.
4. **Ortaya çıkan evler:** sonuç; yan yana 3D evler, "Bütün evler" hepsini açar.
5. **Gölgesi olan evler:** firmanın adını anlatan kemerli duvar.
6. **Dokunduğunuz her yer:** malzemeler, yana kaydırılan duvarda.
7. **Bize ulaşın:** ara, WhatsApp, yaz. Telefonda bu üç düğme sayfa boyunca altta durur.

## Hız kuralları

- Yalnız ekrandaki ve komşu kareler açık durur; bölümden uzaklaşınca bırakılır (`lib/motion/frames.ts`).
- Azaltılmış hareket isteyen cihazda kareler hiç indirilmez, durağan resimler kalır.
- Ekranı yalnız açılış ve kemerler tutar; yeni bölüm eklenirse tutmaz.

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
