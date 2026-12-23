import { FullPageLoader } from "@/components/PageLoader";

export default function AdminLoading() {
  return (
    <>
      <header className="h-16 bg-white border-b border-[#030B18]/10 px-4 sm:px-8 flex items-center sticky top-0 z-30">
        <div className="h-5 w-36 bg-[#F5EAE4] animate-pulse" />
      </header>
      <main className="flex-1 p-4 sm:p-8 flex items-center justify-center">
        <FullPageLoader label="Loading" />
      </main>
    </>
  );
}
