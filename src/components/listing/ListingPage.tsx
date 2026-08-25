"use client";

import { useCallback, useState } from "react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SubNav } from "@/components/layout/SubNav";
import { PageContainer } from "@/components/layout/PageContainer";
import { PropertyHeader } from "@/components/listing/PropertyHeader";
import { HeroGallery } from "@/components/listing/HeroGallery";
import { ReservationCard } from "@/components/listing/ReservationCard";
import { Overview } from "@/components/listing/sections/Overview";
import { AmenitiesModal } from "@/components/listing/AmenitiesModal";
import { Reviews } from "@/components/listing/sections/Reviews";
import { WhereYoullBe } from "@/components/listing/sections/WhereYoullBe";
import { MeetYourHost } from "@/components/listing/sections/MeetYourHost";
import { ThingsToKnow } from "@/components/listing/sections/ThingsToKnow";
import { MoreStaysNearby } from "@/components/listing/sections/MoreStaysNearby";
import { PhotoTour } from "@/components/photo-tour/PhotoTour";
import { Lightbox } from "@/components/lightbox/Lightbox";
import type { Photo } from "@/data/photos";

/**
 * Listing page composition.
 *
 * VERIFIED section stack (Phase 1, y / height at the 1440x900 capture):
 *   title row                    89   /   84
 *   hero gallery                173   /  494
 *   overview + reservation      715   / 2016   (two columns, 652 + gap + 372)
 *   reviews                    2732   / 1349
 *   where you'll be            4081   /  851
 *   meet your host             4932   /  562
 *   things to know             5494   /  333
 *   more stays nearby          5827   /  432
 *
 * Overlay state lives here because the entry points sit in different subtrees:
 * the hero tiles and "Show all photos" on this page, and every Photo Tour tile
 * inside the overlay itself.
 *
 * Two pieces of state, deliberately independent (VERIFIED §9.5): closing the
 * Lightbox must reveal the Photo Tour still open underneath it, so the tour's
 * flag is not cleared when a photo opens. A hero tile opens the Lightbox
 * directly with the tour closed, and closing it returns straight to the page.
 *
 * The Lightbox tracks an INDEX rather than a Photo because prev/next walk the
 * authoritative 1..43 ordering; the photo itself is looked up from that index.
 */
export function ListingPage() {
  const [photoTourOpen, setPhotoTourOpen] = useState(false);
  const [amenitiesOpen, setAmenitiesOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const openPhotoTour = useCallback(() => setPhotoTourOpen(true), []);
  const closePhotoTour = useCallback(() => setPhotoTourOpen(false), []);
  const openLightbox = useCallback((photo: Photo) => setLightboxIndex(photo.index), []);
  const closeLightbox = useCallback(() => setLightboxIndex(null), []);

  /** The Lightbox grid control returns to the tour, opening it if a hero tile
   *  was the entry point and the tour was never shown. */
  const showGrid = useCallback(() => {
    setLightboxIndex(null);
    setPhotoTourOpen(true);
  }, []);

  return (
    <>
      <SiteHeader />
      <SubNav />

      <main>
        <PageContainer>
          <PropertyHeader />
          <HeroGallery
            onOpenPhotoTour={openPhotoTour}
            onOpenLightbox={openLightbox}
          />

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "652px 372px",
              justifyContent: "space-between",
              paddingTop: 48,
            }}
          >
            <Overview onOpenAmenities={() => setAmenitiesOpen(true)} />
            <ReservationCard />
          </div>

          <div style={{ borderTop: "1px solid var(--color-border-hairline)" }}>
            <Reviews />
            <WhereYoullBe />
            <MeetYourHost />
            <ThingsToKnow />
            <MoreStaysNearby />
          </div>
        </PageContainer>
      </main>

      <PhotoTour
        open={photoTourOpen}
        onClose={closePhotoTour}
        onOpenPhoto={openLightbox}
      />
      <AmenitiesModal
        open={amenitiesOpen}
        onClose={() => setAmenitiesOpen(false)}
      />

      <Lightbox
        index={lightboxIndex}
        onClose={closeLightbox}
        onChange={setLightboxIndex}
        onShowGrid={showGrid}
      />
    </>
  );
}
