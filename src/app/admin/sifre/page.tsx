import { AdminPasswordForm } from "@/components/admin-password-form";
import { AdminShell } from "@/components/admin-shell";
import { requireAdminPage } from "@/lib/admin-guard";

export default async function AdminPasswordPage() {
  const adminUser = await requireAdminPage();

  return (
    <AdminShell
      currentPath="/admin/sifre"
      description="Mevcut şifrenizi girerek yeni bir şifre belirleyin."
      initialUser={adminUser}
      title="Şifre Değiştir"
    >
      <AdminPasswordForm />
    </AdminShell>
  );
}
