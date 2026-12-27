# Riva Çiçekçilik uygulama ve doğrulama raporu

26–27 Aralık 2026 · Başlangıç revizyonu `0a84d7d` · Yerel denetim

**Production kararı — NO-GO.** İşletme verileri ve hukuki onay bekleniyor. Canlı veritabanına bağlanılmadı. Push, dağıtım, gerçek e-posta veya WhatsApp gönderimi yapılmadı.

## 1. Tespitler ve 2. düzeltmeler

| Alan | Bulgu | Uygulama |
| --- | --- | --- |
| Katalog | 53 referans fiyat, 2 eksik tutar ve varsayılan olarak seçili eski onay kutusu | Panelde açık tutar onayı, değişiklikte onay sıfırlama, ortak fiyat kuralı, teyitsiz stokta garanti vermeyen mesajlar. Onaysız tutarlar ürün API’lerinde, teklif bağlantılarında ve JSON-LD tekliflerinde yayımlanmıyor. |
| Takip | Demo yönlendirmesi, veri tabanı hatasında örnek sonuç, gereksiz kişisel veriler | Sipariş numarası ve müşterinin e-postası veya telefonu eşleştiriliyor. Hata durumunda örnek kayıt yok. Hesap geçmişi kullanıcı kimliğine göre sorgulanıyor. WhatsApp durum bağlantısı eklendi. |
| İşletme | Ayar güncellemesi kayıt yapmıyordu. Yasal sayfalarda boş değişkenler, sektör dışı maddeler ve yinelenen iade sayfaları vardı. | Yönetim panelinde kaydetme ve eksik bilgi uyarısı, iki dilde taslak işareti, iki footer’da bağlantılar. /teslimat-ve-iade kalıcı olarak /iade-ve-iptal-kosullari adresine gidiyor. |
| Sipariş | Sepet görünür, aktif işlem WhatsApp üzerinden | Sepet menüden kaldırıldı ve doğrudan erişim kartlı ödeme kapalıyken mağazaya yönlendirildi. Altyapı korundu. Dört hızlı mesaj ve mevcut WhatsApp numarası korundu. |
| Teslimat | Aynı gün, ücretsiz kurye ve saat sınırı mesajları çelişiyordu. | Ana sayfa ve SSS ortak panel verilerini kullanıyor. Kart notu WhatsApp üzerinden isteniyor. |
| Üyelik | Tek yöntem varken ayırıcı ve boş telefon doğrulaması | Google kapalıyken ayırıcı gizli. Telefon boş bırakılabiliyor. Giriş ve kayıt için anlaşılır hata metinleri var. |
| Toptan | Form ve API kuralları farklıydı. | Ortak şema, zorunlu alan işaretleri, alan bazlı hata metinleri, gönderim kilidi, kayıt kimliği kontrolü, boş katalog talimatının kaldırılması. |
| Erişilebilirlik | Beyaz yazı ve açık yeşil arka plan | #28573E ile kontrast 1,98’den 8,32’ye çıktı. Klavye odağı, atlama bağlantısı, slayt kontrolleri ve dokunma hedefleri düzenlendi. |
| İçerik ve SEO | Genel başlıklar, Türkçe karakterler, sahte bülten başarısı ve bağlı olmayan iletişim formu | Beş sayfada özgün başlık, açıklama, canonical ve Open Graph. Site haritası herkese açık adreslerle sınırlı. Buket oluşturma metinleri düzeltildi. Bülten yerine koleksiyon, iletişim için doğrudan telefon, e-posta ve WhatsApp bağlantıları kullanıldı. |
| Görseller | Görünmeyen slaytların ve gereksiz büyük görsellerin yüklenmesi, kaynağa erişilemezse kalite kaybı | Etkin slayt, duyarlı boyutlar, detay görseline öncelik, yedek veri için gecikmeli yükleme. Mevcut yüksek çözünürlüklü dosyalar korunuyor. HD kontrolü geçmezse derleme duruyor. |

## 3. Değişen dosyalar

