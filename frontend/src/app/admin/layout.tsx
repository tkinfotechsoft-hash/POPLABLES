import { AdminToastProvider } from "@/components/admin/AdminToast";

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <AdminToastProvider>{children}</AdminToastProvider>;
}
