import type { NextConfig } from "next";

function normalizeBasePath(value: string | undefined): string {
  const trimmed = (value ?? "").trim().replace(/\/+$/, "");
  if (!trimmed) {
    return "";
  }
  if (!trimmed.startsWith("/")) {
    throw new Error(
      `NEXT_PUBLIC_BASE_PATH must start with "/" (received "${value}").`,
    );
  }
  return trimmed;
}

const basePath = normalizeBasePath(process.env.NEXT_PUBLIC_BASE_PATH);

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
