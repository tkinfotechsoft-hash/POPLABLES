import { AdminFrame } from "@/components/admin/AdminShell";
import { AdminToastProvider } from "@/components/admin/AdminToast";

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminToastProvider>
      <AdminFrame>{children}</AdminFrame>
    </AdminToastProvider>
  );
}
