import Link from "next/link";
import type { Treatment } from "@/sanity/queries";
import { TREATMENT_DETAILS } from "@/lib/treatments";

// Map treatment names to local slugs
function slugForTreatment(name: string): string | null {
  const n = name.toLowerCase().trim();
  const match = TREATMENT_DETAILS.find(
    (t) =>
      t.name.toLowerCase() === n ||
      n.includes(t.name.toLowerCase()) ||
      t.name.toLowerCase().includes(n)
  );
  return match?.slug ?? null;
}

export default function Treatments({ treatments }: { treatments: Treatment[] }) {
  return (
    <section id="services" className="relative py-20 sm:py-28">
      <div className="absolute inset-0 bg-cream-100" />

      <div className="relative max-w-content mx-auto px-6">
        <div className="max-w-2xl mx-auto text-center">
          <p className="eyebrow">Signature Treatments</p>
          <h2 className="section-heading mt-3">
            Crafted for your complete rejuvenation
          </h2>
          <p className="mt-4 text-ink/80">
            Every package is designed to leave you glowing from the inside
            out. All treatments use Juniper Organic Skincare — 100% natural,
            deeply nourishing.
          </p>
        </div>

        <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {treatments.map((t) => {
            const slug = slugForTreatment(t.name);
            return (
              <div
                key={t._id}
                className="flex flex-col bg-cream-50 border border-navy/25 border-t-[5px] border-t-sage-500 first:border-t-clay p-6 hover:shadow-[6px_7px_0_rgba(35,57,91,0.10)] transition-shadow duration-300"
              >
                <p className="text-xs font-extrabold tracking-wide uppercase text-sage-600">
                  {t.duration}
                  {t.tag ? ` · ${t.tag}` : ""}
                </p>
                <h3 className="font-display text-2xl mt-2 text-navy">
                  {t.name}
                </h3>
                <p className="mt-3 text-sm text-navy/85 flex-1 leading-relaxed">
                  {t.description}
                </p>
                <div className="mt-5 flex items-center justify-between gap-3">
                  <span className="font-sans font-extrabold text-xl text-navy">
                    {t.price}
                  </span>
                  <div className="flex gap-2">
                    {slug && (
                      <Link
                        href={`/treatments/${slug}`}
                        className="border border-navy text-navy hover:bg-navy hover:text-cream-100 py-2 px-4 text-xs font-extrabold rounded-[5px] tracking-wide transition-colors duration-200"
                      >
                        Details
                      </Link>
                    )}
                    <Link
                      href="/book"
                      className="bg-clay text-white hover:bg-clay-dark py-2 px-5 text-xs font-extrabold rounded-[5px] tracking-wide transition-colors duration-200"
                    >
                      Book
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <p className="mt-10 text-center text-sm text-ink/60">
          All prices include GST. Gift certificates available for any
          treatment.
        </p>
      </div>
    </section>
  );
}
