
import {
  HeartHandshake,
  Truck,
  ClipboardCheck,
  Flower2,
} from "lucide-react";

const trustItems = [
  {
    icon: HeartHandshake,
    title: "DIBUAT DENGAN SEPENUH HATI",
    description:
      "Setiap pesanan disiapkan dengan teliti dan penuh perhatian.",
  },
  {
    icon: Truck,
    title: "PENGIRIMAN TEPAT WAKTU",
    description:
      "Melayani pengiriman ke berbagai kota di Indonesia.",
  },
  {
    icon: ClipboardCheck,
    title: "BUKTI PENGIRIMAN",
    description:
      "Konfirmasi pengiriman untuk memberikan rasa aman.",
  },
  {
    icon: Flower2,
    title: "TAMPILAN YANG ISTIMEWA",
    description:
      "Setiap rangkaian bunga ditata dengan indah dan rapi.",
  },
];

export default function TrustSection() {
  return (
    <section className="bg-white px-5 py-14 md:py-16">
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4 md:gap-8">
          {trustItems.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="flex flex-col items-center text-center"
              >
                <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-[#F8F3F3] text-[#DC626D]">
                  <Icon size={27} strokeWidth={1.5} />
                </div>

                <h3 className="text-xs font-bold tracking-wide text-[#304A66] md:text-sm">
                  {item.title}
                </h3>

                <p className="mt-2 max-w-xs text-xs leading-6 text-gray-500 md:text-sm">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
