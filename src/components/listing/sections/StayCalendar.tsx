"use client";

import { useState } from "react";
import { CALENDAR, STAY } from "@/data/listing";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/ui/icons";

/**
 * "5 nights in Candolim" calendar — VERIFIED (Phase 8, computed on the live
 * reference). Block 652x396.4, sitting in a 32px 0 divider block directly
 * under "What this place offers".
 *
 *   title              22/500/31.46
 *   date range         14/400/20.02, rgb(113,113,113), margin-top 6
 *   nav row            32 tall, margin-top 18; prev at x0, next at x620,
 *                      32x32 radius 50%, transparent; glyph 12 on a
 *                      0 0 18 18 box, fill rgb(34,34,34)
 *   month labels       16/500/22.9, centred, two 298-wide columns 56 apart
 *   weekday row        margin-top 13; cells 42.57 wide, 12/500/17.16, centred
 *   day grid           margin-top 6; cells 42.57 x 42.6, 14/400, centred
 *   footer             margin-top 14; keyboard glyph 20x14 on a 0 0 32 22 box
 *                      at x5; "Clear dates" 14/500 underlined, right aligned
 *
 * Day states (VERIFIED):
 *   default            transparent, rgb(34,34,34), radius 50%
 *   selected 18/23 Oct background rgb(34,34,34), white, radius 50%
 *   in range 19-22 Oct background rgb(242,242,242), radius 0
 *   unavailable        transparent, rgb(221,221,221), line-through, radius 50%
 *
 * Behaviour: the reference's own arrows are inert and its day cells are plain
 * divs — clicking "Next month" leaves the labels on October/November 2026 and
 * days are not selectable. The assignment asks for controls that work, so
 * month navigation and "Clear dates" are implemented as original extensions.
 * The initial render is identical to the reference; day cells stay
 * non-interactive so no selection behaviour is invented.
 */
const CELL = 298 / 7;
const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const NAV_BUTTON = {
  position: "absolute" as const,
  top: 0,
  width: 32,
  height: 32,
  borderRadius: "50%",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
};

function iso(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function Month({ year, month }: { year: number; month: number }) {
  const firstWeekday = new Date(Date.UTC(year, month, 1)).getUTCDay();
  const dayCount = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const cells: Array<number | null> = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: dayCount }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  return (
    <div style={{ width: 298 }}>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(7, ${CELL}px)` }}>
        {WEEKDAYS.map((day, i) => (
          <div
            key={i}
            style={{
              height: 17.16,
              fontSize: 12,
              fontWeight: 500,
              lineHeight: "17.16px",
              textAlign: "center",
            }}
          >
            {day}
          </div>
        ))}
      </div>
      <div
        style={{
          marginTop: 6,
          display: "grid",
          gridTemplateColumns: `repeat(7, ${CELL}px)`,
        }}
      >
        {cells.map((day, i) => {
          if (day === null) return <div key={i} style={{ height: 42.6 }} />;
          const date = iso(year, month, day);
          const selected = date === CALENDAR.checkIn || date === CALENDAR.checkOut;
          const inRange = date > CALENDAR.checkIn && date < CALENDAR.checkOut;
          const unavailable = (CALENDAR.unavailable as readonly string[]).includes(date);
          return (
            <div
              key={i}
              style={{
                height: 42.6,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 14,
                borderRadius: inRange ? 0 : "50%",
                background: selected
                  ? "var(--color-text-primary)"
                  : inRange
                    ? "var(--color-bg-control)"
                    : undefined,
                color: selected
                  ? "var(--color-bg-surface)"
                  : unavailable
                    ? "var(--color-border-card)"
                    : undefined,
                textDecoration: unavailable ? "line-through" : undefined,
              }}
            >
              {day}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function StayCalendar() {
  const [offset, setOffset] = useState(0);
  const [cleared, setCleared] = useState(false);

  const base = new Date(
    Date.UTC(CALENDAR.initialMonth.year, CALENDAR.initialMonth.month + offset, 1),
  );
  const left = { year: base.getUTCFullYear(), month: base.getUTCMonth() };
  const right = {
    year: base.getUTCMonth() === 11 ? left.year + 1 : left.year,
    month: (base.getUTCMonth() + 1) % 12,
  };

  return (
    <div style={{ width: 652 }}>
      <h2 style={{ fontSize: 22, fontWeight: 500, lineHeight: "31.46px" }}>
        {STAY.headline}
      </h2>
      <p
        style={{
          marginTop: 6,
          fontSize: 14,
          lineHeight: "20.02px",
          color: cleared ? "transparent" : "var(--color-text-secondary)",
        }}
      >
        {STAY.dateRange}
      </p>

      <div style={{ position: "relative", marginTop: 18, height: 32 }}>
        <button
          type="button"
          aria-label="Previous month"
          onClick={() => setOffset((v) => v - 1)}
          className="hv-soft"
          style={{ ...NAV_BUTTON, left: 0 }}
        >
          <ChevronLeftIcon size={12} />
        </button>
        <button
          type="button"
          aria-label="Next month"
          onClick={() => setOffset((v) => v + 1)}
          className="hv-soft"
          style={{ ...NAV_BUTTON, right: 0 }}
        >
          <ChevronRightIcon size={12} />
        </button>
        <div style={{ display: "flex", gap: 56, height: "100%", alignItems: "center" }}>
          {[left, right].map((m) => (
            <div
              key={`${m.year}-${m.month}`}
              style={{
                width: 298,
                textAlign: "center",
                fontSize: 16,
                fontWeight: 500,
                lineHeight: "22.88px",
              }}
            >
              {MONTHS[m.month]} {m.year}
            </div>
          ))}
        </div>
      </div>

      <div style={{ marginTop: 13, display: "flex", gap: 56 }}>
        <Month key={`${left.year}-${left.month}`} year={left.year} month={left.month} />
        <Month key={`${right.year}-${right.month}`} year={right.year} month={right.month} />
      </div>

      {/* VERIFIED (Phase 10, computed on the reference): this row carries
          margin-top 18 and line-height 22 — the footer sits 2672.4 with the
          day grid ending 2654.4. Ours had 14 / 20, which pulled the whole
          reviews stack 5px up. */}
      <div
        style={{
          marginTop: 18,
          lineHeight: "22px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <span aria-hidden style={{ paddingLeft: 5, display: "inline-flex" }}>
          <svg
            width={20}
            height={14}
            viewBox="0 0 32 22"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.6}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="1" y="1" width="30" height="20" rx="3" />
            <path d="M6 7h2M11 7h2M16 7h2M21 7h2M26 7h1M6 11h2M11 11h2M16 11h2M21 11h2M26 11h1M9 15h14" />
          </svg>
        </span>
        <button
          type="button"
          onClick={() => {
            setCleared(true);
            setOffset(0);
          }}
          style={{ fontSize: 14, fontWeight: 500, textDecoration: "underline" }}
        >
          Clear dates
        </button>
      </div>
    </div>
  );
}
