/**
 * THE single authoritative photo source.
 *
 * Every view indexes into this one array — the hero gallery, the Photo Tour and
 * the Lightbox. Ordering is never duplicated anywhere else in the codebase.
 *
 * Provenance (all VERIFIED, docs/reference/measurements-verified.md):
 *   - 43 unique photos, path pattern /assets/images/<uuid>.jpeg on the reference
 *   - 9 categories, counts 3/7/2/6/1/5/6/3/10 = 43
 *   - `index` is the Photo Tour AND Lightbox position (1-based), which are the
 *     same ordering: the Lightbox counter reads "N of 43" for that same N.
 *   - `width`/`height` are the natural pixel dimensions read from the actual
 *     downloaded files (Phase 3). This resolves the Phase 1 NEEDS_VERIFICATION
 *     on the 29 lazy-loaded assets: all six 1440x808 photos are the complete
 *     Exterior category; every other photo is 1440x1080 (4:3).
 *
 * Files live at public/images/<uuid>.jpeg, so the UUID mapping is preserved
 * exactly as documented — nothing was renamed.
 */

export const PHOTO_CATEGORIES = [
  "Living room 1",
  "Living room 2",
  "Full kitchen",
  "Bedroom",
  "Full bathroom",
  "Gym",
  "Exterior",
  "Pool",
  "Additional photos",
] as const;

export type PhotoCategory = (typeof PHOTO_CATEGORIES)[number];

export interface Photo {
  /** 1-based Photo Tour / Lightbox position. */
  index: number;
  uuid: string;
  category: PhotoCategory;
  /** Natural pixel dimensions of the actual asset. */
  width: number;
  height: number;
}

export const PHOTOS: readonly Photo[] = [
  { index:  1, uuid: "a9831aeb-f441-44f5-a38f-4cf54e3f0fcf", category: "Living room 1", width: 1440, height: 1080 },
  { index:  2, uuid: "a45feaa2-b607-4092-83ac-5fd4b2894959", category: "Living room 1", width: 1440, height: 1080 },
  { index:  3, uuid: "f1da1c3d-0d10-481e-9b63-c71f9073f30b", category: "Living room 1", width: 1440, height: 1080 },
  { index:  4, uuid: "090d8b0b-b539-42c0-84f8-e1fb0cdf9a93", category: "Living room 2", width: 1440, height: 1080 },
  { index:  5, uuid: "9be71047-fc52-438a-9270-75cb470f6752", category: "Living room 2", width: 1440, height: 1080 },
  { index:  6, uuid: "f6de1663-4e9c-4414-b63b-29a154a92ee1", category: "Living room 2", width: 1440, height: 1080 },
  { index:  7, uuid: "2367476f-11c4-4a14-a7c6-267be62c1d59", category: "Living room 2", width: 1440, height: 1080 },
  { index:  8, uuid: "34529829-a971-44d3-ac2f-90ea3678a34d", category: "Living room 2", width: 1440, height: 1080 },
  { index:  9, uuid: "153aa732-4935-48b8-a6fe-b469b6af5efc", category: "Living room 2", width: 1440, height: 1080 },
  { index: 10, uuid: "3c6e6809-1bb1-47a6-8e24-aff593e1c28f", category: "Living room 2", width: 1440, height: 1080 },
  { index: 11, uuid: "56c44812-52c0-4481-90d8-101ec1f34c7a", category: "Full kitchen", width: 1440, height: 1080 },
  { index: 12, uuid: "ddc853d7-e658-405c-bedc-8f31106c447e", category: "Full kitchen", width: 1440, height: 1080 },
  { index: 13, uuid: "67c61c6f-6260-4809-9510-0360e58a345d", category: "Bedroom", width: 1440, height: 1080 },
  { index: 14, uuid: "1c827136-4a85-4fe0-8e69-3fd8ea19bb17", category: "Bedroom", width: 1440, height: 1080 },
  { index: 15, uuid: "0622ab42-b851-4d55-9d9f-df3143bc5909", category: "Bedroom", width: 1440, height: 1080 },
  { index: 16, uuid: "a74e3c0b-3188-4442-9146-1cd4d6ea45df", category: "Bedroom", width: 1440, height: 1080 },
  { index: 17, uuid: "48a8ffbc-fbf7-4f84-bc29-ee400da3f08b", category: "Bedroom", width: 1440, height: 1080 },
  { index: 18, uuid: "3cf31697-f3f3-4c60-82c4-029acb119ae4", category: "Bedroom", width: 1440, height: 1080 },
  { index: 19, uuid: "97c78f8a-5090-4663-aebc-ba4e13b47092", category: "Full bathroom", width: 1440, height: 1080 },
  { index: 20, uuid: "9aa8e65f-94ac-4ba0-9a10-9ec91e536d22", category: "Gym", width: 1440, height: 1080 },
  { index: 21, uuid: "246bd88d-4dd6-4117-a401-02a36ebfcf16", category: "Gym", width: 1440, height: 1080 },
  { index: 22, uuid: "4fede77d-7a71-446f-89e3-263af937f3fa", category: "Gym", width: 1440, height: 1080 },
  { index: 23, uuid: "79f59adb-5a5f-4d6c-8109-1f01f4ca0d03", category: "Gym", width: 1440, height: 1080 },
  { index: 24, uuid: "f19d8c0a-1d88-42a4-9218-686d4f0db7e4", category: "Gym", width: 1440, height: 1080 },
  { index: 25, uuid: "23ea6621-6f74-4baa-acea-2fd03e312b41", category: "Exterior", width: 1440, height: 808 },
  { index: 26, uuid: "5adfdf3e-d497-4efc-ab8c-fc559dab311e", category: "Exterior", width: 1440, height: 808 },
  { index: 27, uuid: "608748cd-6ee7-4a71-88a2-ba79d3ddba5a", category: "Exterior", width: 1440, height: 808 },
  { index: 28, uuid: "5b856fde-a393-41bf-b373-c9d02e64221f", category: "Exterior", width: 1440, height: 808 },
  { index: 29, uuid: "c904e1ab-a39d-4ef0-bdea-8c0bd16b9e3d", category: "Exterior", width: 1440, height: 808 },
  { index: 30, uuid: "42befad7-fb29-473d-91db-b03e7a544d1d", category: "Exterior", width: 1440, height: 808 },
  { index: 31, uuid: "fc02f48f-a937-42c5-895d-f9cc3113d6ca", category: "Pool", width: 1440, height: 1080 },
  { index: 32, uuid: "929545d3-e241-46c0-8a70-c24531ce7b54", category: "Pool", width: 1440, height: 1080 },
  { index: 33, uuid: "8eb65a8b-e795-4870-b141-6f63b1be24ae", category: "Pool", width: 1440, height: 1080 },
  { index: 34, uuid: "70325367-cbae-4993-b560-18cd3f6edd53", category: "Additional photos", width: 1440, height: 1080 },
  { index: 35, uuid: "cc7a56bd-242c-498a-9aef-0cffac619e54", category: "Additional photos", width: 1440, height: 1080 },
  { index: 36, uuid: "30ad93b2-293f-494d-b645-626303c6cb93", category: "Additional photos", width: 1440, height: 1080 },
  { index: 37, uuid: "9642a60d-e9de-4e1a-89c2-9ebd230f4a74", category: "Additional photos", width: 1440, height: 1080 },
  { index: 38, uuid: "b6599f26-d65c-4df0-baf2-ef18c82a86a3", category: "Additional photos", width: 1440, height: 1080 },
  { index: 39, uuid: "dc01fd46-b119-48d3-a43b-f6c093e26eca", category: "Additional photos", width: 1440, height: 1080 },
  { index: 40, uuid: "fe37b80e-da8a-4225-b27b-dfbb5d763c01", category: "Additional photos", width: 1440, height: 1080 },
  { index: 41, uuid: "3c90338e-86b4-423f-aae1-279e0ccc3a18", category: "Additional photos", width: 1440, height: 1080 },
  { index: 42, uuid: "862d936c-0f34-4e50-af87-b519e2781d19", category: "Additional photos", width: 1440, height: 1080 },
  { index: 43, uuid: "79addceb-8c2d-419b-80ff-e29af426a94c", category: "Additional photos", width: 1440, height: 1080 },
] as const;

