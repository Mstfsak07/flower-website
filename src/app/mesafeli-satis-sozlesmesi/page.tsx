import { BusinessDetails } from "@/components/business-details";
import { LegalLayout, LegalSection } from "@/components/legal-layout";
import { getLocale } from "@/lib/i18n";

export const metadata = {
  title: "Mesafeli Satış Sözleşmesi | Riva Çiçekçilik",
  description: "Riva Çiçekçilik ile alıcı arasındaki çiçek siparişinin bedeli, teslimatı ve iade süreci hakkında sözleşme taslağı.",
  alternates: {canonical:"/mesafeli-satis-sozlesmesi"},
};

export default async function Page() {
  const locale = await getLocale();
  const tr = locale === "tr";
  return <LegalLayout locale={locale} title={tr ? "Mesafeli Satış Sözleşmesi" : "Distance Sales Agreement"}
    description={tr ? "Riva Çiçekçilik ile alıcı arasındaki çiçek siparişinin bedeli, teslimatı ve iade süreci hakkında sözleşme taslağı." : "Draft terms for orders from Riva Çiçekçilik."}
    note={tr ? "Bu metin taslaktır. Hukuki inceleme ve işletme onayı bekleniyor." : "Draft pending legal and business review."}>
    <BusinessDetails locale={locale}/>
    <LegalSection title={tr ? "Sipariş ve ödeme" : "Order and payment"}>
      <p>{tr ? "WhatsApp bağlantısı yalnızca bir görüşme başlatır. Ürün kodunu, çiçek seçimini, adedi, vergiler ve teslimat dahil toplam bedeli ve ödeme yöntemini onaydan önce atölyeyle netleştirin. Sitede kartla ödeme alınmıyor." : "WhatsApp opens a conversation. Confirm design, quantity, total including taxes and delivery, and payment method before ordering. Online card payment is unavailable."}</p>
    </LegalSection>
    <LegalSection title={tr ? "Teslimat" : "Delivery"}>
      <p>{tr ? "Alıcı adı, telefon, açık adres, teslimat tarihi ve varsa kart notunuzu paylaşın. Stok, teslimat bölgesi, saat ve kurye ücreti siparişe göre teyit edilir." : "Share recipient details, address, requested date and card message. Stock, delivery area, time and fees are confirmed for each order."}</p>
    </LegalSection>
    <LegalSection title={tr ? "İptal, cayma ve iade" : "Cancellation, withdrawal and returns"}>
      <p>{tr ? "Sipariş numaranız ve talebinizle atölyeye ulaşın. Kişiye özel hazırlık ve çiçeklerin bozulabilir niteliği cayma hakkı bakımından ayrıca değerlendirilir. Hasarlı veya yanlış ürünlerde sorunu ve varsa fotoğrafı paylaşabilirsiniz." : "Contact us with your order number and request. Personalisation and perishability are relevant to withdrawal requests. You can share photos of damaged or incorrect products."}</p>
    </LegalSection>
    <LegalSection title={tr ? "Uyuşmazlıklar" : "Disputes"}>
      <p>{tr ? "Başvurunuz için iletişim kanallarımızı kullanabilirsiniz. Tüketici hakem heyetleri ve tüketici mahkemelerine başvuru yolları saklıdır." : "You can contact us about your request. Consumer arbitration and court remedies remain available."}</p>
    </LegalSection>
  </LegalLayout>;
}
