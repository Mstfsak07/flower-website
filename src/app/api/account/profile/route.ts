import { NextResponse } from "next/server";

import { readAuthSession, setAuthSession, createAuthSession } from "@/lib/auth-server";
import { safeJson } from "@/lib/request";
import { profileUpdateSchema } from "@/lib/schemas";
import { getAccountProfileRepo, updateAccountProfileRepo } from "@/lib/repositories/account-repository";
import type { AuthUser } from "@/lib/types";

export async function GET() {
  const session = await readAuthSession();
  if (!session?.user?.id) {
    return NextResponse.json({ message: "Oturum bulunamadı." }, { status: 401 });
  }

  const profile = await getAccountProfileRepo(session.user.id);
  if (!profile) {
    return NextResponse.json({ ok: true, data: session.user });
  }

  return NextResponse.json({ ok: true, data: profile });
}

export async function PATCH(request: Request) {
  const session = await readAuthSession();
  if (!session?.user?.id) {
    return NextResponse.json({ message: "Oturum bulunamadı." }, { status: 401 });
  }

  const payload = await safeJson<Record<string, unknown>>(request);
  if (!payload.ok) return payload.response;

  const parsed = profileUpdateSchema.safeParse(payload.data);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? "Geçersiz profil bilgisi.";
    return NextResponse.json({ message: firstIssue, errors: parsed.error.flatten() }, { status: 400 });
  }

  const phone = parsed.data.phone || undefined;
  const updated = await updateAccountProfileRepo(session.user.id, {
    birthDate: parsed.data.birthDate || undefined,
    currentPassword: parsed.data.currentPassword || undefined,
    email: parsed.data.email,
    name: parsed.data.name,
    phone,
  });

  if (!updated.ok) {
    if (updated.reason === "PASSWORD_REQUIRED") {
      return NextResponse.json(
        { message: "E-posta değişikliği için mevcut şifrenizi girmeniz gerekiyor." },
        { status: 400 },
      );
    }

    if (updated.reason === "INVALID_CURRENT_PASSWORD") {
      return NextResponse.json({ message: "Mevcut şifre hatalı." }, { status: 400 });
    }

    if (updated.reason === "PASSWORD_NOT_AVAILABLE") {
      return NextResponse.json(
        { message: "Bu hesap için e-posta değişikliği şu anda kullanılamıyor." },
        { status: 400 },
      );
    }

    if (updated.reason === "EMAIL_IN_USE") {
      return NextResponse.json(
        { message: "Bu e-posta başka bir hesap tarafından kullanılıyor." },
        { status: 400 },
      );
    }

    if (updated.reason === "ACCOUNT_NOT_FOUND") {
      return NextResponse.json({ message: "Hesap bulunamadı." }, { status: 404 });
    }

    return NextResponse.json(
      { message: "Profil servisi şu anda kullanılamıyor. Lütfen daha sonra tekrar deneyin." },
      { status: 503 },
    );
  }

  const freshUser: AuthUser = {
    birthDate: updated.profile.birthDate,
    id: session.user.id,
    email: updated.profile.email,
    emailVerified: session.user.emailVerified,
    name: updated.profile.name,
    phone: updated.profile.phone,
    role: session.user.role,
  };

  await setAuthSession(createAuthSession(freshUser));

  return NextResponse.json({ ok: true, data: updated.profile });
}
