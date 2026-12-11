
"use client";

import { useEffect, useState } from "react";
import {
  Save,
  Loader2,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

export type SettingField = {
  key: string;
  label: string;
  placeholder?: string;
  type?: "text" | "email" | "tel" | "url" | "textarea";
  rows?: number;
  full?: boolean;
};

type Props = {
  title: string;
  description: string;
  fields: SettingField[];
};

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-rose-400 focus:ring-2 focus:ring-rose-100";

export default function SettingForm({
  title,
  description,
  fields,
}: Props) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadSettings() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/admin/pengaturan", {
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Gagal mengambil pengaturan."
        );
      }

      const data = result.data || {};

      const nextValues: Record<string, string> = {};

      fields.forEach((field) => {
        nextValues[field.key] = String(data[field.key] ?? "");
      });

      setValues(nextValues);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadSettings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleChange(key: string, value: string) {
    setValues((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  async function handleSave() {
    try {
      setSaving(true);
      setMessage("");
      setError("");

      const response = await fetch("/api/admin/pengaturan", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(values),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Gagal menyimpan pengaturan."
        );
      }

      setMessage(
        result.message || "Pengaturan berhasil disimpan."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center rounded-2xl border border-slate-100 bg-white">
        <Loader2 className="h-8 w-8 animate-spin text-rose-500" />
      </div>
    );
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 px-6 py-6 sm:px-8">
        <h2 className="text-lg font-bold text-slate-800">
          {title}
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          {description}
        </p>
      </div>

      <div className="space-y-7 p-6 sm:p-8">
        {message && (
          <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            <CheckCircle2 size={18} />
            {message}
          </div>
        )}

        {error && (
          <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-x-6 gap-y-7 md:grid-cols-2">
          {fields.map((field) => (
            <div
              key={field.key}
              className={`space-y-3 ${
                field.full || field.type === "textarea"
                  ? "md:col-span-2"
                  : ""
              }`}
            >
              <label
                htmlFor={field.key}
                className="block text-sm font-medium text-slate-700"
              >
                {field.label}
              </label>

              {field.type === "textarea" ? (
                <textarea
                  id={field.key}
                  rows={field.rows || 4}
                  value={values[field.key] || ""}
                  onChange={(e) =>
                    handleChange(field.key, e.target.value)
                  }
                  placeholder={field.placeholder}
                  className={`${inputClass} resize-y`}
                />
              ) : (
                <input
                  id={field.key}
                  type={field.type || "text"}
                  value={values[field.key] || ""}
                  onChange={(e) =>
                    handleChange(field.key, e.target.value)
                  }
                  placeholder={field.placeholder}
                  className={inputClass}
                />
              )}
            </div>
          ))}
        </div>

        <div className="flex flex-col-reverse justify-between gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={() => void loadSettings()}
            disabled={saving}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={16} />
            Muat Ulang
          </button>

          <button
            type="button"
            onClick={() => void handleSave()}
            disabled={saving}
            className="flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-700 disabled:opacity-60"
          >
            {saving ? (
              <Loader2 size={17} className="animate-spin" />
            ) : (
              <Save size={17} />
            )}
            {saving ? "Menyimpan..." : "Simpan Pengaturan"}
          </button>
        </div>
      </div>
    </section>
  );
}