export const PHOTO_COUNT = PHOTOS.length;

/** Local path for a photo. UUID is preserved verbatim. */
export function photoSrc(photo: Photo): string {
  return `/images/${photo.uuid}.jpeg`;
}

/** Look up by 1-based Photo Tour / Lightbox index. */
export function photoAt(index: number): Photo {
  const photo = PHOTOS[index - 1];
  if (!photo) throw new Error(`No photo at index ${index}`);
  return photo;
}

/**
 * Hero gallery ordering — VERIFIED by mapping each rendered hero <img> back to
 * its Photo Tour index: large-left, top-middle, top-right, bottom-middle,
 * bottom-right.
 */
export const HERO_ORDER = [7, 4, 5, 13, 29] as const;

export const HERO_PHOTOS: readonly Photo[] = HERO_ORDER.map(photoAt);

/** Photo Tour groups, in category order, each preserving Photo Tour ordering. */
export const PHOTOS_BY_CATEGORY: readonly {
  category: PhotoCategory;
  photos: readonly Photo[];
}[] = PHOTO_CATEGORIES.map((category) => ({
  category,
  photos: PHOTOS.filter((p) => p.category === category),
}));

/**
 * Photo Tour tile layout.
 *
 * The right-hand photo column is 458 wide and holds two tile shapes, both 3:2
 * (VERIFIED, docs/reference/photo-tour-measurements.md):
 *   full — 458 x 305.3, one per row
 *   half — 223 x 148.7, two per row with a 12px column gap
 *
 * The tiling rule below was derived from the measured x/y of all 43 tiles and
 * reproduces every one of the nine sections exactly. Sections 3 (n=2) and 6
 * (n=5) are the ones that force the `remaining === 2` branch — a plain
 * alternating full/pair cycle reproduces neither.
 *
 * The cycle restarts at every category, which is why this is computed per
 * section rather than across the whole 43.
 */
export type PhotoTourRow =
  | { kind: "full"; photos: readonly [Photo] }
  | { kind: "pair"; photos: readonly [Photo, Photo] };

export function photoTourRows(photos: readonly Photo[]): PhotoTourRow[] {
  const rows: PhotoTourRow[] = [];
  let i = 0;

  while (photos.length - i >= 3) {
    rows.push({ kind: "full", photos: [photos[i]] });
    rows.push({ kind: "pair", photos: [photos[i + 1], photos[i + 2]] });
    i += 3;
  }

  const rest = photos.length - i;
  if (rest === 2) rows.push({ kind: "pair", photos: [photos[i], photos[i + 1]] });
  else if (rest === 1) rows.push({ kind: "full", photos: [photos[i]] });

  return rows;
}