- `.gitignore`
- `eslint.config.mjs`
- `src/app/admin/ayarlar/page.tsx`
- `src/app/admin/page.tsx`
- `src/app/api/admin/flowers/route.ts`
- `src/app/api/admin/settings/route.ts`
- `src/app/api/ai/bouquet-brief/route.ts`
- `src/app/api/auth/google/route.ts`
- `src/app/api/auth/login/route.ts`
- `src/app/api/auth/register/route.ts`
- `src/app/api/cart/route.ts`
- `src/app/api/orders/[orderNumber]/track/route.test.ts`
- `src/app/api/orders/[orderNumber]/track/route.ts`
- `src/app/api/products/featured/route.ts`
- `src/app/api/wholesale-inquiries/route.test.ts`
- `src/app/buket-olustur/page.tsx`
- `src/app/gizlilik-politikasi/page.tsx`
- `src/app/globals.css`
- `src/app/hakkimizda/page.tsx`
- `src/app/hesabim/siparisler/page.tsx`
- `src/app/iade-ve-iptal-kosullari/page.tsx`
- `src/app/iletisim/page.tsx`
- `src/app/kategori/[slug]/page.tsx`
- `src/app/layout.tsx`
- `src/app/mesafeli-satis-sozlesmesi/page.tsx`
- `src/app/on-bilgilendirme-formu/page.tsx`
- `src/app/page.tsx`
- `src/app/sepet/page.tsx`
- `src/app/sitemap.ts`
- `src/app/sss/page.tsx`
- `src/app/teslimat-ve-iade/page.tsx`
- `src/app/toptan/page.tsx`
- `src/app/urun/[slug]/page.tsx`
- `src/components/admin-shell.tsx`
- `src/components/botanical/catalog.tsx`
- `src/components/botanical/commerce-pages.tsx`
- `src/components/botanical/content-pages.tsx`
- `src/components/botanical/product-detail.tsx`
- `src/components/botanical/site-shell.tsx`
- `src/components/botanical/wholesale-quote-list.tsx`
- `src/components/bouquet-ai-playground.tsx`
- `src/components/business-details.tsx`
- `src/components/business-form.tsx`
- `src/components/flower-manager.tsx`
- `src/components/home/hero-slider.tsx`
- `src/components/home/stitch-home.tsx`
- `src/components/json-ld.tsx`
- `src/components/layout-chrome.tsx`
- `src/components/order-track-view.tsx`
- `src/components/providers/store-provider.tsx`
- `src/components/whatsapp-order.tsx`
- `src/components/wholesale-form-view.tsx`
- `src/lib/admin-origin.test.ts`
- `src/lib/admin-origin.ts`
- `src/lib/business.test.ts`
- `src/lib/business.ts`
- `src/lib/data.ts`
- `src/lib/delivery-notice.test.ts`
- `src/lib/delivery-notice.ts`
- `src/lib/flower-prices.test.ts`
- `src/lib/flower-prices.ts`
- `src/lib/live-flowers.ts`
- `src/lib/page-metadata.test.ts`
- `src/lib/page-metadata.ts`
- `src/lib/read-business.ts`
- `src/lib/registration.test.ts`
- `src/lib/schemas.ts`
- `src/lib/services/bouquet-ai-service.ts`
- `src/lib/services/wholesale-inquiry-service.ts`
- `src/lib/site-config.ts`
- `src/lib/types.ts`
- `src/lib/whatsapp.test.ts`
- `tests/e2e/catalog.spec.ts`
- `tests/e2e/reduced-motion.spec.ts`
- `tests/e2e/storefront.spec.ts`
- `tools/flower-catalog/assets.mjs`
- `vitest.config.ts`

## 4. Veritabanı

Next.js 16.2.4 App Router, React 19.2.4, TypeScript 5.9.3, Tailwind CSS 4.2.2, Prisma 6.16.2 ve PostgreSQL doğrulandı. Statik katalog, SiteSetting içindeki ürün güncellemeleriyle birleştiriliyor. Ürün tablosu ve sipariş stok işlemleri değiştirilmedi.

Şema ve migration değişikliği yok. Mevcut `riva:flower:<id>` JSON kaydında satış için `confirmedPrice` açık, `approvedPrice` pozitif ve `basePrice` ile aynı olmalı. Önceki kayıtlar yeniden onay bekler. İşletme bilgileri `riva:business` anahtarında. Yalnızca boş yerel test kümesinde şema oluşturuldu. Seed çalıştırılmadı.

## 5. Testler

