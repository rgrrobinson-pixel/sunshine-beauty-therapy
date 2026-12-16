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
    <section className="relative">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;800&display=swap');
      `}</style>

      <div className="relative w-full md:h-[88vh] md:min-h-[620px]">
        {/* Photo: Jane's copper dolphin fountain, shown clean with no text over it */}
        <div className="relative h-[52vh] min-h-[320px] w-full md:absolute md:inset-0 md:h-full">
          <Image
            src="/hero-bg.jpg"
            alt="Copper dolphin fountain in the garden at Sunshine Beauty Therapy"
            fill
            priority
            className="object-cover object-center"
          />
        </div>

        {/* Copy panel: sits on the photo on larger screens, below it on phones */}
        <div className="relative z-10 md:absolute md:inset-0 md:flex md:items-end md:justify-start md:px-10 md:pb-12 lg:px-16">
          <div className="bg-cream-50 md:bg-cream-50/95 md:backdrop-blur-sm md:rounded-2xl md:shadow-2xl md:max-w-[520px] px-7 py-9 md:px-10 md:py-10 text-center md:text-left border-b border-sage-100 md:border md:border-white/60">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sage-600">
              Sunshine Coast · Private home salon
            </p>
            <h1
              className="mt-3 text-sage-800"
              style={{
                fontFamily: "'Playfair Display', Georgia, serif",
                fontSize: "clamp(2.2rem, 4vw, 3.1rem)",
                fontWeight: 700,
                lineHeight: 1.1,
              }}
            >
              Sunshine Beauty Therapy
            </h1>
            <p
              className="mt-3 text-gold"
              style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: "1.35rem", fontWeight: 700 }}
            >
              Certified Organic Skincare
            </p>
            <div className="mx-auto md:mx-0 mt-5 h-px w-16 bg-sage-200" />
            <p className="mt-5 text-base leading-relaxed text-ink/80">{subtext}</p>
            <div className="mt-7 flex flex-col sm:flex-row gap-3 justify-center md:justify-start">
              <Link href="/book" className="btn-primary whitespace-nowrap">
                Book Your Treatment
              </Link>
              <a href="#services" className="btn-outline whitespace-nowrap">
                Explore Treatments
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white border-b border-sage-100">
        <div className="max-w-content mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 px-6 py-8">
          {BADGES.map((badge) => (
            <p key={badge} className="text-center text-sm font-medium text-sage-700">
              {badge}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
