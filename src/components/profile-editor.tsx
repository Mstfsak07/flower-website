"use client";

import { startTransition, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

import type { Locale } from "@/lib/locale";

const PHONE_COUNTRY_CODES = [
  { code: "+90", label: "Türkiye (+90)" },
  { code: "+1", label: "ABD/Kanada (+1)" },
  { code: "+44", label: "Birleşik Krallık (+44)" },
  { code: "+49", label: "Almanya (+49)" },
  { code: "+33", label: "Fransa (+33)" },
  { code: "+39", label: "İtalya (+39)" },
  { code: "+31", label: "Hollanda (+31)" },
  { code: "+971", label: "BAE (+971)" },
] as const;

function splitPhoneNumber(input: string) {
  const trimmed = input.trim();
  if (!trimmed) {
    return {
      countryCode: "+90",
      localNumber: "",
    };
  }

  const matchedCountryCode = PHONE_COUNTRY_CODES.find((entry) => trimmed.startsWith(entry.code));
  if (!matchedCountryCode) {
    return {
      countryCode: "+90",
      localNumber: trimmed.replace(/^\+/, ""),
    };
  }

  return {
    countryCode: matchedCountryCode.code,
    localNumber: trimmed.slice(matchedCountryCode.code.length).trim(),
  };
}

type ProfileData = {
  birthDate?: string;
  name: string;
  email: string;
  phone: string;
};

const field = "mt-2 min-h-12 w-full rounded-2xl border border-[#d9ccc3] bg-white px-4 py-3 text-base text-[#221a1a] outline-none placeholder:text-[#857b74] focus:border-[#aa2e28]";
const card = "rounded-[28px] border border-[#e8dfd5] bg-white p-6 md:p-8";
const label = "block text-sm font-bold text-[#393633]";
const hint = "mt-2 text-xs leading-6 text-[#6e6761]";

export function ProfileEditor({ initialData, locale }: { initialData: ProfileData; locale: Locale }) {
  const tr = locale === "tr";
  const router = useRouter();
  const initialPhone = splitPhoneNumber(initialData.phone);
  const [name, setName] = useState(initialData.name);
  const [email, setEmail] = useState(initialData.email);
  const [birthDate, setBirthDate] = useState(initialData.birthDate ?? "");
  const [phoneCountryCode, setPhoneCountryCode] = useState(initialPhone.countryCode);
  const [phoneLocalNumber, setPhoneLocalNumber] = useState(initialPhone.localNumber);
  const [profilePassword, setProfilePassword] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [nextPassword, setNextPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [profileMessage, setProfileMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [passwordMessage, setPasswordMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  async function handleProfileUpdate(event: FormEvent) {
    event.preventDefault();
    setSavingProfile(true);
    setProfileMessage(null);

    try {
      const normalizedInitialEmail = initialData.email.trim().toLowerCase();
      const normalizedEmail = email.trim().toLowerCase();
      const normalizedPhoneLocalNumber = phoneLocalNumber.trim();
      const bodyPayload = {
        birthDate: birthDate || undefined,
        currentPassword: normalizedEmail !== normalizedInitialEmail ? profilePassword : undefined,
        email: normalizedEmail,
        name: name.trim(),
        phone: normalizedPhoneLocalNumber ? `${phoneCountryCode} ${normalizedPhoneLocalNumber}` : undefined,
      };

      const response = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(bodyPayload),
      });

      if (!response.ok) {
        const body = await response.json();
        throw new Error(body.message ?? "Güncelleme başarısız.");
      }

      setProfileMessage({ type: "success", text: tr ? "Bilgileriniz güncellendi." : "Your details were updated." });
      setProfilePassword("");
      startTransition(() => router.refresh());
    } catch (error) {
      setProfileMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Bir hata oluştu.",
      });
    } finally {
      setSavingProfile(false);
    }
  }

  async function handlePasswordUpdate(event: FormEvent) {
    event.preventDefault();
    setSavingPassword(true);
    setPasswordMessage(null);

    try {
      const response = await fetch("/api/account/password", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          currentPassword,
          nextPassword,
          confirmPassword,
        }),
      });

      const body = await response.json();
      if (!response.ok) {
        throw new Error(body.message ?? "Şifre değiştirilemedi.");
      }

      setCurrentPassword("");
      setNextPassword("");
      setConfirmPassword("");
      setPasswordMessage({ type: "success", text: tr ? "Şifreniz güncellendi." : "Your password was updated." });
    } catch (error) {
      setPasswordMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Bir hata oluştu.",
      });
    } finally {
      setSavingPassword(false);
    }
  }

  const emailChanged = email.trim().toLowerCase() !== initialData.email.trim().toLowerCase();

  function getMessageClass(type: "success" | "error") {
    if (type === "success") {
      return "bg-[#e5f0e8] text-[#254936]";
    }

    return "bg-[#fbe9e7] text-[#8f2721]";
  }

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[1.35fr_1fr]" id="profil-bilgileri">
      <form className={card} onSubmit={handleProfileUpdate}>
        <h2 className="font-noto-serif text-2xl font-bold text-[#7d211d]">{tr ? "Kişisel bilgiler" : "Personal details"}</h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className={label} htmlFor="profile-name">{tr ? "Ad Soyad" : "Full name"}</label>
            <input autoComplete="name" className={field} id="profile-name" maxLength={120} minLength={2} onChange={(event) => setName(event.target.value)} required type="text" value={name} />
          </div>
          <div className="sm:col-span-2">
            <label className={label} htmlFor="profile-email">{tr ? "E-posta adresi" : "Email address"}</label>
            <input autoComplete="email" className={field} id="profile-email" onChange={(event) => setEmail(event.target.value)} required type="email" value={email} />
          </div>
          {emailChanged ? (
            <div className="sm:col-span-2">
              <label className={label} htmlFor="profile-current-password">{tr ? "Mevcut şifre" : "Current password"}</label>
              <input aria-describedby="profile-password-hint" autoComplete="current-password" className={field} id="profile-current-password" onChange={(event) => setProfilePassword(event.target.value)} required type="password" value={profilePassword} />
              <p className={hint} id="profile-password-hint">{tr ? "E-posta adresinizi değiştirmek için mevcut şifrenizi girin." : "Enter your current password to change your email address."}</p>
            </div>
          ) : null}
          <div className="sm:col-span-2">
            <label className={label} htmlFor="profile-phone">{tr ? "Telefon (isteğe bağlı)" : "Phone (optional)"}</label>
            <div className="flex gap-2">
              <select aria-label={tr ? "Telefon ülke kodu" : "Phone country code"} className={`${field} !w-24 shrink-0 !px-2`} onChange={(event) => setPhoneCountryCode(event.target.value)} value={phoneCountryCode}>
                {PHONE_COUNTRY_CODES.map((entry) => <option key={entry.code} title={entry.label} value={entry.code}>{entry.code}</option>)}
              </select>
              <input autoComplete="tel-national" className={`${field} min-w-0`} id="profile-phone" onChange={(event) => setPhoneLocalNumber(event.target.value)} placeholder="5XX XXX XX XX" type="tel" value={phoneLocalNumber} />
            </div>
          </div>
          <div className="sm:col-span-2">
            <label className={label} htmlFor="profile-birthdate">{tr ? "Doğum tarihi (isteğe bağlı)" : "Date of birth (optional)"}</label>
            <input autoComplete="bday" className={field} id="profile-birthdate" onChange={(event) => setBirthDate(event.target.value)} type="date" value={birthDate} />
          </div>
        </div>
        {profileMessage ? <p className={`mt-5 rounded-2xl px-4 py-3 text-sm ${getMessageClass(profileMessage.type)}`} role={profileMessage.type === "error" ? "alert" : "status"}>{profileMessage.text}</p> : null}
        <button className="mt-7 min-h-12 rounded-full bg-[#aa2e28] px-7 text-sm font-bold text-white transition hover:bg-[#8d211d] disabled:opacity-60" disabled={savingProfile} type="submit">
          {savingProfile ? (tr ? "Kaydediliyor…" : "Saving…") : (tr ? "Bilgileri güncelle" : "Save details")}
        </button>
      </form>

      <form className={card} onSubmit={handlePasswordUpdate}>
        <h2 className="font-noto-serif text-2xl font-bold text-[#7d211d]">{tr ? "Şifre değiştir" : "Change password"}</h2>
        <div className="mt-6 grid gap-5">
          <div>
            <label className={label} htmlFor="current-password">{tr ? "Mevcut şifre" : "Current password"}</label>
            <input autoComplete="current-password" className={field} id="current-password" minLength={6} onChange={(event) => setCurrentPassword(event.target.value)} required type="password" value={currentPassword} />
          </div>
          <div>
            <label className={label} htmlFor="next-password">{tr ? "Yeni şifre" : "New password"}</label>
            <input aria-describedby="next-password-hint" autoComplete="new-password" className={field} id="next-password" minLength={8} onChange={(event) => setNextPassword(event.target.value)} required type="password" value={nextPassword} />
            <p className={hint} id="next-password-hint">{tr ? "En az 8 karakter, bir harf ve bir rakam içermelidir." : "At least 8 characters with one letter and one digit."}</p>
          </div>
          <div>
            <label className={label} htmlFor="confirm-password">{tr ? "Yeni şifre tekrarı" : "Confirm new password"}</label>
            <input autoComplete="new-password" className={field} id="confirm-password" minLength={8} onChange={(event) => setConfirmPassword(event.target.value)} required type="password" value={confirmPassword} />
          </div>
        </div>
        {passwordMessage ? <p className={`mt-5 rounded-2xl px-4 py-3 text-sm ${getMessageClass(passwordMessage.type)}`} role={passwordMessage.type === "error" ? "alert" : "status"}>{passwordMessage.text}</p> : null}
        <button className="mt-7 min-h-12 rounded-full border border-[#aa2e28] px-7 text-sm font-bold text-[#8f2721] transition hover:bg-[#f6e9e5] disabled:opacity-60" disabled={savingPassword} type="submit">
          {savingPassword ? (tr ? "Güncelleniyor…" : "Updating…") : (tr ? "Şifreyi güncelle" : "Update password")}
        </button>
      </form>
    </div>
  );
}
