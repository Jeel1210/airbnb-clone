import Image from "next/image";
import Link from "next/link";

import { IconButton } from "@/components/ui/IconButton";
import {
  GlobeIcon,
  MenuIcon,
  SearchIcon,
} from "@/components/ui/icons";

/**
 * Site header — VERIFIED geometry (measured in Phase 3; the scratchpad note that pass wrote
 * was never committed, so the transcription below is the record):
 *   header      [0,0,1440,89], bg #fff, border-bottom 1px rgb(235,235,235),
 *               padding 0 80px, position relative, z-index 50
 *   inner       [80,0,1280,88], grid 438.219px / 403.555px / 438.227px,
 *               align-items center
 *   logo        [80,28,103.4,32], colour rgb(255,56,92)
 *   search pill [518.2,20,403.6,48], border 1px rgb(221,221,221), radius 40px,
 *               shadow 0 1px 4px 0 rgba(0,0,0,0.08), padding 0 8px
 *   nav         [1138.7,22,221.3,44], flex gap 8px
 *
 * The grid track widths are reproduced exactly as measured rather than
 * rounded, because the search pill's x position depends on them.
 */
const DIVIDER = (
  <span
    aria-hidden
    style={{ width: 1, height: 24, background: "var(--color-border-card)" }}
  />
);

export function SiteHeader() {
  return (
    <header
      style={{
        height: 89,
        background: "var(--color-bg-surface)",
        borderBottom: "1px solid var(--color-border-hairline)",
        padding: "0 80px",
        position: "relative",
        zIndex: 50,
      }}
    >
      <div
        style={{
          height: 88,
          display: "grid",
          gridTemplateColumns: "438.219px 403.555px 438.227px",
          alignItems: "center",
        }}
      >
        {/* VERIFIED 103.4x32. The reference draws the belo as an inline SVG;
            its path data is source code and is not reproduced. The extracted
            raster of the same mark ships with this project and is used
            instead — same pixels, independently sourced. */}
        <Link
          href="/"
          aria-label="Airbnb homepage"
          style={{ display: "flex", alignItems: "center", width: 103.4, height: 32 }}
        >
          <Image
            src="/images/ui/airbnb-logo.png"
            alt=""
            width={207}
            height={64}
            priority
            style={{ width: 103.4, height: 32, objectFit: "contain" }}
          />
        </Link>

        <div
          style={{
            height: 48,
            display: "flex",
            alignItems: "center",
            background: "var(--color-bg-surface)",
            border: "1px solid var(--color-border-card)",
            borderRadius: 40,
            boxShadow: "var(--shadow-pill)",
            padding: "0 8px",
          }}
        >
          <button
            type="button"
            style={{
              height: 48,
              display: "flex",
              alignItems: "center",
              gap: 8,
              borderRadius: 40,
              padding: "0 16px",
              fontSize: 14,
              fontWeight: 500,
            }}
          >
            {/* VERIFIED: a 48x48 raster illustration with object-fit: fill
                sits in the leading slot of the search pill. Phase 3 left the
                slot empty because the asset was uncatalogued. */}
            <Image
              src="/images/ui/searchbar-house.png"
              alt=""
              width={120}
              height={108}
              priority
              style={{
                width: 48,
                height: 48,
                marginLeft: -6,
                flexShrink: 0,
                objectFit: "fill",
              }}
            />
            Anywhere
          </button>
          {DIVIDER}
          <button
            type="button"
            style={{
              height: 48,
              display: "flex",
              alignItems: "center",
              gap: 8,
              borderRadius: 40,
              padding: "0 16px",
              fontSize: 14,
              fontWeight: 500,
            }}
          >
            Anytime
          </button>
          {DIVIDER}
          <button
            type="button"
            style={{
              height: 48,
              display: "flex",
              alignItems: "center",
              gap: 8,
              borderRadius: 40,
              padding: "0 16px",
              fontSize: 14,
              fontWeight: 400,
              color: "var(--color-text-secondary)",
            }}
          >
            Add guests
          </button>
          <button
            type="button"
            aria-label="Search"
            className="inline-flex items-center justify-center"
            style={{
              width: 32,
              height: 32,
              marginLeft: 8,
              borderRadius: "50%",
              padding: "1px 6px",
              background: "var(--color-brand)",
              color: "var(--color-control-solid)",
            }}
          >
            <SearchIcon size={16} />
          </button>
        </div>

        <nav
          style={{
            height: 44,
            display: "flex",
            alignItems: "center",
            gap: 8,
            justifySelf: "end",
          }}
        >
          <a
            href="#become-a-host"
            className="hv-soft"
            style={{
              borderRadius: 22,
              padding: "12px 14px",
              fontSize: 14,
              fontWeight: 500,
              lineHeight: "20.02px",
            }}
          >
            Become a host
          </a>
          <IconButton label="Choose a language and region">
            <GlobeIcon size={16} />
          </IconButton>
          <IconButton label="Main navigation menu">
            <MenuIcon size={16} />
          </IconButton>
        </nav>
      </div>
    </header>
  );
}
