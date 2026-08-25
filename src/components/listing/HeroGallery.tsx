"use client";

import Image from "next/image";
import { HERO_PHOTOS, photoSrc, type Photo } from "@/data/photos";
import { GridIcon } from "@/components/ui/icons";

/**
 * Hero gallery — VERIFIED (docs/design-system.md §6):
 *   box    [160,173,1120,494]
 *   grid   grid-template-columns 560px 272px 272px
 *          grid-template-rows    243px 243px
 *          gap 8px
 *          560 + 8 + 272 + 8 + 272 = 1120;  243 + 8 + 243 = 494
 *   large tile spans both rows (560x494); the other four are 272x243
 *   border-radius 12px on the wrapper with overflow hidden — the images
 *   themselves compute border-radius 0
 *   object-fit: cover on every tile
 *
 * Ordering comes from HERO_ORDER in the single authoritative photo source;
 * it is not restated here.
 *
 * VERIFIED "Show all photos" control: [1112.7,611,143.3,32], white background,
 * 1px solid rgb(34,34,34), radius 8px, padding 7px 15px, 12px/500,
 * box-shadow 0 2px 8px 0 rgba(0,0,0,0.15).
 *
 * Hero <img> elements have empty alt on the reference — VERIFIED. We keep them
 * decorative here too since the gallery button carries the accessible name.
 */
interface HeroGalleryProps {
  onOpenPhotoTour: () => void;
  onOpenLightbox: (photo: Photo) => void;
}

const TILE_SPANS = [
  { gridColumn: "1", gridRow: "1 / span 2" },
  { gridColumn: "2", gridRow: "1" },
  { gridColumn: "3", gridRow: "1" },
  { gridColumn: "2", gridRow: "2" },
  { gridColumn: "3", gridRow: "2" },
] as const;

const TILE_SIZES = ["560px", "272px", "272px", "272px", "272px"] as const;

export function HeroGallery({ onOpenPhotoTour, onOpenLightbox }: HeroGalleryProps) {
  return (
    <section id="photos" style={{ position: "relative" }}>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "560px 272px 272px",
          gridTemplateRows: "243px 243px",
          gap: 8,
          borderRadius: 12,
          overflow: "hidden",
        }}
      >
        {HERO_PHOTOS.map((photo, i) => (
          <button
            key={photo.uuid}
            type="button"
            aria-label={`View photo ${photo.index} of 43`}
            onClick={() => onOpenLightbox(photo)}
            className="hv-photo"
            style={{ ...TILE_SPANS[i], position: "relative", display: "block" }}
          >
            <Image
              src={photoSrc(photo)}
              alt=""
              fill
              sizes={TILE_SIZES[i]}
              style={{ objectFit: "cover" }}
              preload={i === 0}
            />
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={onOpenPhotoTour}
        style={{
          position: "absolute",
          right: 24,
          bottom: 24,
          display: "inline-flex",
          alignItems: "center",
          gap: 8,
          height: 32,
          padding: "7px 15px",
          background: "var(--color-bg-surface)",
          border: "1px solid var(--color-border-strong)",
          borderRadius: 8,
          boxShadow: "var(--shadow-button)",
          fontSize: 12,
          fontWeight: 500,
        }}
      >
        <GridIcon size={12} />
        Show all photos
      </button>
    </section>
  );
}
