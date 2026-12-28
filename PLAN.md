# Site planı

Her bölüm tek bir soruyu cevaplar. Ziyaretçi projelere ve "Bize yazın" düğmesine her yerden tek dokunuşla ulaşır.

## Sayfalar

| Sayfa | Cevapladığı soru |
| --- | --- |
| Ana sayfa | Kim bunlar, ne yaparlar, bana uygunlar mı? |
| Projeler | Hangi evleri yaptılar? |
| Proje | Bu ev nasıl bir yer? Kapakta tür, alan ve kat yazar; isteyen evin içine yürür, isteyen "Bilgilere geç" der |
| Hakkımızda | Kiminle çalışacağım, iş nasıl ilerler? |
| İletişim | Nasıl yazarım? |
| Marka | Logo, renk ve dil kuralları (yalnız sayfa altından açılır) |

## Ana sayfa, yukarıdan aşağıya

1. **Vitrin:** yan yana 3D evler. Kaydır, yaklaş, çevir.
2. **Projeler:** üç ev, yan yana. Resim, ad, tür, alan. Dokununca proje açılır.
3. **Gölgesi olan evler:** firmanın adını anlatan kemerli duvar; kırmızı kemerden manzaraya geçilir. Kaydırırken ekranı tutan tek bölüm.
4. **Arsadan anahtara:** ev üç adımda kurulur; her adım firmanın bir sözünü anlatır.
5. **Dokunduğunuz her yer:** malzemeler, yana kaydırılan duvarda.
6. **Arsanızı anlatın:** iletişim.

## Hız kuralları

- Yalnız ekrandaki ve komşu kareler açık durur; bölümden uzaklaşınca bırakılır (`lib/motion/frames.ts`).
- Azaltılmış hareket isteyen cihazda kareler hiç indirilmez, durağan resimler kalır.
- Yeni bölüm eklenirse ekranı tutmaz; o hak kemerlerde kullanıldı.

## Sıradaki işler

Önem sırasıyla. İlk dördü ziyaretçinin bugün cevap bulamadığı sorulardır.

1. **Kat planları (proje sayfası):** "Odalar nasıl yerleşmiş?" Zemin ve üst kat planı, 3D modelden çizilir; kata dokununca plan değişir.
2. **Arsa soruları (iletişim):** Boş mesaj kutusu yerine üç kısa adım: arsa var mı, nasıl bir ev, ne zaman. Sonunda ad ve telefon.
3. **Telefon ve WhatsApp düğmesi:** Yazmak istemeyen doğrudan arar. Demo boyunca örnek numara, tıklanınca arama yapmaz.
4. **Sık sorulanlar (hakkımızda):** Süre, ödeme düzeni, arsası olmayan ne yapar. Rakamlar gerçek firmadan gelir, demoda uydurulmaz.
5. **Yürüyüşler:** Taş Ev ve Yamaç Evleri kapaklarına da içeri girme. Çizimi sürüyor.
6. **Gerçek telefonda deneme:** Akıcılık, ısınma, güneş altında okunurluk.
7. **Bağlantı atınca çıkan resim:** WhatsApp ve Instagram'da her sayfanın kendi resmi ve adı görünür.

## Gerçek firma gelince

1. Ad, logo rengi, metinler, proje resimleri ve ölçüler.
2. Çalışan form: gelen mesaj firmanın e-postasına düşer.
3. Kendi alan adı ve arama motorlarına açma (demo boyunca kapalı).
4. Kişisel veri ve çerez metinleri.
5. İstenirse üçüncü dil.
