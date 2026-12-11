
import { MapPin, Flower2, MessageCircle } from "lucide-react";

const steps = [
  {
    number: "01",
    title: "Pilih Produk",
    description: "Temukan bunga favorit Anda.",
    icon: Flower2,
  },
  {
    number: "02",
    title: "Pilih Cabang",
    description: "Pilih cabang dan harga yang sesuai.",
    icon: MapPin,
  },
  {
    number: "03",
    title: "Pesan via WhatsApp",
    description: "Hubungi cabang untuk memesan.",
    icon: MessageCircle,
  },
];

export default function HowToOrder() {
  return (
    <section id="cara-pesan" className="bg-white py-14 sm:py-16">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mb-10 text-center">
          <h2 className="text-2xl font-bold text-gray-900 sm:text-3xl">
            Cara Pemesanan
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            Mudah, praktis, dan cepat.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {steps.map((step) => {
            const Icon = step.icon;

            return (
              <div
                key={step.number}
                className="flex items-center gap-4 rounded-xl border border-red-100 p-5 transition hover:border-red-300"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-50 text-[#DC2626]">
                  <Icon size={23} />
                </div>

                <div>
                  <h3 className="text-sm font-bold text-gray-900">
                    {step.title}
                  </h3>
                  <p className="mt-1 text-xs text-gray-500">
                    {step.description}
                  </p>
                </div>

                <span className="ml-auto text-xs font-bold text-red-300">
                  {step.number}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
