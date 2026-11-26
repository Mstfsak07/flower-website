"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { useWholesaleQuote } from "@/components/providers/wholesale-quote-provider";
import type { Locale } from "@/lib/locale";

const schema = z.object({
  fullName: z.string().min(2),
  companyName: z.string().optional(),
  phone: z.string().min(10),
  email: z.string().email(),
  city: z.string().min(2),
  district: z.string().min(2),
  eventType: z.string().min(2),
  eventDate: z.string().min(1),
  quantity: z.string().optional(),
  budget: z.string().min(1),
  details: z.string().min(10),
});

type FormValues = z.infer<typeof schema>;

const formFields: Array<{
  autoComplete?: string;
  label: Record<Locale, string>;
  name: Exclude<keyof FormValues, "details">;
  type?: "date" | "email" | "number" | "tel" | "text";
}> = [
  { autoComplete: "name", label: { tr: "Ad Soyad", en: "Full Name" }, name: "fullName" },
  { autoComplete: "organization", label: { tr: "Firma Adı", en: "Company Name" }, name: "companyName" },
  { autoComplete: "tel", label: { tr: "Telefon", en: "Phone" }, name: "phone", type: "tel" },
  { autoComplete: "email", label: { tr: "E-posta", en: "Email" }, name: "email", type: "email" },
  { autoComplete: "address-level1", label: { tr: "Şehir", en: "City" }, name: "city" },
  { autoComplete: "address-level2", label: { tr: "İlçe", en: "District" }, name: "district" },
  { label: { tr: "İhtiyaç Türü", en: "Request Type" }, name: "eventType" },
  { label: { tr: "Talep Edilen Tarih", en: "Requested Date" }, name: "eventDate", type: "date" },
  { label: { tr: "Tahmini Bütçe", en: "Estimated Budget" }, name: "budget", type: "number" },
];

