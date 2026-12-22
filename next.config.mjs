import { IMAGE_BUCKET_PATH, storageOrigin } from "./lib/portfolioImages.mjs";

const origin = storageOrigin();
const imageHost = origin ? new URL(origin) : null;

/** @type {import('next').NextConfig} */
const nextConfig = {
  devIndicators: false,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: imageHost?.protocol === "https:"
      ? [{ protocol: "https", hostname: imageHost.hostname, pathname: `${IMAGE_BUCKET_PATH}uploads/**` }]
      : [],
  },
};

export default nextConfig;