| Kontrol | Sonuç | Kanıt ve sınırlar |
| --- | --- | --- |
| Vitest | PASS | 15 dosyada 45 test. İlk koşuda dışarıdan verilen yerel sunucu değişkenleri 4 testi etkiledi. Değişkenler kaldırılıp paket yeniden çalıştırıldı. |
| TypeScript ve ESLint | PASS | Derlemenin tip kontrolü ve tam ESLint taraması geçti. |
| Production build | PASS | Next.js webpack derlemesi 62/62 sayfa üretti. Windows’ta önceki test sunucusunun kilitlediği Prisma DLL nedeniyle tek komut ilk seferde başarısız oldu. Kilit kaldırıldı ve Prisma üretimi, görsel adımı, Next.js derlemesi ayrı ayrı geçti. Derleme esnasında yerel veritabanına erişilemeyince statik katalog kullanıldı. Çalışan sunucunun kayıt işlemleri ayrı sınandı. |
| Katalog | PASS | 55 benzersiz SKU, 55 HD dosya, 55 detay URL’si. Her detayda ad ve kodlu WhatsApp taslağı, onaysız fiyatların ve stok garantisinin yokluğu kontrol edildi. |
| PostgreSQL ve API | PASS | Yönetici ayarının SSS’ye yansıması, onaylı fiyat ve JSON-LD, onayın geri alınması, kart ve Google engelleri, boş telefonla kayıt ve giriş, oturum, iki hesapta sipariş izolasyonu ve yanlış iletişim bilgisine 404. |
| Teklif | PASS | Boş form hataları, çift tıklamada tek PostgreSQL kaydı. Sunucu başarısızlığı ve bildirim davranışı taklit edilen servislerle test edildi. |
| WhatsApp | PASS | Dört hazır mesaj, ürün adı ve kodu, Escape ile kapanma, sipariş ve stok kayıtlarının değişmemesi. Dış uygulamaya mesaj gönderilmedi. |
| Responsive | PASS | 19 sayfa × 8 genişlik. 320, 360, 390, 430, 768, 1024, 1366 ve 1920 pikselde belge genişliğinin ekranı 1 pikselden fazla aşmadığı doğrulandı. |
| Erişilebilirlik | PASS / NOT TESTED | Klavye, slaytlar ve düğme rengi geçti. 390 pikselde axe taramasında kategori kontrastı düzeldi. Logo adında kalan uyumsuzluk için son düzeltme yapıldı ve iki dilde ayrı başlık bileşeni testinde geçti. Son logo değişikliğiyle tam site taraması ve yeniden üretim derlemesi yapılmadı. Manuel ekran okuyucu ve bütün olası örtüşme durumları sınanmadı. |
| Playwright | PASS | Son koşuda 11/11 test geçti. İlk koşudaki TRY para birimi kontrolü RV-TRYM163 ürün koduyla karıştığı için düzeltildi. Genişlik testleri sayfa başına ayrıldı. Yönetim ekranı, 55 ürün detayı, klavye ve hareket azaltma, arama, filtreleme ve 7 sayfada 8 genişlik doğrulandı. |
| Canlı ortam ve tüm olası regresyonlar | NOT TESTED | Kullanıcı talebi gereği üretimde işlem yapılmadı. Sonuçlar yerel katalog ve test verileriyle sınırlı. |

## 6. Performans

Yerel ana sayfa, başsız Chrome ve Lighthouse. Önceki ve yeni sürümde her profil bir kez ölçüldü. Bunlar gerçek ziyaretçi ölçümleri değil. Makine yükü ve tarayıcı önbelleği sonuçları etkileyebilir.

| Profil | Performans | Erişilebilirlik | LCP | CLS | Toplam engelleme | Aktarılan veri |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Mobil önce | 42 | 93 | 8,30 sn | 0,00190 | 5762 ms | 1258 kB |
| Mobil sonra | 40 | 100 | 7,12 sn | 0 | 13425 ms | 1133 kB |
| Masaüstü önce | 60 | 93 | 1,24 sn | 0,00004 | 966 ms | 1271 kB |
| Masaüstü sonra | 62 | 100 | 0,82 sn | 0,00144 | 1350 ms | 1187 kB |

Her iki profilde LCP ve aktarılan veri azaldı. Toplam engelleme süresi arttı ve mobil puan düştü. Genel performans iyileşmesi doğrulanmadı. Mobil JavaScript ana iş parçacığı yükünün sabit koşullarda tekrar profillenmesi gerekiyor.