export function WholesaleFormView({ locale }: { locale: Locale }) {
  const { clearItems, items, totalQuantity } = useWholesaleQuote();
  const [successMessage, setSuccessMessage] = useState("");
  const tr = locale === "tr";
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { city: "Antalya" },
  });

  return (
    <form
      className="rounded-[1.75rem] border border-[#e4d8d0] bg-white p-5 shadow-[0_24px_70px_-45px_rgba(70,50,40,.35)] sm:p-8"
      noValidate
      onSubmit={form.handleSubmit(async (values) => {
        setSuccessMessage("");
        form.clearErrors("root");
        const quantity = items.length > 0 ? totalQuantity : Number(values.quantity);
        if (!Number.isInteger(quantity) || quantity <= 0) {
          form.setError("quantity", {
            message: tr ? "Geçerli bir tahmini adet girin." : "Enter a valid estimated quantity.",
          });
          return;
        }

        try {
          const response = await fetch("/api/wholesale-inquiries", {
            body: JSON.stringify({
              ...values,
              budget: Number(values.budget),
              items: items.map((item) => ({
                wholesaleProductId: item.wholesaleProductId,
                quantity: item.quantity,
              })),
              quantity,
            }),
            headers: { "Content-Type": "application/json" },
            method: "POST",
          });
          const result = (await response.json().catch(() => ({}))) as { error?: string };
          if (!response.ok) {
            throw new Error(result.error || (tr ? "Teklif talebi kaydedilemedi." : "The quote request could not be saved."));
          }

          const message = tr ? "Teklif talebiniz başarıyla kaydedildi." : "Your quote request was saved successfully.";
          setSuccessMessage(message);
          toast.success(message);
          clearItems();
          form.reset({ city: "Antalya" });
        } catch (error) {
          const message = error instanceof Error
            ? error.message
            : tr
              ? "Teklif talebi kaydedilemedi."
              : "The quote request could not be saved.";
          form.setError("root", { message });
          toast.error(message);
        }
      })}
    >
      <div className="border-b border-[#eee3dc] pb-5">
        <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#a52d26]">
          {tr ? "Teklif Formu" : "Quote Form"}
        </p>
        <h3 className="mt-2 font-noto-serif text-3xl font-semibold text-[#352c28]">
          {tr ? "İhtiyacınızı anlatın" : "Tell us what you need"}
        </h3>
        <p className="mt-2 text-sm leading-6 text-[#6e6761]">
          {tr ? "Zorunlu alanları doldurarak talebinizi iletin." : "Complete the required fields to submit your request."}
        </p>
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        {formFields.map((field) => {
          const errorId = `${field.name}-error`;
          const hasError = Boolean(form.formState.errors[field.name]);
          return (
            <label className="grid gap-2 text-sm font-bold text-[#352c28]" key={field.name}>
              {field.label[locale]}
              <input
                aria-describedby={hasError ? errorId : undefined}
                aria-invalid={hasError}
                autoComplete={field.autoComplete}
                className="min-h-12 rounded-xl border border-[#d9ccc3] bg-[#fffdfa] px-4 font-normal outline-none transition focus:border-[#aa2e28] focus:ring-2 focus:ring-[#aa2e28]/15"
                min={field.type === "number" ? 1 : undefined}
                type={field.type ?? "text"}
                {...form.register(field.name)}
              />
              {hasError ? (
                <span className="text-xs font-medium text-[#aa2e28]" id={errorId}>
                  {tr ? "Bu alanı kontrol edin." : "Please check this field."}
                </span>
              ) : null}
            </label>
          );
        })}

        <label className="grid gap-2 text-sm font-bold text-[#352c28]">
          {items.length > 0
            ? (tr ? "Listedeki Toplam Miktar" : "Total Listed Quantity")
            : (tr ? "Tahmini Adet" : "Estimated Quantity")}
          <input
            aria-describedby={form.formState.errors.quantity ? "quantity-error" : undefined}
            aria-invalid={Boolean(form.formState.errors.quantity)}
            className="min-h-12 rounded-xl border border-[#d9ccc3] bg-[#fffdfa] px-4 font-normal outline-none transition focus:border-[#aa2e28] focus:ring-2 focus:ring-[#aa2e28]/15 read-only:bg-[#f3eee9]"
            key={items.length > 0 ? "quote-total" : "manual-quantity"}
            min={1}
            readOnly={items.length > 0}
            type="number"
            value={items.length > 0 ? totalQuantity : undefined}
            {...(items.length === 0 ? form.register("quantity") : {})}
          />
          {form.formState.errors.quantity ? (
            <span className="text-xs font-medium text-[#aa2e28]" id="quantity-error">
              {form.formState.errors.quantity.message}
            </span>
          ) : null}
        </label>
      </div>

      <label className="mt-5 grid gap-2 text-sm font-bold text-[#352c28]">
        {tr ? "Talep Ayrıntıları" : "Request Details"}
        <textarea
          aria-describedby={form.formState.errors.details ? "details-error" : undefined}
          aria-invalid={Boolean(form.formState.errors.details)}
          className="min-h-36 rounded-xl border border-[#d9ccc3] bg-[#fffdfa] px-4 py-3 font-normal outline-none transition focus:border-[#aa2e28] focus:ring-2 focus:ring-[#aa2e28]/15"
          placeholder={tr ? "Ürün türü, kullanım alanı, renk yaklaşımı ve teslimat notları…" : "Product type, setting, color direction and delivery notes…"}
          {...form.register("details")}
        />
        {form.formState.errors.details ? (
          <span className="text-xs font-medium text-[#aa2e28]" id="details-error">
            {tr ? "Lütfen talebinizi biraz daha ayrıntılı yazın." : "Please provide a little more detail."}
          </span>
        ) : null}
      </label>

      <p className="mt-5 rounded-xl border border-dashed border-[#d9ccc3] bg-[#f7f1ec] px-4 py-3 text-xs leading-6 text-[#6e6761]">
        {tr
          ? "Form gönderimi fiyat, stok veya teslimat garantisi değildir; talep değerlendirmesi için ön bilgidir."
          : "Submitting this form does not guarantee price, stock or delivery; it provides initial information for review."}
      </p>

      {form.formState.errors.root ? (
        <p className="mt-5 rounded-xl border border-[#e6b8b4] bg-[#fff0ee] px-4 py-3 text-sm text-[#8d211d]" role="alert">
          {form.formState.errors.root.message}
        </p>
      ) : null}
      {successMessage ? (
        <p className="mt-5 rounded-xl border border-[#b9d7c3] bg-[#edf8f0] px-4 py-3 text-sm text-[#315944]" role="status">
          {successMessage}
        </p>
      ) : null}

      <button
        className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-[#aa2e28] px-7 text-sm font-bold text-white transition hover:bg-[#8d211d] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        disabled={form.formState.isSubmitting}
        type="submit"
      >
        {tr ? "Teklif Talebi Gönder" : "Submit Quote Request"}
      </button>
    </form>
  );
}
