# Toptan katalog migration planı

## Mevcut durum ve engel

`prisma/migrations` dizininde yalnızca `User` tablosuna sonradan alan ekleyen iki migration bulunuyor. `Category`, `Product` ve diğer mevcut tabloları oluşturan bir başlangıç (baseline) migration'ı yok. Bu nedenle mevcut migration zinciri boş bir veritabanını güvenle kuramaz ve production üzerinde doğrudan `prisma migrate deploy` çalıştırılmamalıdır.

Hazırlanan `20261126120000_add_wholesale_product_catalog` migration'ı yalnızca yeni enum, tablo, indeks, doğrulama kısıtları ve `Product` ilişkisi ekler. Mevcut ürünleri kopyalamaz; kayıt eklemez, güncellemez veya silmez. Yeni toptan kayıtlarının varsayılan aktiflik değeri `false` olduğu için migration sonrasında istemeden ürün yayınlanmaz.

## Güvenli uygulama sırası

1. Production veritabanının doğrulanmış yedeğini ve şema dökümünü alın.
2. `_prisma_migrations` tablosu ile gerçek production şemasını karşılaştırın.
3. Production'ın toptan katalog öncesindeki gerçek şemasından eksiksiz bir baseline migration üretin ve manuel olarak inceleyin.
4. Baseline'ı production kopyası üzerinde test edin. Var olan production veritabanında baseline yalnızca şema birebir eşleşiyorsa uygulanmış olarak işaretlenmelidir; DDL yeniden çalıştırılmamalıdır.
5. Yeni additive migration'ı production verisinin izole bir kopyasında çalıştırın.
6. `Product` ve ilişkili perakende tablo kayıt sayılarının değişmediğini; yeni `WholesaleProduct` tablosunun boş olduğunu doğrulayın.
7. Uygulama sorgularını, aktif/pasif filtrelerini, nullable fiyatı ve yabancı anahtar davranışını staging ortamında doğrulayın.
8. Ancak baseline uzlaştırması ve staging kontrolleri tamamlandıktan sonra production için bakım penceresi ve geri dönüş planı ile deploy edin.

## Geri dönüş

Migration mevcut veriyi dönüştürmediği için uygulama geri dönüşünde eski sürüm yeni tabloyu yok sayar. Şema geri dönüşü gerekiyorsa tablo veya enum production üzerinde doğrudan silinmemeli; yedek doğrulandıktan ve olası yeni toptan kayıtları dışa aktarıldıktan sonra ayrı, incelenmiş bir migration hazırlanmalıdır.
