# Riva Çiçekçilik site denetimi

26 Aralık 2026 · [Canlı mağaza](https://rivacicekantalya.com/magaza)

## Bulgular ve öncelikler

| Öncelik | Bulgu | Durum |
| --- | --- | --- |
| Yüksek | /kayit-ol normal giriş formunu açıyordu. Telefon alanı boş bırakıldığında tarayıcı boş metin gönderiyordu. | Kayıt ekranı ve boş telefon alanı düzeltildi. |
| Yüksek | Sipariş başarı sayfası gerçek işlem olmadan sabit sipariş numarası gösteriyordu. | Eski başarı adresi sipariş takibine, ödeme adresi sepete yönlendirildi. Ürün kartlarında WhatsApp sipariş akışı sürüyor. |
| Yüksek | 53 ürünün fiyatı geçici kaynak fiyatı, 2 ürünün fiyatı eksik. | Satış fiyatlarının ve stokların yönetim panelinde teyit edilmesi gerekiyor. |
| Yüksek | Siparişler WhatsApp üzerinden alınıyor. Stok ve paneldeki sipariş kayıtları WhatsApp görüşmelerinden otomatik güncellenmiyor. | Manuel işlem gerekiyor. Entegrasyon ayrı bir iş. |
| Orta | Site haritasında işlem sayfaları, yönetim sayfası ve tekrar eden adresler vardı. | Site haritası sadeleştirildi. Ürün sayfalarına özgü başlık ve paylaşım görseli eklendi. |
| Orta | İngilizce ve eski adresler aynı içeriği tekrar gösteriyordu. | Türkçe ana adreslere kalıcı yönlendirmeler eklendi. |
| Orta | Google oturum açma yapılandırılmamıştı. | Kullanıcının tercihiyle sonraya bırakıldı. Yapılandırma mesajı ziyaretçilerden kaldırıldı. |
| Orta | E-posta doğrulama iletisinin gerçek gelen kutusuna ulaştığı doğrulanmadı. | E-posta teslimatı ayrı test gerektiriyor. |
| Orta | Mobilde gerçek kullanıcı hız ölçümü ve erişilebilirlik denetimi eksik. | Performans ve erişilebilirlik testleri ayrıca yapılmalı. |
| Düşük | Buket oluşturucu ve bazı yönetim alt sayfaları menüde bulunmuyor. | Kullanım amacı netleşene kadar bağlantıları ve verileri korundu. |

## Görseller

Canlı ölçüm dosyasında 55 fotoğrafın tamamı XL. Her fotoğrafın kısa kenarı 1.300 piksel. Kartlarda fotoğrafı kenarlara yaymak için `object-fit: cover` kullanılıyor. Bu ölçümler çözünürlüğü doğrular. Fotoğrafların tamamı tek tek estetik açıdan puanlanmadı. [Boyut ölçümleri](https://rivacicekantalya.com/riva-catalog/hd/dimensions.json)

## Sayfa envanteri

Kodda 48 sayfa şablonu var. `/urun/[slug]` şablonu 55 ürüne hizmet ediyor. `/kategori/[slug]` ürün grupları ve özel gün kategorilerini kapsıyor. Yönetim sayfaları yönetici oturumu gerektiriyor.

### Mağaza ve bilgi

- `/`
- `/arama`
- `/aranjmanlar`
- `/buket-olustur`
- `/giris`
- `/gizlilik-politikasi`
- `/hakkimizda`
- `/iade-ve-iptal-kosullari`
- `/iletisim`
- `/kategori/[slug]`
- `/kayit-ol`
- `/magaza`
- `/mesafeli-satis-sozlesmesi`
- `/on-bilgilendirme-formu`
- `/sepet`
- `/siparis-takip`
- `/sss`
- `/teslimat-ve-iade`
- `/toptan`
- `/urun/[slug]`

### Eski adresler

- `/arrangements`
- `/collections`
- `/hakkinda`
- `/koleksiyonlar`
- `/odeme`
- `/siparis-basarili`

### Müşteri hesabı

- `/hesabim`
- `/hesabim/adresler`
- `/hesabim/profil`
- `/hesabim/siparisler`

### Yönetim paneli

- `/admin`
- `/admin/aksiyon-gecmisi`
- `/admin/ayarlar`
- `/admin/iade-talepleri`
- `/admin/icerikler`
- `/admin/kampanyalar`
- `/admin/kategoriler`
- `/admin/kullanicilar`
- `/admin/kuponlar`
- `/admin/medya`
- `/admin/sifre`
- `/admin/siparisler`
- `/admin/siparisler/[id]`
- `/admin/toptan`
- `/admin/toptan-talepler`
- `/admin/urunler`
- `/admin/urunler/[id]`
- `/admin/urunler/yeni`

## Yapılan kontroller

- 26 adres sunucu yanıtı ve görünür bağlantılar açısından incelendi.
- Chromium 55 ürün detayını ve 55 kaynak görsel dosyasını açtı.
- Kategori filtresi, arama temizleme ve dört WhatsApp mesaj seçeneği denendi. WhatsApp üzerinden mesaj gönderilmedi.
- Test müşteri kaydı HTTP 201, doğru şifreyle giriş HTTP 200 döndürdü. Yanlış şifre reddedildi. Test için bir müşteri hesabı oluşturuldu.
- Yönetici oturumu ve gerçek ödeme, e-posta ve toptan teklif teslimatı uçtan uca doğrulanmadı.
