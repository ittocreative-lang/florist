
export default function PengaturanLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-full w-full min-w-0 px-5 py-6 sm:px-7 lg:px-8">
      <div className="mb-7">
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <span>Website</span>
          <span>/</span>
          <span className="font-medium text-rose-600">
            Pengaturan
          </span>
        </div>

        <h1 className="mt-3 text-2xl font-bold text-slate-800">
          Pengaturan Website
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Kelola identitas, tampilan, dan konfigurasi website florist.
        </p>
      </div>

      <main className="w-full min-w-0 space-y-6">
        {children}
      </main>
    </div>
  );
}
