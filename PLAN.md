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

## Kalan işler

1. Taş Ev ve Yamaç Evleri kapaklarına da yürüyüş.
2. Gerçek firma gelince: ad, renk, metin, proje resimleri ve çalışan bir iletişim formu.
3. Yayın adresi ve arama motorlarına açma (demo boyunca kapalı).
