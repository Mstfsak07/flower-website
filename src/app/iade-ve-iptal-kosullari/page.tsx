import { BusinessDetails } from "@/components/business-details";
import { LegalLayout, LegalSection } from "@/components/legal-layout";
import { getLocale } from "@/lib/i18n";

export const metadata = {
  title: "İade ve İptal Koşulları | Riva Çiçekçilik",
  description: "Antalya’daki çiçek siparişinizin teslimatı, iptali, iadesi ve sorun bildirimleri için başvuru yolları.",
  alternates: {canonical:"/iade-ve-iptal-kosullari"},
};

export default async function Page() {
  const locale = await getLocale();
  const tr = locale === "tr";
  return <LegalLayout locale={locale} title={tr ? "İade ve İptal Koşulları" : "Returns and Cancellations"}
    description={tr ? "Antalya’daki çiçek siparişinizin teslimatı, iptali, iadesi ve sorun bildirimleri için başvuru yolları." : "Delivery, cancellation and return requests for your flower order."}
    note={tr ? "Bu metin taslaktır. Hukuki inceleme ve işletme onayı bekleniyor." : "Draft pending legal and business review."}>
    <BusinessDetails locale={locale}/>
    <LegalSection title={tr ? "Teslimat" : "Delivery"}>
      <p>{tr ? "Alıcı adı, telefon, açık adres, teslimat tarihi ve varsa kart notunuzu paylaşın. Stok, teslimat bölgesi, saat ve kurye ücreti siparişe göre teyit edilir." : "Share recipient details, address, requested date and card message. Stock, delivery area, time and fees are confirmed for each order."}</p>
    </LegalSection>
    <LegalSection title={tr ? "İptal, cayma ve iade" : "Cancellation, withdrawal and returns"}>
      <p>{tr ? "Sipariş numaranız ve talebinizle atölyeye ulaşın. Kişiye özel hazırlık ve çiçeklerin bozulabilir niteliği cayma hakkı bakımından ayrıca değerlendirilir. Hasarlı veya yanlış ürünlerde sorunu ve varsa fotoğrafı paylaşabilirsiniz." : "Contact us with your order number and request. Personalisation and perishability are relevant to withdrawal requests. You can share photos of damaged or incorrect products."}</p>
    </LegalSection>
    <LegalSection title={tr ? "Başvuru ve geri ödeme" : "Requests and refunds"}>
      <p>{tr ? "İade göndermeden önce iade adresini ve taşıma koşullarını teyit edin. Talebinizin sonucu, geri ödeme yöntemi ve zamanlaması hakkında bilgi almak için sipariş numaranızla bize yazın." : "Verify the return address and transport arrangements before sending your order back. Contact us with the order number for refund details."}</p>
    </LegalSection>
    <LegalSection title={tr ? "Uyuşmazlıklar" : "Disputes"}>
      <p>{tr ? "Başvurunuz için iletişim kanallarımızı kullanabilirsiniz. Tüketici hakem heyetleri ve tüketici mahkemelerine başvuru yolları saklıdır." : "You can contact us about your request. Consumer arbitration and court remedies remain available."}</p>
    </LegalSection>
  </LegalLayout>;
}
