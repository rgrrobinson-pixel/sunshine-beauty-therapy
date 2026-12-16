import Image from "next/image";
import Link from "next/link";

const BADGES = [
  "100% Organic Products",
  "Private One-on-One Sessions",
  "Guaranteed Your Satisfaction",
  "Cruelty-Free — No Parabens or SLS",
];

export default function Hero({
  subtext,
}: {
  headline?: string;
  highlight?: string;
  subtext: string;
  logoUrl?: string;
}) {
  return (
    <section className="relative bg-cream-100">
      <div className="max-w-content mx-auto px-6 pt-12 pb-16 sm:pt-16 sm:pb-20 grid gap-12 md:grid-cols-[1.05fr_1fr] items-center">
        <div>
          <p className="eyebrow">Organic facials · Massage · Pampering</p>
          <h1
            className="font-display text-navy mt-4 leading-[1.03]"
            style={{ fontSize: "clamp(2.7rem, 5.4vw, 4.9rem)" }}
          >
            Beauty, relaxation and skin{" "}
            <span className="text-clay-dark">care begin here.</span>
          </h1>
          <p className="mt-6 max-w-lg text-lg text-navy/90 leading-relaxed">
            {subtext}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/book" className="btn-primary">
              Book your treatment
            </Link>
            <a href="#gift" className="btn-light">
              Buy a gift voucher
            </a>
          </div>
        </div>

        <figure className="retro-poster mx-2 sm:mx-0">
          <Image
            src="/retro/hero.jpg"
            alt="Retro poster of a striped sunrise over a quiet beach, with white frangipani flowers"
            width={1400}
            height={788}
            priority
            className="w-full h-auto block"
          />
          <figcaption className="mt-3 text-center text-xs sm:text-sm font-extrabold tracking-[0.18em] text-navy">
            SUNSHINE COAST
          </figcaption>
        </figure>
      </div>

      <div className="bg-sage-500 text-white">
        <div className="max-w-content mx-auto grid grid-cols-2 md:grid-cols-4 gap-4 px-6 py-5">
          {BADGES.map((badge) => (
            <p key={badge} className="text-center text-sm font-bold">
              {badge}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
