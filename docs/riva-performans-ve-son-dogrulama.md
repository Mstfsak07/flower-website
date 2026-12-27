# Riva Çiçekçilik mobil performans ve teknik doğrulama

Başlangıç sürümü `791aa4f`. Next.js 16.2.4 webpack üretim paketleri, aynı makinedeki izole PostgreSQL verileri ve aynı Chrome ile ölçüldü. Lighthouse’un mobil ve masaüstü profilleri her sürüm için üçer kez çalıştırıldı. Her çalıştırma yeni tarayıcı profiliyle başladı. Medyanlar üç koşunun ayrı ayrı sıralanmasıyla hesaplandı.

## Başlangıçtaki darboğazlar

- Mobilde ilk koşunun LCP öğesi “Sevginizi taze çiçeklerle anlatın.” başlığıydı. Üç mobil izde HTML yanıtının ilk baytı 39–54 ms, öğe çizim gecikmesi 1.070–6.890 ms aralığındaydı. Metin için görsel kaynak bekleme aşaması bulunmuyor.
- Masaüstünde üç izde de LCP, vitrindeki imza gül buketi görseliydi. Kaynak yükleme gecikmesinin medyanı 1.673 ms, aktarımın medyanı 1.258 ms ve çizim gecikmesinin medyanı 494 ms. Lighthouse faz ayrımı gerçek iz zamanını, ana LCP metriği ise simülasyonu kullanıyor.
- En ağır mobil CPU kalemi `3794` adlı React ve Next.js istemci paketindeki çalışmaydı. İzlerde paket başına script çalışma süresi yaklaşık 2,56–14,04 sn aralığındaydı. Bu toplam hydration ile birlikte diğer çalışma zamanı işlemlerini de kapsıyor. Paket 221.391 bayt ham ve 60.563 bayt gzip.
- MotionValue içeren `9349` slider paketi 126.339 bayt ham, 41.630 bayt gzip ve ağda yaklaşık 42 kB. Mobil izlerde aynı paketin script çalışma süresi yaklaşık 68–195 ms. İlk mobil koşuda Lighthouse yaklaşık 24 kB kullanılmayan JavaScript belirledi.
- Türkçe harfler için Noto Serif Latin Extended normal ve italik dosyaları toplam 424.372 bayt. Lighthouse ilk mobil izde iki render engelleyici stil dosyası raporladı. Başlangıç ağ kaydında üçüncü taraf script görülmedi.
- Önceki 13.425 ms değeri tek koşudandı. Üç yeni başlangıç koşusunun medyanı karşılaştırmanın temelidir.

## Uygulanan değişiklikler

- Ana sayfanın yerleşimi ve kart içeriği sunucu bileşenlerinde. Oturum bağlantısı, slayt kontrolleri ve görsel yedeği kendi istemci bileşenlerinde. Sepet sağlayıcısı onu kullanan sepet adresinde yükleniyor.
- Slayt geçişlerinde CSS opaklık ve ölçek animasyonu kullanılıyor. Otomatik ilerleme, duraklatma, klavye, sürükleme ve azaltılmış hareket davranışı korunuyor. Framer Motion diğer sayfalarda kullanılmaya devam edebiliyor.
- İlk masaüstü görseli erken ve yüksek öncelikle yükleniyor. Mobilde masaüstü kaynağı seçilmiyor. Next.js duyarlı boyutları, nesne kesme biçimi ve kaynak görseller korundu.
- Noto Serif 5.3.0 normal ve italik dosyalarından `ĞğİıŞş₺` için değişken ağırlıklı WOFF2 alt kümeleri üretildi. Aynı fontun diğer karakter kapsamı yedek olarak kullanılmaya devam ediyor. Alt kümeler 3.564 ve 4.360 bayt. Lisans dosyası fontlarla birlikte. Üretimde yeni bağımlılık yok.
- Ana sayfada dil, işletme bilgisi ve katalog okumaları paralel başlatılıyor.

## Lighthouse medyanları

| Ölçüt | Mobil önce | Mobil sonra | Masaüstü önce | Masaüstü sonra |
| --- | ---: | ---: | ---: | ---: |
| Lighthouse performans / 100 | 63 | 72 | 76 | 93 |
| Lighthouse erişilebilirlik / 100 | 100 | 100 | 100 | 100 |
| LCP | 2,99 sn | 3,06 sn | 0,78 sn | 0,59 sn |
| TBT | 2.073 ms | 1.025 ms | 499 ms | 204 ms |
| CLS | 0,0032 | 0,0014 | 0,0015 | 0,0013 |
| Toplam aktarım | 1.134 kB | 658 kB | 1.187 kB | 712 kB |
| JavaScript aktarımı | 233 kB | 163 kB | 233 kB | 163 kB |
| Font aktarımı | 560 kB | 143 kB | 560 kB | 143 kB |