## 7. İşletmeden gerekenler

- Satış fiyatları, teyit edilmiş stok adetleri ve satışa kapalı ürünler. RV-VBT1445 Pembe Şakayık ve Gül Buketi ile RV-CPRM145 Mor Lisyantus ve Bartolli Buketi için sayısal referans bile yok.
- Ticari unvan, vergi dairesi ve numarası, işletmeye uygulanabilen MERSİS ve KEP bilgileri, iade adresi, yayımlanacak adres ve iletişim kanallarının teyidi.
- Teslimat bölgesi, gün ve saat aralıkları, kurye ücreti, varsa ücretsiz teslimat şartları ve kart notu işleyişi.
- Hukuk incelemesinde mesafeli satış ve ön bilgilendirme metinleri, siparişe özgü bedel ve ödeme bilgisi, iptal, cayma ve istisnaları, ayıplı ürün, iade süreleri ve masrafları, uyuşmazlık başvuruları, KVKK, çerezler, veri saklama ve WhatsApp üzerinden veri paylaşımı ele alınmalı. Sayfalar taslak durumunda.

### Kategori karşılaştırması

Statik katalogdaki eksiksiz ürün kodu kümeleri karşılaştırıldı. Kategori atamaları değiştirilmedi.

| Aynı kümeyi gösteren etiketler | Adet |
| --- | ---: |
| Doğum günü ve arkadaşa | 31 |
| Geçmiş olsun, özür dileme ve papatyalar | 10 |
| Sevgiliye ve güller | 19 |
| Yeni iş ve saksı çiçekleri | 20 |
| Düğün ve nikâh ile düğün ve açılış çelenkleri | 1 |

Düğün etiketini yalnızca RV-SE227 Tek Katlı Kırmızı Gerbera Çelengi taşıyor. Diğer uygun ürün kodlarını işletme seçmeli.

## 8. Kalan riskler

- Yönetici sipariş API’si listeleme ve güncelleme içeriyor. WhatsApp siparişini panelden elle oluşturmak için yeni ekran ve yetkili kayıt işlemi, yinelenen kayıt kontrolü ve bir defalık stok hareketi ayrı geliştirme işi.
- Teklif formu aynı tarayıcıda eşzamanlı gönderimi önlüyor. Sunucuda farklı isteklerin tekilleştirilmesi ayrıca ele alınmalı. Kaynak kodda toptan uç noktası için hız sınırlaması bulunamadı. Altyapıdaki olası sınırlar doğrulanmadı.
- Gerçek sağlayıcılar, canlı stok ve siparişler, canlı kullanıcı oturumları, dağıtım ve üretim ortamı değişkenleri sınanmadı. Yönetim panelindeki veriler yayından önce kontrol edilmeli.
- Görseller Git dışında tutuluyor. Temiz derlemede kaynak CDN’ye ve gerektiğinde sitenin yayımdaki HD dosyalarına erişim gerekiyor. Yerelde RV-VBT1788 için sitedeki 1300 × 1430 kopya kullanıldı.

## 9. Commit listesi

- 1ee76c0 Publish only explicitly approved flower prices across storefront, API and SEO
- c8e5a23 Remove fictitious signup and tracking results and minimize verified order data
- e106990 Persist verified business settings and consolidate bilingual legal drafts and returns
- 7578f2a Keep WhatsApp as the storefront ordering channel and hide inactive cart
- 96246b1 Share verified delivery terms across homepage and FAQ and clarify card notes
- a8ec470 Handle optional phone and hide unavailable provider UI; isolate QA copies
- f3c1d2a Validate wholesale quotes with shared schema and guard submission and persistence
- 83bd596 Improve WhatsApp contrast, keyboard focus, slider targets and responsive checks
- c8c34ef Add canonical Turkish page metadata and localize bouquet suggestions
- f9eccb2 Preserve HD assets and defer offscreen carousel images and fallback data
- 0f060b1 Scope order history to the signed-in account and use managed shop contacts
- 7326ba6 Validate admin origins against the request host and fix accessible labels and contrast
- 0217ea8 Use visible header text for navigation and isolate responsive tests per route

## 10. Yayın kararı

**NO-GO.** İşletme bilgilerini tamamlayın, yasal metinleri onaylatın ve yayın öncesi izole ortamda gerçek yapılandırmayla kabul testlerini tekrarlayın.
