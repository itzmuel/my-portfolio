import Image from "next/image";

interface GalleryItem {
  src: string;
  alt: string;
  title: string;
  description?: string;
}

export function CaseStudyGallery({ items }: { items: readonly GalleryItem[] }) {
  if (items.length === 0) return null;
  return (
    <div className="mt-8 grid gap-5 md:grid-cols-2">
      {items.map((item) => (
        <figure key={item.src} className="min-w-0 rounded-xl border border-white/10 bg-surface-strong p-4 sm:p-6">
          <div className="relative mx-auto aspect-[9/16] w-full max-w-[17rem] overflow-hidden rounded-xl border border-white/10 bg-background">
            <Image src={item.src} alt={item.alt} fill sizes="(min-width: 768px) 35vw, 78vw" className="object-contain" />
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
