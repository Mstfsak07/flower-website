export const siteConfig = {
  companyName: "",
  brandName: "Riva Çiçekçilik",
  taxOffice: "",
  taxNumber: "",
  mersisNo: "",
  address: "Sütçüler Cd. No: 19, Kepez/Antalya",
  email: "muhammet@rivacicekantalya.com",
  phone: "+90 531 644 28 80",
  whatsapp: "+90 531 644 28 80",
  kepAddress: "",
  supportHours: "08.00–20.00",
  websiteUrl: "https://rivacicekantalya.com",
  productType: "Çiçek, buket ve aranjman",
  deliveryTime: "",
  refundEmail: "muhammet@rivacicekantalya.com",
  contactPerson: "",
  tradeRegistryNo: "",
  chamberOfCommerce: "",
  returnAddress: "",
} as const;

export type SiteConfigKey = keyof typeof siteConfig;

export const legalLinks = [
  { href: "/hakkimizda", label: "Hakkımızda" },
  { href: "/iletisim", label: "İletişim" },
  { href: "/on-bilgilendirme-formu", label: "Ön Bilgilendirme Formu" },
  { href: "/gizlilik-politikasi", label: "Gizlilik Politikası" },
  { href: "/mesafeli-satis-sozlesmesi", label: "Mesafeli Satış Sözleşmesi" },
  { href: "/iade-ve-iptal-kosullari", label: "İade ve İptal Koşulları" },
] as const;

export const localizedLegalLinks = {
  tr: legalLinks,
  en: [
    { href: "/hakkimizda", label: "About" },
    { href: "/iletisim", label: "Contact" },
    { href: "/on-bilgilendirme-formu", label: "Pre-order Information" },
    { href: "/gizlilik-politikasi", label: "Privacy Policy" },
    { href: "/mesafeli-satis-sozlesmesi", label: "Distance Sales Agreement" },
    { href: "/iade-ve-iptal-kosullari", label: "Returns and Cancellations" },
  ],
} as const;

export function hasSiteConfigValue(value: string | null | undefined): value is string {
  return Boolean(value?.trim() && !/[{}]/.test(value));
}

export function getSiteConfigValue(
  key: SiteConfigKey,
  fallback = "Bilgi güncellenecektir.",
) {
  const value = siteConfig[key];
  return hasSiteConfigValue(value) ? value : fallback;
}

export function getBrandName() {
  return getSiteConfigValue("brandName", getSiteConfigValue("companyName", "Marka"));
}

export function getContactEmail() {
  return getSiteConfigValue("email", getSiteConfigValue("refundEmail", "destek@example.com"));
}

export function getWhatsAppNumber() {
  return getSiteConfigValue("whatsapp", getSiteConfigValue("phone", ""));
}

export const whatsappBase = "https://wa.me/" + getWhatsAppNumber().replace(/\D/g, "");
export function whatsappLink(message: string) {
  return whatsappBase + "?text=" + encodeURIComponent(message);
}

export function getRefundEmail() {
  return getSiteConfigValue("refundEmail", getContactEmail());
}
