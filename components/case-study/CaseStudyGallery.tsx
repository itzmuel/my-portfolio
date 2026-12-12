import Image from "next/image";

interface GalleryItem {
  src: string;
  alt: string;
  title: string;
  description?: string;
  ratio?: "portrait" | "landscape" | "natural";
}

export function CaseStudyGallery({ items, mode = "engineering" }: { items: readonly GalleryItem[]; mode?: "engineering" | "marketing" }) {
  if (items.length === 0) return null;
  return (
    <div className={mode === "engineering" ? "mt-8 grid gap-5 md:grid-cols-2" : "mt-8 grid gap-5 sm:grid-cols-2"}>
      {items.map((item) => (
        <figure key={item.src} className="min-w-0 rounded-xl border border-white/10 bg-surface-strong p-4 sm:p-6">
          <div className={mode === "engineering"
            ? "relative mx-auto aspect-[9/16] w-full max-w-[17rem] overflow-hidden rounded-xl border border-white/10 bg-background"
            : item.ratio === "portrait"
              ? "relative aspect-[3/4] w-full overflow-hidden rounded-xl border border-white/10 bg-surface-strong"
              : item.ratio === "natural"
                ? "relative min-h-56 w-full overflow-hidden rounded-xl border border-white/10 bg-surface-strong"
                : "relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-white/10 bg-surface-strong"}>
            <Image src={item.src} alt={item.alt} fill sizes={mode === "engineering" ? "(min-width: 768px) 35vw, 78vw" : "(min-width: 768px) 50vw, 100vw"} className={mode === "engineering" ? "object-contain" : "object-cover"} />
          </div>
          <figcaption className="mt-4">
            <h3 className="text-xl font-semibold text-white">{item.title}</h3>
            {item.description ? <p className="mt-2 text-sm leading-6 text-slate-300">{item.description}</p> : null}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}