Mobil ham skorlar 45, 69, 63 → 72, 71, 73. Masaüstü ham skorlar 88, 60, 76 → 93, 95, 92. Önceki denetimin tekil 40/62 puanları aynı üçlü deneyin parçası değil.

Mobil başlığın iz tabanlı çizim gecikmesi medyanda 2.523 → 940 ms, masaüstü görselinin kaynak yükleme gecikmesi 1.673 → 279 ms. Mobilde simüle edilen LCP medyanı 2,99 → 3,06 sn. Lighthouse izi bu değişimde ana iş parçacığı iyileşmesi gösterse de simüle edilen mobil LCP hedefi karşılanmadı. İlk mobil koşudaki en ağır çalışma zamanı paketinin script süresi yaklaşık 14,04 sn’den 609 ms’ye indi. Tek koşudaki bu fark yalnızca iz teşhisi olarak kullanıldı.

Masaüstü 90+ ve CLS <0,1 hedefleri karşılandı. Mobil 80+, LCP <2,5 sn ve her iki profilde TBT <200 ms hedefleri açık. Son mobil izlerde en ağır ortak kalem React ve Next.js çalışma zamanı. Kullanıcı trafiğinde ölçüm yapılmadı.

## Son teknik doğrulama

| Kontrol | Sonuç |
| --- | --- |
| Temiz production build (55/55 HD görsel) | PASS |
| TypeScript | PASS |
| ESLint | PASS |
| Vitest (`NODE_ENV=test`) | PASS, 46/46 |
| Playwright | PASS, 12/12 |
| axe, 18 sayfa | PASS, otomatik ihlal yok |
| Toptan teklif hız sınırı, 20 istek | PASS, 5 kayıt, 15 adet 429 |
| Tam manuel WCAG denetimi, canlı ortam | NOT TESTED |

Lighthouse ölçümleri `42a580e` sürümüne ait. Sonraki değişiklik ana sayfaya dokunmuyor.

### Toptan teklif hız sınırı

İlk denemede 20 geçerli isteğin tamamı kaydedildi: uç noktada sınır yoktu. IP başına 10 dakikada 5 geçerli istek sınırı eklendi. Sayaç sunucu belleğinde tutulduğu için Vercel'de her örnek ayrı sayar ve yeniden başlatmada sıfırlanır. Dağıtık saldırıya karşı Vercel Firewall kuralı veya paylaşımlı bir sayaç gerekir. Giriş ve kayıt uç noktalarında hız sınırı bulunmuyor.

### Windows dosya kilidi

Kilidin nedeni, `.next\standalone` içinden çalışır durumda bırakılan Node sunucusunun Prisma DLL dosyasını açık tutması. Build öncesinde o süreç kapatılmalı.

## Değiştirilen dosyalar ve commit’ler

- `42a580e` — 11. aşama. Ana sayfa, font, slayt ve görsel optimizasyonları.
- 12. aşama — Toptan teklif hız sınırı ve bu doğrulama raporu (`src/lib/rate-limit.ts`, `src/app/api/wholesale-inquiries/route.ts` ve testi).

- `src/app/fonts/OFL-Noto-Serif.txt`
- `src/app/fonts/noto-serif-tr-italic.woff2`
- `src/app/fonts/noto-serif-tr-normal.woff2`
- `src/app/globals.css`
- `src/app/kategori/[slug]/page.tsx`
- `src/app/page.tsx`
- `src/app/sepet/page.tsx`
- `src/components/botanical/catalog.tsx`
- `src/components/botanical/flower-image.tsx`
- `src/components/botanical/product-card.tsx`
- `src/components/botanical/product-detail.tsx`
- `src/components/bouquet-ai-playground.tsx`
- `src/components/home/hero-slider.tsx`
- `src/components/home/hero-slides.ts`
- `src/components/home/home-account-link.tsx`
- `src/components/home/stitch-home.tsx`
- `src/components/providers/providers.tsx`
- `tests/e2e/hero-slider.spec.ts`
- `docs/riva-performans-ve-son-dogrulama.md`
