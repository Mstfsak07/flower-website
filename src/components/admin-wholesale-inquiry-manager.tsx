"use client";

import { useState } from "react";
import { toast } from "sonner";

import type { InquiryStatus, WholesaleInquiry } from "@/lib/types";
import { formatDate, formatPrice } from "@/lib/utils";

const statusLabels: Record<InquiryStatus, string> = {
  LOST: "Kaybedildi",
  NEW: "Yeni",
  QUOTED: "Teklif Verildi",
  REVIEWING: "Değerlendiriliyor",
  WON: "Kazanıldı",
};

const statusOptions = Object.entries(statusLabels) as Array<[InquiryStatus, string]>;

function splitInquiryDetails(details: string) {
  const marker = "\n\nTeklif listesi:\n";
  const markerIndex = details.indexOf(marker);
  if (markerIndex === -1) return { description: details, products: [] };
  return {
    description: details.slice(0, markerIndex),
    products: details
      .slice(markerIndex + marker.length)
      .split("\n")
      .map((line) => line.replace(/^-\s*/, "").trim())
      .filter(Boolean),
  };
}

function InquiryCard({ inquiry, onUpdate }: { inquiry: WholesaleInquiry; onUpdate: (inquiry: WholesaleInquiry) => void }) {
  const [selectedStatus, setSelectedStatus] = useState(inquiry.status);
  const [pending, setPending] = useState(false);
  const details = splitInquiryDetails(inquiry.details);

  async function updateStatus() {
    setPending(true);
    try {
      const response = await fetch(`/api/admin/wholesale-inquiries/${inquiry.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: selectedStatus }),
      });
      const body = (await response.json().catch(() => ({}))) as { error?: string; inquiry?: WholesaleInquiry };
      if (!response.ok || !body.inquiry) throw new Error(body.error || "Teklif durumu güncellenemedi.");
      onUpdate(body.inquiry);
      toast.success("Teklif durumu güncellendi.");
    } catch (error) {
      setSelectedStatus(inquiry.status);
      toast.error(error instanceof Error ? error.message : "Teklif durumu güncellenemedi.");
    } finally {
      setPending(false);
    }
  }

  return (
    <article className="floating-surface rounded-[2rem] p-6">
      <div className="flex flex-col justify-between gap-4 lg:flex-row">
        <div>
          <div className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--color-accent)]">Teklif talebi</div>
          <h2 className="mt-3 font-serif text-3xl text-[var(--color-ink)]">{inquiry.fullName}</h2>
          <p className="mt-2 text-sm text-[var(--color-muted)]">{inquiry.companyName ?? "Firma belirtilmedi"} · {formatDate(inquiry.createdAt)}</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <select aria-label={`${inquiry.fullName} teklif durumu`} className="min-h-11 rounded-full border border-[var(--color-line)] bg-white px-4 text-sm font-semibold text-[var(--color-ink)]" disabled={pending} onChange={(event) => setSelectedStatus(event.target.value as InquiryStatus)} value={selectedStatus}>
            {statusOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
          <button className="min-h-11 rounded-full bg-[var(--color-ink)] px-5 text-sm font-semibold text-white disabled:opacity-50" disabled={pending || selectedStatus === inquiry.status} onClick={updateStatus} type="button">{pending ? "Kaydediliyor…" : "Durumu Kaydet"}</button>
        </div>
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-4">
        {[["İhtiyaç", inquiry.eventType], ["Tarih", inquiry.eventDate], ["Toplam miktar", String(inquiry.quantity)], ["Tahmini bütçe", formatPrice(inquiry.budget)]].map(([label, value]) => (
          <div className="rounded-[1.25rem] bg-white/70 p-4 text-sm" key={label}>
            <div className="text-[var(--color-muted)]">{label}</div>
            <div className="mt-2 font-semibold text-[var(--color-ink)]">{value}</div>
          </div>
        ))}
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-[1.2fr_.8fr]">
        <div className="space-y-4">
          <div className="rounded-[1.4rem] border border-[var(--color-line)] bg-white/65 p-5 text-sm leading-7 text-[var(--color-muted)]">
            <div className="mb-2 font-semibold text-[var(--color-ink)]">Talep ayrıntıları</div>
            {details.description}
          </div>
          <div className="rounded-[1.4rem] border border-[var(--color-line)] bg-white/65 p-5">
            <div className="text-sm font-semibold text-[var(--color-ink)]">Talep edilen ürünler</div>
            {details.products.length > 0 ? (
              <ul className="mt-3 grid gap-2 text-sm text-[var(--color-muted)]">
                {details.products.map((product) => <li className="rounded-xl bg-[var(--color-card)] px-4 py-3" key={product}>{product}</li>)}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-[var(--color-muted)]">Bu talepte katalog ürün listesi bulunmuyor.</p>
            )}
          </div>
        </div>
        <div className="rounded-[1.4rem] border border-[var(--color-line)] bg-white/65 p-5 text-sm">
          <div className="text-[var(--color-muted)]">İletişim</div>
          <div className="mt-2 font-medium text-[var(--color-ink)]">{inquiry.email}</div>
          <div className="mt-1 text-[var(--color-muted)]">{inquiry.phone}</div>
          <div className="mt-4 text-[var(--color-muted)]">Bölge</div>
          <div className="mt-2 font-medium text-[var(--color-ink)]">{inquiry.city} / {inquiry.district}</div>
          <div className="mt-4 text-[var(--color-muted)]">Güncel durum</div>
          <div className="mt-2 font-medium text-[var(--color-ink)]">{statusLabels[inquiry.status]}</div>
        </div>
      </div>
    </article>
  );
}

export function AdminWholesaleInquiryManager({ initialInquiries }: { initialInquiries: WholesaleInquiry[] }) {
  const [inquiries, setInquiries] = useState(initialInquiries);

  const summary = [
    ["Toplam Talep", String(inquiries.length)],
    ["Yeni", String(inquiries.filter((item) => item.status === "NEW").length)],
    ["Teklifte", String(inquiries.filter((item) => item.status === "QUOTED").length)],
    ["Kazanılan Hacim", formatPrice(inquiries.filter((item) => item.status === "WON").reduce((sum, item) => sum + item.budget, 0))],
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 xl:grid-cols-4">
        {summary.map(([label, value]) => (
          <div className="floating-surface rounded-[1.8rem] p-5" key={label}>
            <div className="text-sm text-[var(--color-muted)]">{label}</div>
            <div className="mt-3 text-3xl font-semibold text-[var(--color-ink)]">{value}</div>
          </div>
        ))}
      </div>
      <div className="grid gap-4">
        {inquiries.map((inquiry) => (
          <InquiryCard
            inquiry={inquiry}
            key={inquiry.id}
            onUpdate={(updated) => setInquiries((current) => current.map((item) => item.id === updated.id ? updated : item))}
          />
        ))}
        {inquiries.length === 0 ? <div className="panel p-6 text-sm text-[var(--color-muted)]">Henüz toptan teklif talebi bulunmuyor.</div> : null}
      </div>
    </div>
  );
}
