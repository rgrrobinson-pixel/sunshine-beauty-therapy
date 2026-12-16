import Image from "next/image";

// Jane's own garden pool and fountain (from her original site).
// TODO before BigCommerce is cancelled: save this photo into /public and change src to "/garden-pool.jpg".
const GARDEN_POOL =
  "https://cdn2.bigcommerce.com/server500/xclufcr/product_images/theme_images/pool_with_fountain_1653_x_900__43734.jpg";

export default function GardenBanner() {
  return (
    <section className="bg-cream-100">
      <figure className="max-w-content mx-auto px-6 pb-16 sm:pb-20">
        <div className="relative w-full overflow-hidden rounded-[6px] aspect-[16/9] sm:aspect-[1653/900]">
          <Image
            src={GARDEN_POOL}
            alt="Jane's tranquil garden with a pool and fountains"
            fill
            sizes="(max-width: 1180px) 100vw, 1180px"
            className="object-cover"
          />
        </div>
        <figcaption className="mt-3 text-sm font-bold text-sage-600">
          A calm garden setting, a few steps from the treatment room
        </figcaption>
      </figure>
    </section>
  );
}
