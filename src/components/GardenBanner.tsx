import Image from "next/image";

// Jane's own garden pool and fountain.
const GARDEN_POOL = "/garden-pool.jpg";

export default function GardenBanner() {
  return (
    <section className="bg-cream-100">
      <figure className="max-w-content mx-auto px-6 pb-16 sm:pb-20">
        <div className="relative w-full overflow-hidden rounded-2xl shadow-lg aspect-[16/9] sm:aspect-[1653/900]">
          <Image
            src={GARDEN_POOL}
            alt="Jane's tranquil garden with a pool and fountains"
            fill
            sizes="(max-width: 1180px) 100vw, 1180px"
            className="object-cover"
          />
        </div>
        <figcaption className="mt-3 text-sm italic text-sage-600">
          Jane’s garden on the Sunshine Coast
        </figcaption>
      </figure>
    </section>
  );
}
