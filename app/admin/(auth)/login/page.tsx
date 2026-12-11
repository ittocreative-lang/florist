
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Flower2,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const result = await response.json();

      if (!response.ok) {
        setError(result.message || "Email atau password salah.");
        return;
      }

      router.replace("/admin/dashboard");
      router.refresh();
    } catch {
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7f5f4] px-4 py-10">

      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-xl shadow-gray-200/60 lg:grid-cols-2">

        {/* LEFT PANEL */}
        <div className="relative hidden min-h-[600px] flex-col justify-between overflow-hidden bg-[#29252b] p-12 text-white lg:flex">

          <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full border border-white/10" />
          <div className="absolute -bottom-32 -left-24 h-96 w-96 rounded-full border border-white/10" />

          <div className="relative z-10 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500">
              <Flower2 size={27} />
            </div>

            <div>
              <h1 className="text-xl font-bold tracking-wide">
                FLORIST
              </h1>
              <p className="text-[10px] tracking-[3px] text-gray-400">
                MANAGEMENT SYSTEM
              </p>
            </div>
          </div>

          <div className="relative z-10">
            <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 text-rose-300">
              <Flower2 size={36} />
            </div>

            <h2 className="max-w-sm text-4xl font-bold leading-tight">
              Manage Your Florist Business Better.
            </h2>

            <p className="mt-5 max-w-sm text-sm leading-7 text-gray-400">
              Kelola seluruh cabang, produk, kategori, dan harga
              dalam satu sistem manajemen florist yang terintegrasi.
            </p>

            <div className="mt-9 flex items-center gap-3 text-sm text-gray-300">
              <ShieldCheck size={19} className="text-rose-400" />
              Secure Administrator Access
            </div>
          </div>

          <p className="relative z-10 text-xs text-gray-500">
            © 2026 Florist Web. All rights reserved.
          </p>
        </div>

        {/* RIGHT PANEL */}
        <div className="flex flex-col justify-center px-7 py-12 sm:px-12 lg:px-14">

          <div className="mb-10">
            <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 lg:hidden">
              <Flower2 size={30} />
            </div>

            <p className="mb-3 text-xs font-bold uppercase tracking-[2px] text-rose-500">
              Welcome Back
            </p>

            <h2 className="text-3xl font-bold tracking-tight text-gray-800">
              Admin Login
            </h2>

            <p className="mt-3 text-sm leading-6 text-gray-500">
              Silakan masuk menggunakan akun administrator pusat.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">

            {/* EMAIL */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Email Address
              </label>

              <div className="relative">
                <Mail
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@florist.com"
                  autoComplete="username"
                  required
                  className="h-13 w-full rounded-xl border border-gray-200 bg-gray-50 pl-12 pr-4 text-sm text-gray-800 outline-none transition focus:border-rose-400 focus:bg-white focus:ring-4 focus:ring-rose-100"
                />
              </div>
            </div>

            {/* PASSWORD */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Password
              </label>

              <div className="relative">
                <LockKeyhole
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password"
                  autoComplete="current-password"
                  required
                  className="h-13 w-full rounded-xl border border-gray-200 bg-gray-50 pl-12 pr-12 text-sm text-gray-800 outline-none transition focus:border-rose-400 focus:bg-white focus:ring-4 focus:ring-rose-100"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-rose-500"
                  aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>
            </div>

            {/* ERROR */}
            {error && (
              <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
                {error}
              </div>
            )}

            {/* BUTTON */}
            <button
              type="submit"
              disabled={loading}
              className="flex h-13 w-full items-center justify-center gap-3 rounded-xl bg-[#d65b78] px-5 text-sm font-semibold text-white shadow-lg shadow-rose-200/50 transition hover:bg-[#c94c69] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                "Memproses..."
              ) : (
                <>
                  Masuk ke Dashboard
                  <ArrowRight size={18} />
                </>
              )}
            </button>

          </form>

          <div className="mt-10 border-t border-gray-100 pt-6 text-center">
            <p className="text-xs text-gray-400">
              <ShieldCheck size={14} className="mr-1 inline-block" />
              Secure Admin Authentication
            </p>
            <p className="mt-2 text-xs text-gray-400">
              Florist Web Management System
            </p>
          </div>

        </div>
      </div>
    </main>
  );
}
