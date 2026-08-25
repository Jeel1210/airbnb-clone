import type { CSSProperties, ReactNode } from "react";

/**
 * VERIFIED container: max-width 1280px, padding 0 80px.
 * At the 1440px capture viewport that yields a 1120px content column at x=160.
 */
export const CONTAINER_STYLE: CSSProperties = {
  maxWidth: 1280,
  margin: "0 auto",
  padding: "0 80px",
};

export function PageContainer({
  children,
  style,
}: {
  children: ReactNode;
  style?: CSSProperties;
}) {
  return <div style={{ ...CONTAINER_STYLE, ...style }}>{children}</div>;
}
