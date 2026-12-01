import { publicSrc } from "@/lib/seo";
import type { HostedImage } from "@/data/types";

type Props = {
  slug: string;
  hue: number;
  icon: string;
  alt: string;
  label?: string;
  src?: string | null;
  eager?: boolean;
};

export function CatalogueImage({ slug, hue, icon, alt, label, src, eager = false }: Props) {
  if (src) {
    const jpeg = publicSrc(src);
    const webp = jpeg.replace(/\.jpe?g$/i, ".webp");
    const avif = jpeg.replace(/\.jpe?g$/i, ".avif");
    return (
      <picture>
        <source srcSet={avif} type="image/avif" />
        <source srcSet={webp} type="image/webp" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={jpeg}
          alt={alt}
          width={800}
          height={1000}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          className="aspect-[4/5] w-full bg-[#d2d2d2] object-cover"
        />
      </picture>
    );
  }

  const gradientId = `wash-${slug}-${icon}`.replace(/[^a-z0-9-]/gi, "");
  return (
    <svg viewBox="0 0 80 100" role="img" aria-label={alt} className="aspect-[4/5] w-full">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={`hsl(${hue} 32% 46%)`} />
          <stop offset="100%" stopColor={`hsl(${(hue + 24) % 360} 22% 16%)`} />
        </linearGradient>
      </defs>
      <rect width="80" height="100" fill={`url(#${gradientId})`} />
      <g fill="none" stroke="#f7f1e6" strokeWidth="1.4" opacity="0.92">
        <Icon icon={icon} />
      </g>
      {label ? (
        <text
          x="40"
          y="78"
          textAnchor="middle"
          fill="#f7f1e6"
          fontSize="11"
          fontFamily="Georgia, serif"
        >
          {label}
        </text>
      ) : null}
    </svg>
  );
}

export function ImageCredit({ image }: { image: HostedImage }) {
  if (!image.credit && !image.licence) return null;
  return (
    <p className="mt-2 text-xs leading-5 text-muted-foreground">
      {image.credit}{" "}
      {image.licenceUrl ? (
        <a href={image.licenceUrl} rel="noreferrer" target="_blank" className="underline-offset-2 hover:underline">
          {image.licence}
        </a>
      ) : (
        image.licence
      )}
      {image.sourceUrl ? (
        <>
          {" · "}
          <a href={image.sourceUrl} rel="noreferrer" target="_blank" className="underline-offset-2 hover:underline">
            Source
          </a>
        </>
      ) : null}
    </p>
  );
}

function Icon({ icon }: { icon: string }) {
  if (icon === "watches") {
    return (
      <>
        <circle cx="40" cy="46" r="12" />
        <path d="M34 34 V28 h12 v6 M34 58 v6 h12 v-6 M40 46 V40 M40 46 h5" />
      </>
    );
  }
  if (icon === "shoes") {
    return <path d="M22 58 h28 l8 6 H24 c-6 0-8-4-2-6 z M30 58 v-8" />;
  }
  if (icon === "tailoring") {
    return <path d="M28 30 h24 l6 36 H22 z M40 30 v36 M30 30 l10 10 10-10" />;
  }
  if (icon === "sportswear") {
    return <path d="M26 32 h28 l-4 34 H30 z M32 32 l-6 8 M48 32 l6 8" />;
  }
  if (icon === "jewellery") {
    return (
      <>
        <circle cx="40" cy="48" r="8" />
        <path d="M40 28 v12 M40 56 v10 M28 40 h-6 M52 40 h6" />
      </>
    );
  }
  if (icon === "accessories") {
    return <path d="M26 42 h28 v16 H26 z M32 42 v-6 h16 v6" />;
  }
  if (icon === "stagewear") {
    return <path d="M40 28 52 40 v26 H28 V40 z M34 40 h12" />;
  }
  if (icon === "book") {
    return <path d="M24 32 h22 v36 H24 z M46 32 h10 v36 H46 M28 40 h14 M28 46 h14" />;
  }
  if (icon === "person") {
    return (
      <>
        <circle cx="40" cy="38" r="8" />
        <path d="M26 70 c2-12 8-16 14-16 s12 4 14 16" />
      </>
    );
  }
  return <path d="M32 34 h16 l8 32 H28 z M36 34 v-4 h8 v4" />;
}
