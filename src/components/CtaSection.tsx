import Link from "next/link";

export default function CtaSection({ phone, phoneHref }: { phone: string; phoneHref: string }) {
  return (
    <section className="bg-clay text-white">
      <div className="max-w-content mx-auto px-6 py-16 sm:py-20 flex flex-col items-center text-center">
        <p className="text-xs sm:text-sm tracking-[0.14em] uppercase font-extrabold text-peach">
          Ready to restore?
        </p>
        <h2 className="font-display text-4xl sm:text-5xl mt-3">
          Time for a little sunshine?
        </h2>
        <p className="mt-4 max-w-md text-white/95">
          Book online in minutes, or call Jane directly to talk about which
          treatment is right for you.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row gap-3">
          <Link href="/book" className="btn-navy">
            Book online
          </Link>
          <a href={phoneHref} className="btn bg-cream-100 text-navy hover:bg-cream-200">
            Call {phone}
          </a>
        </div>
      </div>
    </section>
  );
}
