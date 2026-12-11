
import { Flower2, Heart, MapPin } from "lucide-react";

const features = [
  {
    title: "Bunga Berkualitas",
    description: "Pilihan bunga yang indah dan berkesan untuk setiap momen.",
    icon: Flower2,
  },
  {
    title: "Dibuat dengan Cinta",
    description: "Setiap rangkaian dibuat dengan penuh perhatian.",
    icon: Heart,
  },
  {
    title: "Banyak Pilihan Cabang",
    description: "Pilih cabang yang paling sesuai dengan lokasi Anda.",
    icon: MapPin,
  },
];

export default function Features() {
  return (
    <section className="border-b border-red-100 bg-white">
      <div className="mx-auto grid max-w-7xl grid-cols-3 gap-2 px-3 py-5 sm:gap-6 sm:px-6 sm:py-8 lg:px-8">
        {features.map((feature) => {
          const Icon = feature.icon;

          return (
            <div
              key={feature.title}
              className="
                flex flex-col items-center justify-start
                gap-2 text-center
                sm:flex-row sm:items-center sm:gap-4 sm:text-left
              "
            >
              <div
                className="
                  flex h-9 w-9 shrink-0 items-center justify-center
                  rounded-full bg-[#FEE2E2] text-[#DC2626]
                  sm:h-12 sm:w-12
                "
              >
                <Icon size={22} strokeWidth={1.7} className="sm:hidden" />
                <Icon size={26} strokeWidth={1.7} className="hidden sm:block" />
              </div>

              <div className="min-w-0">
                <h2 className="text-[12px] font-semibold leading-tight text-gray-800 sm:text-sm">
                  {feature.title}
                </h2>

                <p className="mt-1 hidden text-xs leading-5 text-gray-500 sm:block">
                  {feature.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
