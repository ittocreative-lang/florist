
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Open_Sans } from "next/font/google";
import { getSession } from "@/lib/auth";
import Sidebar from "@/components/admin/Sidebar";
import Header from "@/components/admin/Header";
import { connection } from "next/server";

const openSans = Open_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

function LoadingPanel() {
  return (
    <div
      className={`${openSans.className} flex min-h-screen items-center justify-center bg-[#f7f7f9]`}
    >
      <div className="text-sm text-gray-500">
        Memuat halaman...
      </div>
    </div>
  );
}

async function ProtectedPanel({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  if (!session || session.role !== "ADMIN") {
    redirect("/admin/login");
  }

  return (
    <div className={`${openSans.className} min-h-screen bg-[#f7f7f9]`}>
      <Sidebar />

      <main className="relative min-h-screen min-w-0 overflow-x-clip md:ml-[260px]">
        {/* HEADER STICKY */}
        <div className="sticky top-0 z-50">
          <Header
            name={
              typeof session.name === "string"
                ? session.name
                : "Administrator Pusat"
            }
          />
        </div>

        {/* KONTEN HALAMAN */}
        <div className="min-w-0 w-full">
          {children}
        </div>
      </main>
    </div>
  );
}

export default function PanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<LoadingPanel />}>
      <ProtectedPanel>{children}</ProtectedPanel>
    </Suspense>
  );
}
