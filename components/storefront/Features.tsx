
import { Flower2, Heart, MapPin } from "lucide-react";

const features = [
  {
    title: "Pilihan Bunga Beragam",
    description: "Temukan bunga yang sesuai untuk setiap momen spesial.",
    icon: Flower2,
  },
  {
    title: "Rangkaian Istimewa",
    description: "Dirangkai dengan detail agar tampil cantik dan berkesan.",
    icon: Heart,
  },
  {
    title: "Pilihan Cabang",
    description: "Pesan melalui cabang yang paling dekat dengan Anda.",
    icon: MapPin,
  },
];

export default function Features() {
  return (
    <section className="border-b border-gray-100 bg-white">
      <div className="mx-auto grid max-w-7xl grid-cols-3 gap-3 px-4 py-7 sm:gap-8 sm:px-6 sm:py-9 lg:px-8">
        {features.map((feature) => {
          const Icon = feature.icon;

          return (
            <div
              key={feature.title}
              className="flex flex-col items-center gap-3 text-center sm:flex-row sm:items-center sm:gap-4 sm:text-left"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F8F3F3] text-[#DC626D] sm:h-12 sm:w-12">
                <Icon size={22} strokeWidth={1.6} />
              </div>

              <div className="min-w-0">
                <h2 className="text-[11px] font-semibold leading-tight text-[#304A66] sm:text-sm">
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
