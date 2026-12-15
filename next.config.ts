import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  serverExternalPackages: ["geoip-country"], // membaca berkas data GeoIP dari node_modules saat berjalan
};

export default nextConfig;
