import { AdminPasswordForm } from "@/components/admin-password-form";
import { AdminShell } from "@/components/admin-shell";
import { readCurrentAdminUser } from "@/lib/admin-guard";

export default async function AdminPasswordPage() {
  const adminUser = await readCurrentAdminUser();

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
