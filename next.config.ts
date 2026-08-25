import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /**
   * The dev overlay badge renders on top of the page and lands in visual
   * captures, which would be diffed as a real difference against the
   * reference baselines. Off so `npm run visual` measures the app, not the
   * tooling.
   */
  devIndicators: false,
};

export default nextConfig;
